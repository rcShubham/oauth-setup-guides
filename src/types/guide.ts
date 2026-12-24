export type DifficultyLevel = 'Low' | 'Low-Medium' | 'Medium' | 'Medium-High' | 'High';

export type ManagedAuthStatus =
  | 'Available (Composio Managed Auth)'
  | 'Not Available (BYO OAuth Required)'
  | 'Verify in Composio Dashboard';

export interface GuideStep {
  stepNumber: number;
  title: string;
  owner: 'Agent' | 'Human' | 'Shared';
  estimatedMinutes: string;
  instructions: string;
  fieldsToFill?: { label: string; value: string; copyable?: boolean }[];
  codeSnippet?: {
    title: string;
    language: string;
    code: string;
  };
  tip?: string;
}

export interface BlockerItem {
  blocker: string;
  symptom: string;
  fix: string;
}

export interface SourceLink {
  title: string;
  url: string;
}

export interface ProvenanceLedger {
  tested: string[];
  sourceBacked: SourceLink[];
  uncertain: string[];
}

export interface OAuthGuide {
  id: string;
  name: string;
  category: string;
  tagline: string;
  isCurated: boolean;
  lastVerified: string;

  // Section 1: Identity & Quick-Start
  developerPortalUrl: string;
  authScheme: string;
  composioManagedAuth: ManagedAuthStatus;
  composioManagedNote: string;
  composioCallbackUrl: string;

  // Section 2: Readiness & Effort Summary
  difficulty: DifficultyLevel;
  setupTime: string;
  approvalWaitTime: string;
  devReadiness: string;
  prodReadiness: string;

  // Section 3: Prerequisites
  prerequisites: string[];

  // Section 4: Agent vs. Human Handoff
  agentCanDo: string[];
  humanMustDo: string[];

  // Section 5: Step-by-Step Setup & Approval Flow
  steps: GuideStep[];

  // Section 6: Requirements, Nuances & Blocker Playbook
  keyNuances: string[];
  blockers: BlockerItem[];

  // Section 7: Verification & Provenance Ledger
  provenance: ProvenanceLedger;
}

export interface LiveAgentResponse {
  status: 'ready' | 'disambiguate' | 'unsupported' | 'error';
  guide?: OAuthGuide;
  disambiguationOptions?: { name: string; description: string }[];
  unsupportedReason?: string;
  alternativeAuthMethod?: string;
  errorMessage?: string;
}
