# OAuth Setup Guides for Composio Developers

**Live app:** https://oauth-setup-guides-ashen.vercel.app/

A developer-focused guide library and live lookup tool for setting up Bring-Your-Own-OAuth (BYO OAuth) apps and getting them approved for production with [Composio](https://composio.dev).

## What's Included

- **5 curated guides across different friction levels:**
  - **GitHub** — Low friction (~5 mins, instant)
  - **Linear** — Low-Medium friction (instant dev setup, 2026 refresh-token & `actor=app` nuances)
  - **Slack** — Medium friction (instant unlisted distribution vs. 10-workspace Marketplace review)
  - **HubSpot** — Medium-High friction (CLI-based Developer Platform, demo video, security questionnaire)
  - **Google (Gmail / Workspace)** — High friction (domain verification, YouTube demo, annual CASA audit)
- **Live guide generation:** Enter any unlisted app name or URL to generate a structured 7-part OAuth setup guide on the fly, with **Save to library**, **Share link**, and **Copy / Export Markdown**.

## Key Decisions

1. **Managed Auth vs. BYO OAuth up front:** Developers shouldn't spend 20 minutes configuring an OAuth app if Composio Managed Auth already covers prototyping. Each guide states Managed Auth status first, then gives exact BYO OAuth steps with Composio's callback URL (`https://backend.composio.dev/api/v3/toolkits/auth/callback`).
2. **Separate hands-on time from approval wait time:** "10 minutes to configure" and "3 weeks for Google CASA review" are completely different planning constraints. Splitting them prevents launch surprises.
3. **Explicit Agent vs. Human handoff:** Every guide separates what an AI agent can draft or automate (manifests, scope checklists, callback validation, redirect forwarder code) from what requires a human (2FA portal logins, admin consent, legal/privacy sign-off, client secrets).
4. **Refuse to guess on bad inputs:** The live endpoint returns three explicit states—`ready`, `disambiguate` (for umbrella brands like Atlassian or Microsoft), and `unsupported` (for API-key-only tools)—instead of fabricating OAuth steps.
5. **Reliability on live generation:** The API route includes automatic retry and model failover (`gemini-3.5-flash-lite` → `gemini-3.7-flash` → `gemini-3.8-flash`) on transient `503` spikes, plus graceful fallback when live search grounding quota is unavailable.

## What I Checked, Corrected & Couldn't Verify

To avoid stale LLM-generated setup steps, I checked the 5 curated guides against current official provider documentation and Composio's auth docs:

- **Linear:** Verified the April 1, 2026 refresh-token migration and that `actor=app` replaces the deprecated `actor=application` parameter (along with `app:assignable` and `app:mentionable` agent scopes). Most older guides still reference the legacy flow.
- **HubSpot:** Verified that legacy public app creation was sunset in favor of the CLI-based Developer Platform (`v2025.2` / `v2026.03+`), and that test credentials are no longer required for app certification as of March 31, 2026, while a demo video and Token Access & Storage Security Questionnaire remain required.
- **Google (Gmail / Workspace):** Confirmed that Google Search Console domain verification blocks verifying `composio.dev` directly, requiring a 302 callback forwarder on the developer's own verified domain alongside an English YouTube demo showing the Client ID and annual CASA assessment for restricted scopes.
- **Slack:** Separated instant unlisted distribution (sufficient for internal or early customer rollouts) from Slack Marketplace review, which requires 10+ active workspaces over the past 28 days.
- **What could not be verified:** Interactive button labels inside 2FA-protected or paid enterprise developer portals, and live day-to-day provider review queue turnaround times. Every guide explicitly separates **Tested**, **Source-backed**, and **Uncertain / Not verified** items so developers know what to double-check.

## Local Setup

### Prerequisites
- Node.js 18+
- A [Google AI Studio](https://aistudio.google.com/apikey) API key

### Run locally
```bash
git clone https://github.com/rcShubham/oauth-setup-guides.git
cd oauth-setup-guides
npm install
```

Create a `.env.local` file in the project root:
```env
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-3.5-flash-lite
```

Start the dev server:
```bash
npm run dev
```

Open `http://localhost:3000`.

## Limitations

- **Live search grounding on Free Tier:** Google AI Studio's free tier sets `google_search` grounding quota to `0` on Gemini 3.x models. When that happens, the app falls back to model knowledge and explicitly adds a warning under the guide's **Uncertain / Not verified** section so developers verify recent portal URLs directly. Using a billed API key enables live web-grounded sources automatically.
- **No interactive portal automation:** The live agent does not log into developer portals behind 2FA or click through account-gated screens; it guides the developer and flags human-only steps.
- **Browser-local saves:** Saving a live-generated guide to the library stores it in `localStorage` on the user's browser rather than a shared backend database.
- **Approval timelines are estimates:** Provider review queues (especially Google CASA, HubSpot, and Slack Marketplace) vary by scope sensitivity and submission volume.
