import { NextRequest, NextResponse } from 'next/server';
import { LiveAgentResponse, OAuthGuide, SourceLink } from '@/types/guide';
import { COMPOSIO_CALLBACK_URL } from '@/data/curatedGuides';

export const maxDuration = 60;

const SYSTEM_PROMPT = `You are a developer integrations engineer writing practical OAuth 2.0 setup guides for developers connecting apps via Composio.

A developer will give you an app name or website URL. Investigate the app's real developer portal, OAuth 2.0 setup flow, scopes, redirect URI rules, and production app review/approval policies.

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
      "tested": ["Not hands-on tested yet — generated live."],
      "sourceBacked": [{ "title": "Official Doc Title", "url": "https://..." }],
      "uncertain": ["Specific detail not publicly confirmed"]
    }
  }
}`;

const FALLBACK_MODELS = ['gemini-3.5-flash-lite', 'gemini-3.7-flash', 'gemini-3.8-flash'];

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function getDeviceType(userAgent: string): string {
  if (!userAgent) return 'Unknown';
  if (/tablet|ipad/i.test(userAgent)) return 'Tablet';
  if (/mobile|android|iphone|ipod/i.test(userAgent)) return 'Mobile';
  return 'Desktop';
}

function getLocation(req: NextRequest): string {
  const rawCity = req.headers.get('x-vercel-ip-city') || '';
  const region = req.headers.get('x-vercel-ip-country-region') || '';
  const country = req.headers.get('x-vercel-ip-country') || '';

  let city = rawCity;
  try {
    city = decodeURIComponent(rawCity);
  } catch {
    city = rawCity;
  }

  const parts = [city, region, country].filter(Boolean);
  return parts.length > 0 ? parts.join(', ') : 'Unknown';
}

async function logSearch(
  req: NextRequest,
  details: {
    query: string;
    outcome: string;
    latencyMs: number;
    model: string;
  }
) {
  const webhookUrl = process.env.LOG_WEBHOOK_URL;
  if (!webhookUrl) return;

  try {
    const timestamp = new Date().toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
      dateStyle: 'medium',
      timeStyle: 'medium',
    });

    await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        timestamp,
        query: details.query,
        outcome: details.outcome,
        latencyMs: details.latencyMs,
        modelUsed: details.model,
        model: details.model,
        location: getLocation(req),
        device: getDeviceType(req.headers.get('user-agent') || ''),
        referer: req.headers.get('referer') || 'Direct',
      }),
      redirect: 'follow',
      signal: AbortSignal.timeout(4000),
    });
  } catch (err) {
    console.error('Search log webhook failed:', err);
  }
}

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

async function callGemini(model: string, apiKey: string, query: string, today: string, useSearch: boolean) {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
    apiKey
  )}`;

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
    signal: AbortSignal.timeout(45000),
  });
}

async function callGeminiWithRetry(primaryModel: string, apiKey: string, query: string, today: string) {
  const modelsToTry = Array.from(new Set([primaryModel, ...FALLBACK_MODELS]));
  let lastResponse: Response | null = null;
  let usedModel = primaryModel;
  let usedLiveSearch = true;

  for (const model of modelsToTry) {
    usedModel = model;
    usedLiveSearch = true;

    for (let attempt = 0; attempt < 2; attempt++) {
      let res = await callGemini(model, apiKey, query, today, usedLiveSearch);

      if (usedLiveSearch && (res.status === 429 || res.status === 403 || res.status === 400)) {
        usedLiveSearch = false;
        res = await callGemini(model, apiKey, query, today, false);
      }

      lastResponse = res;

      if (res.ok) {
        return { res, usedModel, usedLiveSearch };
      }

      if (res.status === 503 || res.status === 500 || res.status === 502 || res.status === 504) {
        if (attempt === 0) {
          await sleep(1000);
          continue;
        }
        break;
      }

      return { res, usedModel, usedLiveSearch };
    }
  }

  return { res: lastResponse!, usedModel, usedLiveSearch };
}

export async function POST(req: NextRequest) {
  const startedAt = Date.now();
  let query = '';
  let activeModel = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';

  try {
    const body = await req.json();
    query = typeof body?.query === 'string' ? body.query.trim() : '';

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
            'GEMINI_API_KEY is not configured on the server. Add your key to .env.local or Vercel Environment Variables.',
        },
        { status: 500 }
      );
    }

    const today = new Date().toISOString().slice(0, 10);
    const { res: geminiRes, usedModel, usedLiveSearch } = await callGeminiWithRetry(
      activeModel,
      apiKey,
      query,
      today
    );
    activeModel = usedModel;

    if (!geminiRes.ok) {
      const errText = await geminiRes.text();
      console.error('Gemini API error:', geminiRes.status, errText);
      await logSearch(req, {
        query,
        outcome: `error_${geminiRes.status}`,
        latencyMs: Date.now() - startedAt,
        model: activeModel,
      });
      return NextResponse.json<LiveAgentResponse>(
        {
          status: 'error',
          errorMessage: `Live lookup failed (Gemini API ${geminiRes.status}). Please try again in a moment.`,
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
      await logSearch(req, {
        query,
        outcome: 'error_empty',
        latencyMs: Date.now() - startedAt,
        model: activeModel,
      });
      return NextResponse.json<LiveAgentResponse>(
        { status: 'error', errorMessage: 'Empty response from model. Please retry.' },
        { status: 502 }
      );
    }

    const parsed: LiveAgentResponse = JSON.parse(extractJsonObject(rawText));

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
              ? 'Not hands-on tested yet — generated live via web-grounded lookup.'
              : 'Not hands-on tested yet — generated live (login/2FA portal screens were not interactively clicked).',
          ],
          sourceBacked:
            verifiedSearchSources.length > 0
              ? verifiedSearchSources.slice(0, 6)
              : parsed.guide.provenance?.sourceBacked || [],
          uncertain: baseUncertain,
        },
      };

      await logSearch(req, {
        query,
        outcome: 'ready',
        latencyMs: Date.now() - startedAt,
        model: activeModel,
      });

      return NextResponse.json<LiveAgentResponse>({ status: 'ready', guide });
    }

    await logSearch(req, {
      query,
      outcome: parsed.status || 'unknown',
      latencyMs: Date.now() - startedAt,
      model: activeModel,
    });

    return NextResponse.json<LiveAgentResponse>(parsed);
  } catch (err) {
    console.error('Error in /api/generate-guide:', err);
    if (query) {
      await logSearch(req, {
        query,
        outcome: 'error_exception',
        latencyMs: Date.now() - startedAt,
        model: activeModel,
      });
    }
    return NextResponse.json<LiveAgentResponse>(
      {
        status: 'error',
        errorMessage: 'Something went wrong while generating the guide. Please try again.',
      },
      { status: 500 }
    );
  }
}
