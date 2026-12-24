import { OAuthGuide } from '@/types/guide';

export function guideToMarkdown(guide: OAuthGuide): string {
  const lines: string[] = [];

  lines.push(`# ${guide.name} — OAuth 2.0 Setup & Approval Guide`);
  lines.push('');
  lines.push(`> ${guide.tagline}`);
  lines.push('');
  lines.push(`- **Status:** ${guide.isCurated ? 'Curated & Source-Verified' : 'Live Agent-Generated (Web-Grounded)'}`);
  lines.push(`- **Last Checked:** ${guide.lastVerified}`);
  lines.push(`- **Difficulty:** ${guide.difficulty}`);
  lines.push(`- **Hands-on Setup Time:** ${guide.setupTime}`);
  lines.push(`- **Approval Wait Time:** ${guide.approvalWaitTime}`);
  lines.push(`- **Developer Portal:** ${guide.developerPortalUrl}`);
  lines.push(`- **Auth Scheme:** ${guide.authScheme}`);
  lines.push(`- **Composio Managed Auth:** ${guide.composioManagedAuth}`);
  lines.push(`- **Composio Callback URL:** \`${guide.composioCallbackUrl}\``);
  lines.push('');

  lines.push('## Readiness');
  lines.push(`- **Development / Testing:** ${guide.devReadiness}`);
  lines.push(`- **Production Launch:** ${guide.prodReadiness}`);
  lines.push(`- **Managed vs. Custom Note:** ${guide.composioManagedNote}`);
  lines.push('');

  lines.push('## Prerequisites');
  guide.prerequisites.forEach((p) => lines.push(`- ${p}`));
  lines.push('');

  lines.push('## Agent vs. Human Handoff');
  lines.push('### What an AI Agent Can Do For You');
  guide.agentCanDo.forEach((a) => lines.push(`- ${a}`));
  lines.push('');
  lines.push('### Where You Must Take Over');
  guide.humanMustDo.forEach((h) => lines.push(`- ${h}`));
  lines.push('');

  lines.push('## Step-by-Step Setup & Approval Flow');
  guide.steps.forEach((step) => {
    lines.push(`### Step ${step.stepNumber}: ${step.title} (${step.owner} · ${step.estimatedMinutes})`);
    lines.push(step.instructions);
    if (step.fieldsToFill && step.fieldsToFill.length > 0) {
      lines.push('');
      step.fieldsToFill.forEach((f) => lines.push(`- **${f.label}:** \`${f.value}\``));
    }
    if (step.codeSnippet) {
      lines.push('');
      lines.push(`**${step.codeSnippet.title}**`);
      lines.push('```' + step.codeSnippet.language);
      lines.push(step.codeSnippet.code);
      lines.push('```');
    }
    if (step.tip) {
      lines.push('');
      lines.push(`*Tip:* ${step.tip}`);
    }
    lines.push('');
  });

  lines.push('## Key Nuances & Requirements');
  guide.keyNuances.forEach((n) => lines.push(`- ${n}`));
  lines.push('');

  lines.push('## Blocker Playbook');
  guide.blockers.forEach((b) => {
    lines.push(`- **${b.blocker}**`);
    lines.push(`  - *Symptom:* ${b.symptom}`);
    lines.push(`  - *How to unblock:* ${b.fix}`);
  });
  lines.push('');

  lines.push('## Verification & Provenance');
  lines.push('### Tested');
  guide.provenance.tested.forEach((t) => lines.push(`- ${t}`));
  lines.push('');
  lines.push('### Source-Backed Documentation');
  guide.provenance.sourceBacked.forEach((s) => lines.push(`- [${s.title}](${s.url})`));
  lines.push('');
  lines.push('### Uncertain / Unverified');
  guide.provenance.uncertain.forEach((u) => lines.push(`- ${u}`));

  return lines.join('\n');
}
