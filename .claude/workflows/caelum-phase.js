export const meta = {
  name: 'caelum-phase',
  description: 'Run a Caelum Build engineering phase with narrow reconnaissance, architecture gating, bounded implementation, local verification, and adversarial review',
  phases: [
    { title: 'Reconnaissance', detail: 'one compact read-only evidence pass' },
    { title: 'Architecture', detail: 'reuse/authority decision with escalation gate' },
    { title: 'Implement', detail: 'smallest coherent patch only when architecture is clear' },
    { title: 'Verify', detail: 'local-first targeted verification' },
    { title: 'Review', detail: 'final diff + governance review' },
    { title: 'Handoff', detail: 'compact evidence packet for the phase report' },
  ],
}

const opts = typeof args === 'object' && args ? args : {}
const targetRepoPath = opts.targetRepoPath || ''
const phaseName = opts.phase || 'Unnamed Caelum phase'
const instruction = opts.instruction || ''
const baseRef = opts.baseRef || 'current checkout base'

if (!targetRepoPath || !instruction) {
  throw new Error('caelum-phase requires targetRepoPath and instruction')
}

const EVIDENCE_SCHEMA = {
  type: 'object', additionalProperties: false,
  required: ['repoState', 'authoritySources', 'relevantFiles', 'existingAbstractions', 'tests', 'conflicts', 'unknowns'],
  properties: {
    repoState: { type: 'string' },
    authoritySources: { type: 'array', maxItems: 12, items: { type: 'string' } },
    relevantFiles: { type: 'array', maxItems: 20, items: { type: 'string' } },
    existingAbstractions: { type: 'array', maxItems: 12, items: { type: 'string' } },
    tests: { type: 'array', maxItems: 12, items: { type: 'string' } },
    conflicts: { type: 'array', maxItems: 8, items: { type: 'string' } },
    unknowns: { type: 'array', maxItems: 8, items: { type: 'string' } },
  },
}

const ARCH_SCHEMA = {
  type: 'object', additionalProperties: false,
  required: ['decision', 'reuse', 'escalate', 'reason', 'allowedChanges', 'forbiddenChanges', 'verificationPlan'],
  properties: {
    decision: { type: 'string' },
    reuse: { type: 'array', maxItems: 10, items: { type: 'string' } },
    escalate: { type: 'boolean' },
    reason: { type: 'string' },
    allowedChanges: { type: 'array', maxItems: 16, items: { type: 'string' } },
    forbiddenChanges: { type: 'array', maxItems: 12, items: { type: 'string' } },
    verificationPlan: { type: 'array', maxItems: 12, items: { type: 'string' } },
  },
}

const IMPLEMENT_SCHEMA = {
  type: 'object', additionalProperties: false,
  required: ['changedFiles', 'summary', 'scopeHeld', 'notes'],
  properties: {
    changedFiles: { type: 'array', maxItems: 30, items: { type: 'string' } },
    summary: { type: 'string' },
    scopeHeld: { type: 'boolean' },
    notes: { type: 'array', maxItems: 10, items: { type: 'string' } },
  },
}

const VERIFY_SCHEMA = {
  type: 'object', additionalProperties: false,
  required: ['commands', 'passed', 'failed', 'preExistingFailures', 'regressions', 'summary'],
  properties: {
    commands: { type: 'array', maxItems: 20, items: { type: 'string' } },
    passed: { type: 'array', maxItems: 20, items: { type: 'string' } },
    failed: { type: 'array', maxItems: 20, items: { type: 'string' } },
    preExistingFailures: { type: 'array', maxItems: 20, items: { type: 'string' } },
    regressions: { type: 'array', maxItems: 20, items: { type: 'string' } },
    summary: { type: 'string' },
  },
}

const REVIEW_SCHEMA = {
  type: 'object', additionalProperties: false,
  required: ['verdict', 'blockingFindings', 'nonBlockingFindings', 'governanceHeld', 'scopeHeld', 'summary'],
  properties: {
    verdict: { type: 'string', enum: ['PASS', 'PASS_WITH_NOTES', 'BLOCK'] },
    blockingFindings: { type: 'array', maxItems: 12, items: { type: 'string' } },
    nonBlockingFindings: { type: 'array', maxItems: 12, items: { type: 'string' } },
    governanceHeld: { type: 'boolean' },
    scopeHeld: { type: 'boolean' },
    summary: { type: 'string' },
  },
}

