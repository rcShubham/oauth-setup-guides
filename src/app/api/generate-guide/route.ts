import { NextRequest, NextResponse } from 'next/server';
import { LiveAgentResponse, OAuthGuide, SourceLink } from '@/types/guide';
import { COMPOSIO_CALLBACK_URL } from '@/data/curatedGuides';

const SYSTEM_PROMPT = `You are an expert Developer Integrations & OAuth 2.0 Research Agent for AI agent builders (specifically developers connecting apps via Composio).

A developer will give you an app name or website URL. Investigate the app's REAL developer portal, OAuth 2.0 setup flow, scopes, redirect URI rules, and production app review/approval policies.

CRITICAL RULES:
1. NEVER hallucinate obscure URLs or fake approval wait times. If something is uncertain or varies, explicitly list it under provenance.uncertain.
2. DISAMBIGUATION: If the user's input is ambiguous and maps to multiple distinct developer portals or products (e.g., "Atlassian", "Meta", "Microsoft", "Zoho"), return status "disambiguate" with 2 to 4 specific options instead of guessing.
3. UNSUPPORTED: If the app does NOT support OAuth 2.0 (e.g., only supports API keys, Personal Access Tokens, or has no public API), return status "unsupported" and explain the actual auth method instead of inventing fake OAuth steps.
4. HONESTY: You did NOT interactively log into the portal with 2FA. Never claim you manually clicked buttons inside a logged-in portal.
5. COMPOSIO CALLBACK URL: Always include Composio's default OAuth callback URL (${COMPOSIO_CALLBACK_URL}) in the steps where a redirect URI is configured, and note any domain-verification caveats if the provider restricts redirect domains.

Return ONLY valid raw JSON (no markdown code fences, no extra prose) matching ONE of these three shapes:

Shape 1 (Ambiguous input):
{
  "status": "disambiguate",
  "disambiguationOptions": [
    { "name": "Specific Product Name", "description": "Short 1-line description of which OAuth portal this uses" }
  ]
}

Shape 2 (App does not support OAuth 2.0):
{
  "status": "unsupported",
  "unsupportedReason": "Clear explanation of why OAuth 2.0 is not available or not used for this app.",
  "alternativeAuthMethod": "e.g., API Key / Bearer Token / Webhook only"
}

Shape 3 (OAuth 2.0 supported — full 7-part guide):
{
  "status": "ready",
  "guide": {
    "id": "lowercase-slug",
    "name": "Official App Name",
    "category": "e.g., CRM, Docs, Scheduling, Payments",
    "tagline": "1 crisp sentence summarizing setup friction and key approval takeaway",
    "isCurated": false,
    "lastVerified": "YYYY-MM-DD",
    "developerPortalUrl": "https://official-developer-portal-url",
    "authScheme": "e.g., OAuth 2.0 (Authorization Code)",
    "composioManagedAuth": "Verify in Composio Dashboard",
    "composioManagedNote": "Check Composio's Managed Auth catalog first—use managed auth for prototyping if available, or register your own OAuth app for production branding, custom scopes, and dedicated rate limits.",
    "composioCallbackUrl": "${COMPOSIO_CALLBACK_URL}",
    "difficulty": "Low" | "Low-Medium" | "Medium" | "Medium-High" | "High",
    "setupTime": "e.g., ~15 mins",
    "approvalWaitTime": "e.g., None (Instant) or 1-2 weeks (Marketplace Review)",
    "devReadiness": "e.g., Immediate in sandbox/test workspace",
    "prodReadiness": "e.g., Requires app review before external users can connect",
    "prerequisites": ["Concrete prerequisite 1", "Concrete prerequisite 2"],
    "agentCanDo": ["Specific task an AI agent can automate or draft"],
    "humanMustDo": ["Specific step requiring human 2FA, legal sign-off, or secrets"],
    "steps": [
      {
        "stepNumber": 1,
        "title": "Step title",
        "owner": "Agent" | "Human" | "Shared",
        "estimatedMinutes": "e.g., 5 mins",
        "instructions": "Clear, actionable instructions",
        "fieldsToFill": [{ "label": "Redirect URI", "value": "${COMPOSIO_CALLBACK_URL}", "copyable": true }],
        "tip": "Optional practical gotcha"
      }
    ],
    "keyNuances": ["Important nuance or requirement"],
    "blockers": [
      {
        "blocker": "Common blocker name",
        "symptom": "What the developer sees",
        "fix": "Concrete action to unblock"
      }
    ],
    "provenance": {
      "tested": ["Not hands-on tested yet — generated live by research agent."],
      "sourceBacked": [{ "title": "Official Doc Title", "url": "https://..." }],
      "uncertain": ["Specific detail not publicly confirmed"]
    }
  }
}`;

function extractJsonObject(raw: string): string {
  const cleaned = raw
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  const firstBrace = cleaned.indexOf('{');
  const lastBrace = cleaned.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
    return cleaned.slice(firstBrace, lastBrace + 1);
  }
  return cleaned;
}

export const maxDuration = 60;

