import { OAuthGuide } from '../types/guide';

export const COMPOSIO_CALLBACK_URL = 'https://backend.composio.dev/api/v3/toolkits/auth/callback';

export const CURATED_GUIDES: OAuthGuide[] = [
  {
    id: 'github',
    name: 'GitHub',
    category: 'Developer Tools',
    tagline: 'Fastest self-serve OAuth setup—ideal baseline with zero external approval wait.',
    isCurated: true,
    lastVerified: '2026-12-24',
    developerPortalUrl: 'https://github.com/settings/developers',
    authScheme: 'OAuth 2.0 (OAuth App)',
    composioManagedAuth: 'Available (Composio Managed Auth)',
    composioManagedNote:
      'Use Composio Managed Auth for fast prototyping. Switch to your own GitHub OAuth App when you want your brand on the consent screen, custom scopes, or dedicated rate limits.',
    composioCallbackUrl: COMPOSIO_CALLBACK_URL,
    difficulty: 'Low',
    setupTime: '~5 mins',
    approvalWaitTime: 'None (Instant)',
    devReadiness: 'Immediate',
    prodReadiness: 'Immediate (no provider review required for standard OAuth Apps)',
    prerequisites: [
      'A GitHub account (or Organization owner role if you want team-owned credentials).',
      'Your product homepage URL (must be public—no internal/localhost URLs for production).',
      'Your Composio Auth Config callback URL ready to paste.',
    ],
    agentCanDo: [
      'Pre-fill your exact Composio callback URL and validate there are no trailing slashes.',
      'Draft clean public-facing Application Name and Description copy for the consent screen.',
      'Recommend least-privilege scopes (e.g., repo vs. public_repo, read:user) based on your agent actions.',
      'Generate the Composio TypeScript/Python session snippet wired to your new authConfig ID.',
    ],
    humanMustDo: [
      'Sign in to GitHub (requires 2FA) and choose Personal vs. Organization ownership.',
      'Click "Register application" and generate the Client Secret (shown once).',
      'Paste the Client ID and Client Secret into your Composio Dashboard.',
      'Run one test user connection to confirm the redirect works end-to-end.',
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Open GitHub Developer Settings → OAuth Apps',
        owner: 'Human',
        estimatedMinutes: '1 min',
        instructions:
          'Go to GitHub Settings → Developer settings (bottom of the left sidebar) → OAuth Apps → New OAuth App. If your team owns this integration, create it under Organization Settings → Developer settings instead of a personal account.',
        tip: 'Do not confuse "GitHub Apps" with "OAuth Apps" — standard Composio OAuth2 configs use OAuth Apps.',
      },
      {
        stepNumber: 2,
        title: 'Fill the OAuth App Registration Form',
        owner: 'Shared',
        estimatedMinutes: '2 mins',
        instructions:
          'Enter public-facing app metadata and paste the exact Composio callback URL. Leave "Enable Device Flow" unchecked unless you specifically need headless CLI/IoT auth.',
        fieldsToFill: [
          { label: 'Application name', value: 'Your Product Name (shown on user consent screen)' },
          { label: 'Homepage URL', value: 'https://yourapp.com' },
          {
            label: 'Authorization callback URL',
            value: COMPOSIO_CALLBACK_URL,
            copyable: true,
          },
        ],
      },
      {
        stepNumber: 3,
        title: 'Generate Client Secret & Configure Composio',
        owner: 'Human',
        estimatedMinutes: '2 mins',
        instructions:
          'Click "Register application", copy the Client ID, and click "Generate a new client secret". In the Composio Dashboard, create a GitHub Auth Config (OAuth2), toggle "Use your own developer credentials", paste both keys, and confirm the Redirect URI matches exactly.',
      },
    ],
    keyNuances: [
      'GitHub OAuth App metadata is public—never put internal hostnames or secrets in the name or description.',
      'Older Composio docs reference /api/v1/auth-apps/add, while current docs use /api/v3/toolkits/auth/callback. Always match the exact URL shown in your Composio Auth Config.',
      'If an enterprise user belongs to an organization with OAuth App Access Restrictions enabled, their org admin must approve your app on first connect.',
    ],
    blockers: [
      {
        blocker: 'redirect_uri_mismatch error on login',
        symptom: 'GitHub rejects the login redirect before showing the consent screen.',
        fix: 'Verify the Authorization callback URL in GitHub matches the exact Redirect URI in your Composio Auth Config character-for-character (no trailing slash, exact v1 vs. v3 path).',
      },
      {
        blocker: 'Missing org repositories after user connects',
        symptom: 'User authorizes successfully, but agent cannot see private organization repos.',
        fix: 'The organization has Third-Party OAuth restrictions enabled. Direct the user to click "Request access" on the GitHub consent screen so their Org Admin can approve your OAuth App.',
      },
    ],
    provenance: {
      tested: [
        'Portal flow structure verified against GitHub Developer Settings UI and Composio GitHub OAuth2 walkthrough.',
        'Mark as hands-on tested once you run a 2-minute dry run in your own GitHub Developer Settings.',
      ],
      sourceBacked: [
        { title: 'Composio — Connect GitHub with Your Own OAuth App', url: 'https://composio.dev/auth/github' },
        { title: 'Composio Docs — Custom Auth Configs', url: 'https://docs.composio.dev/docs/auth-configuration/custom-auth-configs' },
      ],
      uncertain: [
        'Enterprise GitHub Cloud org-admin approval turnaround depends entirely on each customer’s IT team.',
      ],
    },
  },
  {
    id: 'linear',
    name: 'Linear',
    category: 'Project Management',
    tagline: 'Modern developer-friendly OAuth with dedicated AI agent actor mode (actor=app).',
    isCurated: true,
    lastVerified: '2026-12-24',
    developerPortalUrl: 'https://linear.app/settings/api/applications',
    authScheme: 'OAuth 2.0 (with Refresh Tokens & Actor Modes)',
    composioManagedAuth: 'Available (Composio Managed Auth)',
    composioManagedNote:
      'Composio offers managed auth for quick testing. Create your own Linear OAuth App for custom branding, agent-specific actor=app behavior, or dedicated scopes.',
    composioCallbackUrl: COMPOSIO_CALLBACK_URL,
    difficulty: 'Low-Medium',
    setupTime: '~10 mins',
    approvalWaitTime: 'None (Private/Unlisted) · Public directory listing requires review',
    devReadiness: 'Immediate',
    prodReadiness: 'Immediate for direct OAuth installs; directory listing optional',
    prerequisites: [
      'A Linear workspace (Linear recommends a dedicated workspace to manage OAuth apps so admins share ownership).',
      'Admin permissions in that Linear workspace.',
      'Decision on whether your agent acts as the authorizing user (actor=user) or as an app/agent identity (actor=app).',
    ],
    agentCanDo: [
      'Select minimal scopes (e.g., issues:create, comments:create) instead of overly broad write or admin scopes.',
      'Generate the exact authorization URL using actor=app (replacing deprecated actor=application).',
      'Prepare webhook/event configuration and token refresh error-handling logic.',
    ],
    humanMustDo: [
      'Sign in to Linear and create/select a dedicated workspace for managing the OAuth app.',
      'Create the OAuth2 Application in Settings → API → Applications and paste the callback URL.',
      'Toggle Public distribution if external workspaces will install it, and copy Client ID/Secret into Composio.',
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Create a Dedicated Workspace & New OAuth2 Application',
        owner: 'Human',
        estimatedMinutes: '3 mins',
        instructions:
          'Open Linear Settings → API → Applications and click "New OAuth Application". Fill in the app name, developer name, and description.',
        fieldsToFill: [
          { label: 'Callback URLs', value: COMPOSIO_CALLBACK_URL, copyable: true },
          { label: 'Auth Endpoint', value: 'https://linear.app/oauth/authorize', copyable: true },
          { label: 'Token Endpoint', value: 'https://api.linear.app/oauth/token', copyable: true },
        ],
      },
      {
        stepNumber: 2,
        title: 'Choose Actor Mode & Agent-Specific Scopes',
        owner: 'Agent',
        estimatedMinutes: '4 mins',
        instructions:
          'For AI agents that act as a distinct bot/service identity in Linear (e.g., being mentioned or assigned issues), configure actor=app and request agent scopes like app:mentionable and app:assignable.',
        codeSnippet: {
          title: 'Linear Agent OAuth Parameters (actor=app)',
          language: 'text',
          code: `https://linear.app/oauth/authorize?client_id=YOUR_CLIENT_ID&redirect_uri=${encodeURIComponent(
            COMPOSIO_CALLBACK_URL
          )}&response_type=code&scope=read,issues:create,comments:create,app:mentionable,app:assignable&actor=app`,
        },
        tip: 'Note: actor=application is deprecated in favor of actor=app.',
      },
      {
        stepNumber: 3,
        title: 'Save Credentials & Test Refresh Token Flow',
        owner: 'Human',
        estimatedMinutes: '3 mins',
        instructions:
          'Copy the Client ID and Client Secret into your Composio Linear Auth Config. Complete one test install and confirm your agent can query https://api.linear.app/graphql.',
      },
    ],
    keyNuances: [
      'All Linear OAuth2 applications migrated to the new refresh token system on April 1, 2026—ensure token refresh is enabled rather than assuming long-lived static tokens.',
      'actor=application was deprecated in favor of actor=app; use actor=app for new AI agents.',
      'Never request the admin scope unless strictly required—it only works with actor=user and raises customer security concerns.',
    ],
    blockers: [
      {
        blocker: 'Agent cannot be @mentioned or assigned issues',
        symptom: 'OAuth succeeds, but users cannot tag or assign the AI agent inside Linear.',
        fix: 'Switch from default actor=user to actor=app and add app:mentionable and app:assignable scopes, then re-authorize the workspace.',
      },
      {
        blocker: 'Switching between client_credentials and authorization_code breaks existing tokens',
        symptom: 'Existing workspace installs suddenly return 401 Unauthorized.',
        fix: 'Linear replaces existing authorization-code installs when a client-credentials grant is requested. Revoke the prior grant cleanly before switching grant types.',
      },
    ],
    provenance: {
      tested: [
        'OAuth parameters, actor=app behavior, and scope rules verified against official Linear Developer Docs.',
      ],
      sourceBacked: [
        { title: 'Linear Developers — OAuth 2.0 Authentication', url: 'https://linear.app/developers/oauth-2-0-authentication' },
        { title: 'Linear Developers — OAuth Actor Authorization', url: 'https://linear.app/developers/oauth-actor-authorization' },
      ],
      uncertain: [
        'Exact review duration for public listing in Linear’s Integrations Directory is not published publicly.',
      ],
    },
  },
  {
    id: 'slack',
    name: 'Slack',
    category: 'Team Communication',
    tagline: 'Fast unlisted distribution via App Manifest, but Marketplace approval requires 10+ active workspaces.',
    isCurated: true,
    lastVerified: '2026-12-24',
    developerPortalUrl: 'https://api.slack.com/apps',
    authScheme: 'OAuth 2.0 (Granular Bot & User Scopes)',
    composioManagedAuth: 'Available (Composio Managed Auth)',
    composioManagedNote:
      'Composio provides two managed Slack apps (Standard vs. Legacy) with different rate limits and message-trigger support. Use your own Slack app if you need both your branding and real-time message triggers.',
    composioCallbackUrl: COMPOSIO_CALLBACK_URL,
    difficulty: 'Medium',
    setupTime: '~20 mins',
    approvalWaitTime: 'Instant (Unlisted) · 1–2+ weeks (Slack Marketplace)',
    devReadiness: 'Immediate in your dev workspace',
    prodReadiness: 'Immediate for Unlisted distribution; Marketplace requires 10+ active workspaces first',
    prerequisites: [
      'A Slack workspace where you can create and install apps.',
      'HTTPS (SSL) required for all OAuth redirect URLs and Events API URLs.',
      'For Slack Marketplace listing: at least 10 active workspaces (used in the past 28 days) already running your unlisted app.',
    ],
    agentCanDo: [
      'Generate a complete, ready-to-import Slack App Manifest JSON (bot scopes, user scopes, redirect URLs) in seconds.',
      'Separate Bot Token Scopes vs. User Token Scopes so you do not accidentally over-request permissions.',
      'Draft your Slack Marketplace listing copy, privacy checklist, and review submission responses.',
    ],
    humanMustDo: [
      'Sign in at api.slack.com/apps, click "Create New App → From a manifest", and paste the JSON.',
      'Click "Activate Public Distribution" under Manage Distribution to allow external workspaces.',
      'Copy Client ID, Client Secret, and Signing Secret into Composio.',
      'Reach 10+ active external installs and submit for Slack Marketplace review when ready for higher rate limits.',
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Generate & Import a Slack App Manifest',
        owner: 'Agent',
        estimatedMinutes: '5 mins',
        instructions:
          'Instead of clicking through 5 separate Slack screens, use the agent-generated App Manifest JSON below. Go to api.slack.com/apps → Create New App → From a manifest → pick your workspace → paste JSON.',
        codeSnippet: {
          title: 'Starter Slack App Manifest (JSON)',
          language: 'json',
          code: `{
  "display_information": {
    "name": "Your AI Agent",
    "description": "Connects your workspace to Your AI Agent"
  },
  "features": {
    "bot_user": {
      "display_name": "Your AI Agent",
      "always_online": true
    }
  },
  "oauth_config": {
    "redirect_urls": [
      "${COMPOSIO_CALLBACK_URL}"
    ],
    "scopes": {
      "bot": ["channels:read", "chat:write", "im:history", "users:read"]
    }
  },
  "settings": {
    "org_deploy_enabled": false,
    "socket_mode_enabled": false,
    "token_rotation_enabled": false
  }
}`,
        },
      },
      {
        stepNumber: 2,
        title: 'Activate Public Distribution (Unlisted Launch)',
        owner: 'Human',
        estimatedMinutes: '5 mins',
        instructions:
          'In your Slack App dashboard, open "Manage Distribution" in the left sidebar. Complete the 4-item checklist (including removing hard-coded workspace info and confirming HTTPS redirect URLs), then click "Activate Public Distribution".',
        tip: 'Unlisted apps can be installed by external customers immediately—you do not need Marketplace approval to launch.',
      },
      {
        stepNumber: 3,
        title: 'Copy Credentials to Composio & Plan Marketplace Review',
        owner: 'Human',
        estimatedMinutes: '10 mins',
        instructions:
          'Open "Basic Information" → App Credentials, copy Client ID and Client Secret into your Composio Slack Auth Config, and test an OAuth install on a second (non-dev) workspace. Once 10+ active workspaces use it, submit to the Slack Marketplace for higher API rate limits.',
      },
    ],
    keyNuances: [
      'You cannot submit to the Slack Marketplace until your app is installed on 10+ active workspaces (used within the last 28 days).',
      'Approved Marketplace apps receive higher API rate limits than unapproved apps—important for high-volume agents.',
      'Once approved in the Slack Marketplace, changing scopes or endpoints locks live edits until Slack re-reviews and approves the update.',
      'Resubmitting during manual review resets your place in Slack’s review queue.',
    ],
    blockers: [
      {
        blocker: 'Blocked from submitting to Slack Marketplace',
        symptom: 'Submission button disabled or rejected on preliminary check.',
        fix: 'Verify you have 10+ active external workspaces (active in the past 28 days) and that all automated pre-checks pass. Launch as an Unlisted distributed app first to reach 10 workspaces.',
      },
      {
        blocker: 'Added new scopes, but existing customers still get missing_scope errors',
        symptom: 'Manifest update succeeded, yet API calls fail for already-connected workspaces.',
        fix: 'Slack manifest scope changes do not retroactively upgrade existing tokens (Slack returns permissions_updated: true). Prompt existing workspaces to re-authorize.',
      },
    ],
    provenance: {
      tested: [
        'App Manifest schema, Unlisted distribution flow, and 10-workspace Marketplace gate verified against official Slack Developer Docs.',
      ],
      sourceBacked: [
        { title: 'Slack Developer Docs — App Lifecycle & Distribution', url: 'https://docs.slack.dev/app-management/distribution/' },
        { title: 'Slack Developer Docs — Slack Marketplace Review Process', url: 'https://docs.slack.dev/slack-marketplace/slack-marketplace-review-guide' },
        { title: 'Composio Docs — Managed OAuth Apps (Slack Standard vs. Legacy)', url: 'https://docs.composio.dev/toolkits/managed-auth' },
      ],
      uncertain: [
        'Exact manual Marketplace review turnaround varies by queue volume (commonly 1–3 weeks if feedback rounds occur).',
      ],
    },
  },
  {
    id: 'hubspot',
    name: 'HubSpot',
    category: 'CRM & Sales',
    tagline: '2026 Developer Platform requires CLI-based projects, OAuth v3 endpoints, and a security questionnaire for Marketplace.',
    isCurated: true,
    lastVerified: '2026-12-24',
    developerPortalUrl: 'https://developers.hubspot.com/',
    authScheme: 'OAuth 2.0 (Developer Platform Projects & OAuth v3)',
    composioManagedAuth: 'Available (Composio Managed Auth)',
    composioManagedNote:
      'Use Composio Managed Auth for rapid prototyping. Build your own HubSpot Public App when you need your own branding, custom CRM scopes, or HubSpot Marketplace distribution.',
    composioCallbackUrl: COMPOSIO_CALLBACK_URL,
    difficulty: 'Medium-High',
    setupTime: '~30–45 mins',
    approvalWaitTime: 'Instant (Direct Install) · 1–2+ weeks (HubSpot Marketplace)',
    devReadiness: 'Requires separate Developer Account + Test Account',
    prodReadiness: 'Direct OAuth install works immediately; Marketplace listing requires v2025.2+ platform & security review',
    prerequisites: [
      'A free HubSpot Developer Account (separate from a regular HubSpot CRM account) plus a Developer Test Account.',
      'HubSpot CLI installed locally (new legacy UI-only public/private apps can no longer be created in 2026).',
      'For Marketplace listing: demo video walkthrough + completed Token Access & Storage Security Questionnaire.',
    ],
    agentCanDo: [
      'Scaffold the HubSpot Developer Platform project config (app-hsmeta.json) with OAuth redirect URLs and CRM scopes.',
      'Verify you are using supported 2026 OAuth v3 date-based endpoints (/oauth/2026-03/token) instead of deprecated v1 endpoints.',
      'Draft answers for HubSpot’s Token Access & Storage Security Questionnaire (encryption, access controls, token lifecycle).',
    ],
    humanMustDo: [
      'Create a HubSpot Developer Account and a Developer Test Account.',
      'Authenticate the HubSpot CLI (hs auth) and deploy the project (hs project upload).',
      'Retrieve the Client ID and Client Secret from the Developer Portal and paste them into Composio.',
      'Record a walkthrough demo video and submit for HubSpot Marketplace review (if listing publicly).',
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Create HubSpot Developer Account & Install HubSpot CLI',
        owner: 'Human',
        estimatedMinutes: '10 mins',
        instructions:
          'Sign up for a HubSpot Developer Account and spin up a Developer Test Account for safe OAuth testing. Because HubSpot sunset legacy UI-only app creation, install the HubSpot CLI to create a supported Developer Platform project (v2025.2 / v2026.03+).',
        codeSnippet: {
          title: 'Initialize HubSpot Developer Project via CLI',
          language: 'bash',
          code: `npm install -g @hubspot/cli
hs auth
hs project create`,
        },
      },
      {
        stepNumber: 2,
        title: 'Configure OAuth Redirect URL & Scopes in Project Config',
        owner: 'Agent',
        estimatedMinutes: '10 mins',
        instructions:
          'Configure your project’s OAuth settings with Composio’s callback URL and minimal CRM scopes (e.g., crm.objects.contacts.read, crm.objects.deals.read), then deploy with hs project upload.',
        fieldsToFill: [
          { label: 'Redirect URL', value: COMPOSIO_CALLBACK_URL, copyable: true },
          { label: 'OAuth v3 Token Endpoint', value: 'POST https://api.hubapi.com/oauth/2026-03/token', copyable: true },
        ],
      },
      {
        stepNumber: 3,
        title: 'Connect to Composio & Prepare Marketplace Review (Optional)',
        owner: 'Shared',
        estimatedMinutes: '15–25 mins',
        instructions:
          'Copy your Client ID and Client Secret into your Composio HubSpot Auth Config and test installing into your Developer Test Account. If listing publicly on HubSpot Marketplace, record a guided demo video (test credentials are no longer required as of March 2026) and complete the Token Access & Storage Security Questionnaire.',
      },
    ],
    keyNuances: [
      'Major 2026 change: New legacy private and public apps cannot be created—HubSpot requires its file-based Developer Platform (v2025.2 / v2026.03 / v2026.09) deployed via CLI.',
      'As of November 2, 2026, Marketplace listings on unsupported/legacy versions or OAuth v1 endpoints are rejected.',
      'As of March 31, 2026, HubSpot no longer requires sharing test login credentials for Marketplace review—submit a demo video instead.',
      'You must implement the HubSpot Uninstall App endpoint so customer super admins get notified cleanly on disconnect.',
    ],
    blockers: [
      {
        blocker: 'Cannot find "Create Legacy Public App" button in HubSpot UI',
        symptom: 'Older tutorials reference UI screens that are missing or disabled.',
        fix: 'HubSpot sunset legacy app creation. Use the HubSpot CLI (hs project create) on Developer Platform v2026.03+ instead.',
      },
      {
        blocker: 'Marketplace listing rejected for deprecated endpoints or missing security form',
        symptom: 'Review fails citing OAuth v1 or token storage compliance.',
        fix: 'Switch to OAuth v3 date-based endpoints (/oauth/2026-03/token) and complete HubSpot’s Token Access & Storage Security Questionnaire.',
      },
    ],
    provenance: {
      tested: [
        '2026 Developer Platform CLI migration, OAuth v3 endpoint rules, and May 2026 Marketplace requirements verified against official HubSpot Developer Docs & Changelog.',
      ],
      sourceBacked: [
        { title: 'HubSpot Docs — Developer Platform Overview (2026)', url: 'https://developers.hubspot.com/docs/apps/developer-platform/overview' },
        { title: 'HubSpot Changelog — App Listing & Certification Updates (May 2026)', url: 'https://developers.hubspot.com/changelog/app-listing-and-app-certification-requirement-updates-for-may-2026' },
      ],
      uncertain: [
        'Exact Marketplace review queue wait time depends on whether you apply for standard listing vs. App Certification.',
      ],
    },
  },
  {
    id: 'google-gmail',
    name: 'Google (Gmail / Workspace)',
    category: 'Email & Productivity',
    tagline: 'Highest-friction OAuth flow—requires domain verification, callback forwarding, YouTube demo, and annual CASA audit for Gmail.',
    isCurated: true,
    lastVerified: '2026-12-24',
    developerPortalUrl: 'https://console.cloud.google.com/apis/credentials',
    authScheme: 'OAuth 2.0 (Google Auth Platform + Verification)',
    composioManagedAuth: 'Available (Composio Managed Auth)',
    composioManagedNote:
      'Strongly recommended to start with Composio Managed Auth during development so you are not blocked for weeks. Build your own Google OAuth App early if you plan to launch Gmail/Drive features to external users.',
    composioCallbackUrl: COMPOSIO_CALLBACK_URL,
    difficulty: 'High',
    setupTime: '~45–60 mins',
    approvalWaitTime: '2–3 days (Brand) · 2–6+ weeks (Restricted Scopes + CASA)',
    devReadiness: 'Immediate for up to 100 manually added Test Users',
    prodReadiness: 'Requires Brand Verification + Restricted Scope Review + Annual CASA Security Assessment',
    prerequisites: [
      'A Google Cloud Project with Gmail / Drive / Calendar APIs enabled.',
      'A domain you own, verified in Google Search Console, hosting a real homepage and matching Privacy Policy (a bare login page is rejected).',
      'A 302 callback redirect route hosted on YOUR OWN verified domain forwarding to Composio (you cannot verify composio.dev in Search Console).',
      'For restricted scopes (like Gmail): an English YouTube demo video and readiness for an annual CASA (Tier 2 / AL2) security assessment.',
    ],
    agentCanDo: [
      'Generate the exact 10-line Next.js / Express / Cloudflare Worker 302 callback forwarder on your own domain.',
      'Audit your requested scopes to eliminate restricted scopes wherever a narrower non-restricted scope works.',
      'Draft your Privacy Policy Google User Data disclosure, scope justification paragraphs, and YouTube demo video script.',
    ],
    humanMustDo: [
      'Create the Google Cloud Project, configure the OAuth Consent Screen, and verify domain ownership in Google Search Console.',
      'Deploy the callback redirect route on your own domain and test it with a test user.',
      'Record and upload the English YouTube demo video showing the consent screen, browser address bar with Client ID, and each scope in action.',
      'Complete the annual CASA security assessment (self-scan or authorized lab) and reply to Google’s Trust & Safety emails.',
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Enable APIs & Configure OAuth Consent Screen',
        owner: 'Human',
        estimatedMinutes: '15 mins',
        instructions:
          'In Google Cloud Console, create a project, enable the Gmail API (under APIs & Services → Library), and configure the OAuth Consent Screen (Audience: External, App Name, Support Email, Homepage & Privacy Policy on your verified domain). Add yourself under Test Users to test immediately.',
      },
      {
        stepNumber: 2,
        title: 'Host a Callback Forwarder on Your Own Verified Domain',
        owner: 'Agent',
        estimatedMinutes: '10 mins',
        instructions:
          'Google requires verifying every domain registered on your OAuth Client in Search Console—so putting backend.composio.dev directly blocks verification. Host a tiny 302 redirect on your own domain (e.g., https://auth.yourapp.com/oauth/callback) that forwards all query params to Composio.',
        codeSnippet: {
          title: 'Next.js App Router Callback Forwarder (app/oauth/callback/route.ts)',
          language: 'typescript',
          code: `const COMPOSIO_CALLBACK = '${COMPOSIO_CALLBACK_URL}';

export function GET(request: Request) {
  const { search } = new URL(request.url);
  return new Response(null, {
    status: 302,
    headers: {
      Location: COMPOSIO_CALLBACK + search,
      'Cache-Control': 'no-store',
    },
  });
}`,
        },
        tip: 'Leave "Authorized JavaScript origins" empty in Google Cloud—Composio’s flow is server-side.',
      },
      {
        stepNumber: 3,
        title: 'Create OAuth Client & Connect to Composio',
        owner: 'Human',
        estimatedMinutes: '10 mins',
        instructions:
          'Under Clients → Create OAuth client (Web application), add your domain’s forwarding URL under Authorized redirect URIs. Copy Client ID and Client Secret into your Composio Google Auth Config, set the exact same forwarding URL as Redirect URI, and test with one Test User.',
      },
      {
        stepNumber: 4,
        title: 'Submit Brand Verification, YouTube Demo & CASA Assessment',
        owner: 'Shared',
        estimatedMinutes: '20 mins prep + 2–6 weeks wait',
        instructions:
          'Submit Brand Verification first (2–3 business days). Then submit restricted scopes with your written justification and an English YouTube demo video clearly showing the browser URL bar (with Client ID), consent screen, and how each scope powers a feature. Complete the CASA security assessment when prompted by Google.',
      },
    ],
    keyNuances: [
      'Putting backend.composio.dev directly in Authorized Redirect URIs works in testing, but WILL block Google OAuth verification because you cannot verify composio.dev in Google Search Console.',
      'Your homepage cannot be a bare login wall—Google reviewers require a public description of your app and a Privacy Policy link on the exact same domain.',
      'CASA security assessment is required annually for apps that store or transmit restricted-scope data (like Gmail) on servers.',
      'You can build and test freely with up to 100 manually added Test Users while waiting weeks for production verification.',
    ],
    blockers: [
      {
        blocker: 'Domain verification fails because composio.dev is listed on the OAuth client',
        symptom: 'Google Search Console flags composio.dev as an unverified domain during verification.',
        fix: 'Replace the direct Composio redirect URI with a 302 forwarding URL on your own verified domain (see Step 2), and update the Redirect URI field in Composio to match.',
      },
      {
        blocker: 'YouTube demo video rejected by Google Trust & Safety',
        symptom: 'Reviewer replies asking for a new video, adding 1–2 weeks of delay.',
        fix: 'Ensure the consent screen is in English, the browser address bar clearly displays your exact Client ID, the app name matches your submission, and every requested restricted scope is visibly demonstrated.',
      },
      {
        blocker: 'Unexpected CASA Tier 2 / AL2 audit requirement',
        symptom: 'Google emails requiring a third-party or CASA portal security validation before approval.',
        fix: 'First audit if you can drop restricted scopes (e.g., use gmail.send or non-restricted scopes only). If restricted scopes are essential, budget 2–4 weeks and follow the CASA portal open-source/authorized lab scan flow.',
      },
    ],
    provenance: {
      tested: [
        'Callback forwarding architecture, restricted scope video checklist, and CASA requirements verified against Google Developers (Nov 2026) and Composio Google Auth docs.',
      ],
      sourceBacked: [
        { title: 'Google for Developers — Restricted Scope Verification', url: 'https://developers.google.com/identity/protocols/oauth2/production-readiness/restricted-scope-verification' },
        { title: 'Composio — Connect Google Apps with Your Own OAuth App', url: 'https://composio.dev/auth/googleapps' },
      ],
      uncertain: [
        'Exact CASA authorized lab pricing and Trust & Safety email reply times vary significantly by app complexity and review queue load.',
      ],
    },
  },
];

