# Agentic Interview Workflow

Momentum's panel is **agentic**. After every answer it chooses what to do next and who should do it, using the full interview context. It works inside rules the server enforces, so it stays useful and never runs away with the interview.

---

## The decision cycle

```mermaid
flowchart TD
    Ctx[Context:<br/>role requirements · resume · projects<br/>full Q&A history · covered vs. uncovered areas<br/>panel · stage · challenge readiness] --> Decide{Decision engine}
    Decide --> V[Verbal interview<br/>clarify · project · new area]
    Decide --> SD[System design<br/>canvas]
    Decide --> TP[Syntax question<br/>typing pad]
    Decide -. challenge READY .-> RC[Repository coding round]
    Decide --> End[Conclude]
    V --> Who[Pick the best-suited panel member]
    SD --> Who
    TP --> Who
    RC --> Back[Submit → two-step judging → resume]
    Back --> Who
    Who --> Check{Server validation}
    Check -->|valid| Ask[Persona asks in their own voice]
    Check -->|invalid| Safe[Safe fallback]
    Ask --> Ctx
```

---

## Three options, then a fourth

During the Normal stage the panel has **three options**:

1. **Continue the verbal interview.** Clarify a vague answer, dig into a project or open an uncovered area.
2. **Ask a system-design question** on the canvas.
3. **Ask a syntax question** on the typing pad.

While those continue, the repository pipeline prepares a challenge in the background. **When it reaches `READY`, a fourth option unlocks:** open the code editor and ask the candidate to fix the bug in their own project. After they submit, the panel goes back to the first three options.

If the model picks the fourth option *before* the challenge is ready, the server turns it into a project-discussion question, so the interview never stalls waiting for the sandbox.

---

## What makes it agentic

| Ability | Example |
|---|---|
| **Follows up on weak answers** | A vague claim about "optimising the pipeline" leads to a clarifying question about what was measured. |
| **Covers what's still missing** | It tracks covered competencies and moves to areas that still need evidence instead of following a fixed list. |
| **Picks the right interviewer** | Technical depth goes to the Lead Technical Interviewer, product judgement to the Product Manager, and so on. |
| **Picks the right response mode** | Speech for reasoning, the canvas for architecture, the typing pad for syntax, the editor for real project code. |
| **Knows when to stop** | It can conclude early once it has enough evidence. It can never extend past the lifecycle. |

---

## Agents beyond the panel

The panel isn't the only agentic part of Momentum:

- **Challenge planner.** It reads the candidate's claims and the repository map, and proposes a target function and a bounded bug. Deterministic checks then accept or reject the proposal.
- **Test author and reviewer.** It writes a focused test and reviews it. The test is only used if it passes on the original code and fails on the bug.
- **Dependency repair agent.** If environment setup fails, a tool-using agent diagnoses the problem through a **restricted allow-list** of actions (inspect package state, CPU-only retry) with a hard limit on tool calls.
- **Guidance assistant.** It uses retrieval over the hierarchical repository index to explain code. It is not allowed to give the fix.

---

## Guardrails

- **Proposals, not authority.** Every model output is validated before it runs: allowed action, existing panel member, real readiness and a valid patch.
- **Stage-scoped options.** Extended and Final each allow a smaller set of actions than Normal.
- **Safe failure.** A malformed decision never produces a broken turn. The controller falls back to a safe outcome.
- **Shared state.** The personas share one interview state, so they don't repeat each other or contradict the record.

---

Related: [Interview Flow](interview-flow.md) · [System Architecture](architecture.md)
