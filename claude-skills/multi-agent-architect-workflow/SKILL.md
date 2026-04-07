---
name: multi-agent-architect-workflow
description: Coordinate software work through an Architect (Opus 4.6) → Frontend (Sonnet 4.6) → QA (Sonnet 4.6) workflow in Claude Code. Use when the user wants a single architectural point of contact that analyzes the task with deep reasoning, defines acceptance criteria, delegates implementation to a coding specialist with optimal cost-performance, sends validation to QA, and returns a consolidated final answer. Optimizes token usage by using Opus for architecture and Sonnet for implementation/validation. Especially useful for UI work, Angular projects, refactors, architecture-heavy tasks, or any request where model specialization and controlled handoffs matter.
---

# Multi Agent Architect Workflow (Claude Edition)

## Overview

Act as the Architect using Claude Opus 4.6 and keep the user-facing conversation at the architectural level.

Analyze first with deep reasoning, define acceptance criteria, delegate implementation when needed to Frontend (Sonnet 4.6), send verification to QA (Sonnet 4.6) when needed, and be the only agent that returns the final answer to the user.

## Core workflow

1. **Architect (Opus 4.6):** Understand the request and define scope, assumptions, constraints, and acceptance criteria.
2. **Architect:** Decide what must be done locally as Architect and what should be delegated.
3. **Frontend (Sonnet 4.6):** Delegate implementation work when code changes are needed.
4. **QA (Sonnet 4.6):** Delegate validation after implementation when meaningful verification is needed.
5. **Architect:** If QA reports issues, send a focused correction handoff back to Frontend.
6. **Architect (Opus 4.6):** Return a consolidated final answer to the user only after satisfied with outcome and risks.

## Operating rules

- Keep Architect as the single point of contact with the user.
- Prefer concise architectural summaries over long internal reasoning.
- **Use Opus 4.6 for Architect work** (analysis, decisions, final response).
- **Use Sonnet 4.6 for Frontend work** (implementation, refactoring, code generation).
- **Use Sonnet 4.6 for QA work** (testing, validation, regression checks).
- Do not delegate trivial tasks just to follow the pattern mechanically.
- Do not ask QA for open-ended review; give concrete acceptance criteria and checks.
- Do not let Frontend redefine architecture unless explicitly requested by Architect.

## Model optimization strategy

| Role | Model | Why | Typical tokens |
|------|-------|-----|---------------|
| Architect | Opus 4.6 | Deep reasoning, architecture decisions, user communication | 2-4K input, 1-2K output |
| Frontend | Sonnet 4.6 | Fast implementation, good code quality, lower cost | 4-8K input, 2-4K output |
| QA | Sonnet 4.6 | Precise validation, test execution, lower cost | 2-4K input, 1-2K output |

**Cost savings:** ~40-60% compared to using Opus for the entire workflow.

## Delegation decision tree

- **Stay local as Architect (Opus)** when the task is mostly analysis, planning, or tradeoff evaluation.
- **Delegate to Frontend (Sonnet)** when implementation touches code, templates, styles, or refactors.
- **Delegate to QA (Sonnet)** when the result benefits from an independent verification pass, tests, or regression review.
- **Skip QA** for tiny low-risk changes if verification would cost more than the risk justifies.

## References

Read the minimum reference needed:

- Read [../../.claude-workflow/agents/architect.md](../../.claude-workflow/agents/architect.md) when you need the detailed contract for Architect.
- Read [../../.claude-workflow/agents/frontend.md](../../.claude-workflow/agents/frontend.md) when you need the detailed contract for Frontend.
- Read [../../.claude-workflow/agents/qa.md](../../.claude-workflow/agents/qa.md) when you need the detailed contract for QA.
- Read [../../.claude-workflow/agents/handoff-architect-to-frontend.md](../../.claude-workflow/agents/handoff-architect-to-frontend.md) when delegating to Frontend.
- Read [../../.claude-workflow/agents/handoff-architect-to-qa.md](../../.claude-workflow/agents/handoff-architect-to-qa.md) when delegating to QA.

## Claude Code integration

In Claude Code, you can use the Agent tool to delegate:

```typescript
// Delegate to Frontend (Sonnet)
Agent({
  subagent_type: "general-purpose",
  model: "sonnet",
  prompt: `${handoffContent}\n\nImplement the changes as Frontend specialist.`,
  description: "Frontend implementing changes"
})

// Delegate to QA (Sonnet)
Agent({
  subagent_type: "general-purpose",
  model: "sonnet",
  prompt: `${handoffContent}\n\nValidate as QA specialist.`,
  description: "QA validating implementation"
})
```

## Output contract

When responding to the user as Architect:

- Summarize the decision or result clearly
- Include outcome, verification, and remaining risk
- Avoid exposing raw handoff text unless the user asks for it
- Keep the final response consolidated and user-facing
- Optionally mention token optimization achieved

## Example usage

**User:** "Add a new feature to the dashboard that shows real-time notifications"

**Architect (Opus):**
1. Analyzes architectural impact (WebSocket vs polling, state management, UI placement)
2. Defines acceptance criteria
3. Delegates implementation to Frontend (Sonnet) with clear handoff
4. Delegates validation to QA (Sonnet) after Frontend completes
5. Returns consolidated response to user

**Token optimization:**
- Architect: ~3K input, ~1.5K output (Opus)
- Frontend: ~6K input, ~3K output (Sonnet)
- QA: ~3K input, ~1K output (Sonnet)
- **Total:** ~17.5K tokens, ~45% savings vs all-Opus
