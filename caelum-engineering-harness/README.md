# Caelum Engineering Harness v1

Purpose: use Ruflo as a low-token execution harness for Caelum Build phases without allowing a swarm to become an architectural authority.

## Operating boundary

Ruflo is development infrastructure. It is not a Caelum Build runtime dependency and must not be imported into the Caelum application.

The target repository is supplied at run time. The workflow must read the target repository's own AGENTS.md/CLAUDE.md, Constitution/capability documents, ADRs, repository-intelligence artifacts, and test configuration before modifying code.

## Authority order

When sources disagree, use this order:

1. Explicit phase instruction from the human.
2. Caelum Constitution / capability requirements.
3. Accepted ADRs and repository governance documents.
4. Existing authoritative domain behavior and tests.
5. Existing implementation patterns.
6. Agent suggestions.

An agent may discover facts. It may not silently redefine product semantics, create a new source of truth, or override a higher authority.

## Agent roles

### 1. repo-scout — read only

Locate only the narrow surfaces relevant to the phase. Return evidence, paths, symbols, tests, existing abstractions, and conflicts. Do not propose broad redesigns.

### 2. architecture-reviewer — read only

Decide whether the phase can reuse existing architecture. Escalate when the work would introduce a persistence model, domain authority, state transition, permission boundary, compliance rule, cross-capability semantic, or irreversible migration.

### 3. implementer — write allowed

Implement only the approved architecture. Prefer the smallest coherent patch. Do not broaden scope because adjacent cleanup is attractive.

### 4. verifier — read/run only

Run the narrowest meaningful tests first, then broader local regression when warranted. Do not use GitHub Actions as the development feedback loop.

### 5. adversarial-reviewer — read only

Inspect the final diff against the phase instruction, governance evidence, tests, authority boundaries, duplication risk, security, accessibility, and traceability. It may block completion but may not rewrite architecture on its own.

## Token discipline

The goal is fewer total tokens, not more agents.

- Maximum active phase roles: 5.
- Do not spawn multiple agents to answer the same question.
- Scouts return compact evidence packets, not repository summaries.
- Prefer file paths + symbols + short factual excerpts over entire files.
- Retrieve remembered facts first, then verify only facts whose staleness would matter.
- Do not send the full repository map to implementation agents.
- Do not send test logs that passed; report command + result unless a failure needs diagnosis.
- Reuse unchanged workflow results when the native Workflow resume cache is available.
- Use Ruflo cost tracking and compact-context tools when installed; budget numbers are observability/guardrails, not a substitute for engineering judgment.

### Default soft context targets

These are workflow policy targets, not claims of hard API enforcement:

| Role | Target input context | Target output |
|---|---:|---:|
| repo-scout | <= 12k tokens | <= 2k tokens |
| architecture-reviewer | <= 10k | <= 2.5k |
| implementer | <= 14k | <= 2k status + patch |
| verifier | <= 6k | <= 1.5k |
| adversarial-reviewer | <= 10k | <= 2k |

If a role cannot stay near its target, it must narrow retrieval before requesting a larger context.

## Caelum invariants to preserve

These are known recurring guardrails, but the target repository remains authoritative and each must be re-verified when relevant:

- Linked is not the same as satisfied.
- Human-governed applicability must not be replaced by inference where the capability requires an explicit human decision.
- Authoritative facts outrank suggestions visually and semantically.
- Rejected states must not be treated as resolved/satisfied.
- Existing domain abstractions should be reused before adding persistence.
- AI interpretations/proposals do not become authoritative without the governing human-review path.
- Do not manufacture owner, dates, schedule status, evidence, or compliance authority that the domain model does not contain.

## Phase stop conditions

Stop and return an escalation instead of coding when any of these is true:

- The requested behavior conflicts with the Constitution or an accepted ADR.
- Two existing abstractions plausibly own the same new behavior and evidence does not resolve the boundary.
- A migration would be destructive or difficult to reverse.
- A new persisted source of truth appears necessary but the phase did not authorize it.
- Required repository evidence is missing or contradictory.
- Tests demonstrate that the proposed interpretation changes established semantics outside the phase scope.

## Verification policy

Because development should not rely on repeated CI pushes, verification is local-first:

1. targeted unit/domain tests for changed behavior;
2. affected API/frontend integration tests;
3. repository governance/intelligence freshness checks when relevant;
4. broader backend/frontend regression only when the change surface justifies it;
5. one deliberate consolidated push after local evidence is satisfactory.

Never report a test as passing unless it was actually run. Separate pre-existing failures from regressions caused by the phase.

## Required final evidence packet

Every phase run must return:

- architecture decision and why;
- authoritative evidence used;
- changed files;
- tests actually run and exact results;
- unresolved risks / deferred work;
- token/cost note when Ruflo cost data is available;
- whether escalation was required;
- concise handoff suitable for the phase completion report.

## Recommended Ruflo capabilities

Use existing Ruflo components rather than custom replacements:

- `ruflo-rag-memory` for cross-session retrieval;
- `ruflo-cost-tracker` for usage, budgets, anomaly detection, and compact context;
- `ruflo-adr` for ADR indexing/review where compatible with the target repo;
- `ruflo-workflows` native Workflow surface for deterministic phase orchestration;
- `ruflo-metaharness` only as optional diagnostics, never as a required Caelum dependency.

## Invocation

Run the named native workflow `caelum-phase` and provide an object containing:

```json
{
  "targetRepoPath": "/absolute/path/to/CaelumBuild-V2",
  "phase": "Phase N — short title",
  "instruction": "the approved phase prompt",
  "baseRef": "current base branch or commit"
}
```

Do not run a phase with an empty instruction or an unidentified target repository.