async function callGemini(endpoint: string, query: string, today: string, useSearch: boolean) {
  const generationConfig: Record<string, unknown> = {
    temperature: 0.2,
    thinkingConfig: { thinkingLevel: 'low' },
  };

  if (!useSearch) {
    generationConfig.responseMimeType = 'application/json';
  }

  const payload: Record<string, unknown> = {
    systemInstruction: {
      parts: [{ text: SYSTEM_PROMPT }],
    },
    contents: [
      {
        role: 'user',
        parts: [
          {
            text: `Investigate OAuth 2.0 app creation and production approval for: "${query}". Today's date is ${today}. Return ONLY the raw JSON object.`,
          },
        ],
      },
    ],
    generationConfig,
  };

  if (useSearch) {
    payload.tools = [{ google_search: {} }];
  }

  return fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(60000),
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const query = typeof body?.query === 'string' ? body.query.trim() : '';

    if (!query || query.length < 2 || query.length > 160) {
      return NextResponse.json<LiveAgentResponse>(
        { status: 'error', errorMessage: 'Please enter a valid app name or website URL.' },
        { status: 400 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json<LiveAgentResponse>(
        {
          status: 'error',
          errorMessage:
            'GEMINI_API_KEY is not configured on the server. Add your free Google AI Studio key to .env.local or Vercel Environment Variables.',
        },
        { status: 500 }
      );
    }

    const model = process.env.GEMINI_MODEL || 'gemini-3.8-flash';
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
      apiKey
    )}`;
    const today = new Date().toISOString().slice(0, 10);

    // Try with live Google Search grounding first; gracefully fall back on Free Tier 429/403
    let usedLiveSearch = true;
    let geminiRes = await callGemini(endpoint, query, today, true);

    if (geminiRes.status === 429 || geminiRes.status === 403 || geminiRes.status === 400) {
      usedLiveSearch = false;
      geminiRes = await callGemini(endpoint, query, today, false);
    }

    if (!geminiRes.ok) {
      const errText = await geminiRes.text();
      console.error('Gemini API error:', geminiRes.status, errText);
      return NextResponse.json<LiveAgentResponse>(
        {
          status: 'error',
          errorMessage: `Live research failed (Gemini API ${geminiRes.status}). Please try again in a moment.`,
        },
        { status: 502 }
      );
    }

    const data = await geminiRes.json();
    const candidate = data?.candidates?.[0];
    const rawText: string =
      candidate?.content?.parts
        ?.map((p: { text?: string }) => p.text || '')
        .join('')
        .trim() || '';

    if (!rawText) {
      return NextResponse.json<LiveAgentResponse>(
        { status: 'error', errorMessage: 'The agent returned an empty response. Please retry.' },
        { status: 502 }
      );
    }

    const parsed: LiveAgentResponse = JSON.parse(extractJsonObject(rawText));

    // Extract real grounded URLs if Google Search grounding ran
    const groundingChunks: Array<{ web?: { uri?: string; title?: string } }> =
      candidate?.groundingMetadata?.groundingChunks || [];

    const verifiedSearchSources: SourceLink[] = [];
    const seenUrls = new Set<string>();

    for (const chunk of groundingChunks) {
      const url = chunk?.web?.uri;
      const title = chunk?.web?.title;
      if (url && url.startsWith('http') && !seenUrls.has(url)) {
        seenUrls.add(url);
        verifiedSearchSources.push({
          title: title || new URL(url).hostname,
          url,
        });
      }
    }

    if (parsed.status === 'ready' && parsed.guide) {
      const baseUncertain =
        parsed.guide.provenance?.uncertain && parsed.guide.provenance.uncertain.length > 0
          ? [...parsed.guide.provenance.uncertain]
          : ['Exact provider review queue times and logged-in portal steps were not interactively tested.'];

      if (!usedLiveSearch) {
        baseUncertain.unshift(
          'Live web search grounding is unavailable on this Free Tier API key; confirm latest portal URLs and recent policy changes directly on the provider docs.'
        );
      }

      const guide: OAuthGuide = {
        ...parsed.guide,
        isCurated: false,
        lastVerified: today,
        composioCallbackUrl: COMPOSIO_CALLBACK_URL,
        provenance: {
          tested: [
            usedLiveSearch
              ? 'Not hands-on tested yet — generated live via web-grounded agent research.'
              : 'Not hands-on tested yet — generated live via Gemini agent (standard mode; login/2FA portal screens were not interactively clicked).',
          ],
          sourceBacked:
            verifiedSearchSources.length > 0
              ? verifiedSearchSources.slice(0, 6)
              : parsed.guide.provenance?.sourceBacked || [],
          uncertain: baseUncertain,
        },
      };

      return NextResponse.json<LiveAgentResponse>({ status: 'ready', guide });
    }

    return NextResponse.json<LiveAgentResponse>(parsed);
  } catch (err) {
    console.error('Error in /api/generate-guide:', err);
    return NextResponse.json<LiveAgentResponse>(
      {
        status: 'error',
        errorMessage: 'Something went wrong while researching that app. Please try again.',
      },
      { status: 500 }
    );
  }
}