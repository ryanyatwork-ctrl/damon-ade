# Provider-loss failover and resumable runtime continuity

## Objective

Make ADE resilient to loss, outage, retirement, throttling, authentication failure, or unavailability of any individual model provider/runtime. An agent's identity, repository/worktree, durable memory, task context, artifacts, and permissions must survive a runtime/provider failure and be resumable on another qualified runtime without recreating the agent or losing durable state.

ADE already treats Claude Code, Codex, OpenCode, and OpenRouter-backed models as interchangeable session runtimes while keeping canonical agent memory outside the worktree. Provider-loss failover should extend that model from manual switching to controlled, policy-aware continuity.

## Scope

### Runtime/provider registry

Maintain a provider/runtime registry with declarative metadata including:

- runtime/provider ID and adapter version
- supported models and capabilities
- local vs. remote execution
- authentication state
- health/availability
- context/tool limitations
- cost class and configured budget constraints
- privacy/data-handling class where relevant
- compatibility with ADE memory/session bridge files
- preferred and fallback ordering by task/capability

Fallback order must be configurable by task/capability rather than one hard-coded global chain, and should eventually be consumable from Colony policy.

### Provider-loss detection

ADE must distinguish provider/runtime loss from ordinary task failure. Initial provider-loss signals should include:

- CLI/runtime unavailable or missing
- provider/model endpoint unavailable
- authentication revoked or expired
- model retired or access removed
- account/provider quota exhausted
- rate limiting that exceeds configured retry policy
- repeated provider 5xx/service-unavailable responses
- runtime crash/termination
- provider connection timeout or unreachable endpoint

A poor answer, failing tests, or an agent choosing the wrong approach is not automatically a provider-loss event; those remain normal verification/escalation cases.

### Durable resume checkpoint

Before and during meaningful work, maintain enough provider-neutral state to restart safely on another runtime. A checkpoint should reference:

- ADE agent identity
- team/agent/session/task/correlation IDs
- repository/worktree path and Git state
- current branch/commit/base information
- canonical agent memory and skills
- user-visible task/request and constraints
- approved plan/current task stage where available
- artifacts/files created or modified
- tool/action audit references
- unresolved questions, approvals, or blockers
- configured permissions and budget boundaries

Do not require copying hidden model reasoning or provider-proprietary session state. Resume from durable, user/task-visible state and verifiable artifacts.

### Controlled failover flow

Target flow:

`active runtime -> provider-loss detector -> checkpoint -> fallback policy -> compatible runtime -> resume packet -> continue task`

The fallback runtime inherits the task's constraints, permissions, repository/worktree, durable memory, audit/correlation ID, and remaining budget, never broader authority.

Possible outcomes:

- retry the same provider/runtime when policy allows
- switch model within the same provider
- switch runtime/provider, for example Claude -> Codex -> OpenCode/OpenRouter/local
- hand the task to Colony for broader A2A/provider routing when connected
- pause and request human approval if no safe/qualified fallback exists

### Safety, cost, and privacy gates

Failover must never silently weaken controls.

- A fallback cannot gain broader filesystem, tool, network, credential, or repository permissions.
- A fallback cannot exceed configured cost/budget limits simply because the preferred provider failed.
- If the only fallback changes an important privacy/data-handling boundary or would incur unapproved cost, pause for approval.
- Secrets remain in their existing secure stores and are injected only into the selected runtime as required.
- Repeated failover loops must be bounded and auditable.

### ADE UX

Expose provider-loss and recovery clearly:

- runtime health/degraded status
- failure reason and timestamp
- selected fallback and why it was chosen
- checkpoint/resume status
- whether human approval is required
- ability to retry the preferred provider or choose another qualified runtime manually

A failed provider must not make the durable ADE agent appear lost or reset.

### Colony integration boundary

When ADE is connected to Colony:

- ADE reports provider/runtime health and provider-loss events through the Colony channel adapter.
- Colony may select or recommend an alternate worker/runtime according to capability, evidence/confidence, risk, budget, and containment policy.
- ADE remains responsible for local workstation/session presentation and worktree continuity.
- Colony remains authoritative for distributed orchestration/policy when the task is under Colony control.
- Failover preserves the same Colony task/correlation/audit chain rather than creating an unrelated task.

## Acceptance criteria

- [ ] Runtime/provider registry supports declarative health, capabilities, priority/fallbacks, and policy-relevant metadata.
- [ ] Provider-loss failures are distinguished from semantic/task failures.
- [ ] ADE can create a provider-neutral resume checkpoint without relying on hidden model reasoning.
- [ ] A simulated provider outage during an active task can resume on another compatible runtime using the same agent/worktree/memory.
- [ ] Git/worktree state and artifacts are preserved across failover.
- [ ] Permissions, constraints, audit/correlation IDs, and remaining budget survive failover without widening.
- [ ] Unapproved cost/privacy-boundary changes stop for approval rather than silently failing over.
- [ ] Repeated failovers are bounded to avoid loops.
- [ ] UI exposes degraded/failover/resumed state and selected runtime.
- [ ] When connected to Colony, failover preserves the Colony task and audit chain.
- [ ] Tests cover runtime missing, auth failure, rate-limit exhaustion, service outage, model removal, fallback success, no-safe-fallback, and budget/privacy approval gates.

## Non-goals

- Do not serialize or transfer proprietary hidden reasoning between models.
- Do not assume every runtime is capability-equivalent.
- Do not treat a poor answer or failing code as a provider outage.
- Do not make ADE's UI/session process the durable source of truth for Colony-controlled task state.
- Do not silently spend additional money or relax security/privacy to preserve continuity.

## Relationship to Colony

ADE provides **local session/worktree continuity**. Colony provides **distributed provider/worker continuity and policy-aware rerouting**. Both should use compatible task/correlation identifiers and a provider-neutral resume envelope so a task can survive loss of a runtime without losing identity, evidence, permissions, or audit history.
