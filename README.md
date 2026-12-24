# OAuth Setup Guides

A small tool for developers and AI agent builders who need to register their own OAuth 2.0 apps and get them approved for production.

## Why I built it this way

Most OAuth docs tell you how to get a Client ID in dev mode, but skip the parts that actually delay launches: whether you need a separate developer account, how long review takes, what gets apps rejected, or when you can just stick with Composio Managed Auth during prototyping.

Every guide—whether curated or generated live—follows the same structure so a developer can quickly check:
- How hard the setup is, and hands-on setup time vs. approval wait time
- What prerequisites are needed before starting
- What an agent can prepare (manifests, redirect forwarders, scope lists) vs. what still needs a human (2FA, domain verification, legal sign-off)
- Common blockers and how to get past them
- What was actually verified from official docs vs. what remains uncertain

## Included apps

I picked 5 apps that cover different levels of friction:
- **GitHub** — fast, self-serve baseline (~5 mins, no approval wait)
- **Linear** — clean setup with agent-specific `actor=app` mode and refresh tokens
- **Slack** — quick unlisted launch via App Manifest, but Marketplace review requires 10+ active workspaces first
- **HubSpot** — reflects the 2026 CLI-based Developer Platform and OAuth v3 updates
- **Google (Gmail / Workspace)** — high-friction flow covering Search Console domain verification (forwarding your own callback URL to Composio), YouTube demo video, and CASA review

## Live guide generation

For any app outside the 5 curated guides, entering an app name or URL calls `/api/generate-guide` (powered by Gemini). It includes two basic guardrails before generating:
- **Disambiguation:** asks the user to pick a specific product if the name maps to multiple portals (for example, "Atlassian")
- **Non-OAuth check:** flags API-key-only tools instead of making up OAuth steps

Live guides can be copied as Markdown, downloaded as `.md`, or shared directly via URL. They are also clearly labeled as not hands-on tested so nothing pretends to be manually verified.

## Running locally

1. Create a `.env.local` file in the project root and add your Gemini API key:
   ```env
   GEMINI_API_KEY=your_key_here
   GEMINI_MODEL=gemini-3.5-flash-lite

2. Install dependencies and start the app:
   ```bash
   npm install
   npm run dev
   ```
3. Open `http://localhost:3000`.