phase('Reconnaissance')
const evidence = await agent(
  `You are repo-scout for ${phaseName}. Target repository: ${targetRepoPath}. Base: ${baseRef}.\n\nPhase instruction:\n${instruction}\n\nREAD ONLY. First read repository-local AGENTS.md/CLAUDE.md and locate the Constitution/capability documents, accepted ADRs, repository-intelligence/governance artifacts, domain models, nearest implementation patterns, and tests relevant to THIS phase. Do not summarize the repository. Do not inspect broad unrelated areas. Return a compact evidence packet via the schema. Every assertion should identify a path and preferably a symbol/heading. Existing memory may suggest where to look, but verify any fact that controls architecture.`,
  { label: 'caelum:repo-scout', phase: 'Reconnaissance', schema: EVIDENCE_SCHEMA, agentType: 'code-analyzer' }
)

phase('Architecture')
const architecture = await agent(
  `You are the architecture/governance reviewer for a Caelum Build phase. READ ONLY.\n\nTarget: ${targetRepoPath}\nPhase: ${phaseName}\nInstruction:\n${instruction}\n\nCompact repository evidence:\n${JSON.stringify(evidence)}\n\nUse this authority order: explicit human phase instruction; Caelum Constitution/capabilities; accepted ADRs/governance; authoritative domain behavior/tests; implementation patterns; agent suggestions. Prefer reuse over new persistence. Preserve Linked != Satisfied, human-governed applicability where required, authoritative facts over suggestions, rejected != resolved, and human review for AI proposals when applicable.\n\nSet escalate=true rather than inventing an answer if the phase requires a new source of truth, domain-authority change, state-transition semantic change, permission/security boundary, compliance authority, cross-capability conflict, destructive/irreversible migration, or unresolved competing ownership. Return the bounded implementation contract via the schema.`,
  { label: 'caelum:architecture', phase: 'Architecture', schema: ARCH_SCHEMA, agentType: 'architecture' }
)

if (architecture.escalate) {
  phase('Handoff')
  return {
    phase: phaseName,
    status: 'ESCALATION_REQUIRED',
    architecture,
    evidence,
    changedFiles: [],
    verification: null,
    review: null,
  }
}

phase('Implement')
const implementation = await agent(
  `You are the bounded implementer for ${phaseName}. Target repository: ${targetRepoPath}.\n\nPhase instruction:\n${instruction}\n\nApproved architecture contract:\n${JSON.stringify(architecture)}\n\nImplement the smallest coherent patch that satisfies the instruction and stays inside allowedChanges. Do not perform attractive adjacent cleanup. Do not create anything listed in forbiddenChanges. Read only files needed for the patch. Preserve repository-local instructions. Do not push. Do not rely on GitHub Actions. Return changed files and a compact status via the schema.`,
  { label: 'caelum:implement', phase: 'Implement', schema: IMPLEMENT_SCHEMA, agentType: 'coder' }
)

phase('Verify')
const verification = await agent(
  `You are verifier for ${phaseName}. Target repository: ${targetRepoPath}. READ/RUN ONLY; do not edit.\n\nInstruction:\n${instruction}\n\nArchitecture verification plan:\n${JSON.stringify(architecture.verificationPlan)}\n\nChanged files reported by implementer:\n${JSON.stringify(implementation.changedFiles)}\n\nRun the narrowest meaningful local tests first, then affected integration/governance freshness checks, and broader regression only when justified by the actual change surface. Inspect git diff/status. Never claim an unrun test passed. Separate pre-existing failures from regressions introduced by this phase. Do not push or trigger CI. Return exact commands and results via the schema.`,
  { label: 'caelum:verify', phase: 'Verify', schema: VERIFY_SCHEMA, agentType: 'tester' }
)

phase('Review')
const review = await agent(
  `You are the final adversarial reviewer for ${phaseName}. Target repository: ${targetRepoPath}. READ ONLY. Inspect the actual git diff against the base/current branch, repository governance, and the phase instruction.\n\nInstruction:\n${instruction}\n\nArchitecture contract:\n${JSON.stringify(architecture)}\n\nVerification result:\n${JSON.stringify(verification)}\n\nCheck semantic correctness, authority boundaries, accidental new sources of truth, duplication, migrations, permissions/security, accessibility when UI changed, test adequacy, repository-intelligence freshness, and scope creep. A failing regression, governance violation, or unauthorized semantic expansion is BLOCK. Do not edit.`,
  { label: 'caelum:adversarial-review', phase: 'Review', schema: REVIEW_SCHEMA, agentType: 'reviewer' }
)

phase('Handoff')
return {
  phase: phaseName,
  status: review.verdict === 'BLOCK' || verification.regressions.length ? 'BLOCKED' : 'READY_FOR_HUMAN_REVIEW',
  architecture,
  evidence,
  implementation,
  verification,
  review,
  tokenPolicy: 'Caelum Engineering Harness v1: narrow retrieval, no duplicate reconnaissance, local-first verification; consult Ruflo cost-tracker for measured usage when enabled.',
}
