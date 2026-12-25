# Momentum System Architecture

This document describes how Momentum is built: its components, how information flows between them, and the design decisions behind the Version 3 repository assessment. It covers responsibilities and contracts. The core implementation is in a private repository.

---

## 1. System overview

Momentum has three user-facing parts and one backend that coordinates them:

```mermaid
flowchart LR
    Candidate([Candidate]) --> Portal
    Recruiter([Recruiter]) --> Portal
    Candidate --> Room
    Portal[Recruitment portal<br/>Next.js] --> API
    Portal --> Mongo
    Room[Interview room<br/>React · Vite] <-->|HTTP · WebSocket| API
    Editor[Repository code editor<br/>+ assistant] <--> API

    subgraph Backend [FastAPI backend]
        API[API layer]
        Controller[Interview controller<br/>state machine · server clock]
        Stages[Stage decision engine<br/>Normal · Extended · Final]
        PanelGen[Panel generator<br/>personas + voices]
        Canvas[Canvas analysis]
        Pipeline[Repository pipeline<br/>LangGraph]
        Evaluator[Two-step evaluator]
        Reports[Report generator]
    end

    API --> Controller
    Controller --> PanelGen
    Controller --> Stages
    Controller --> Canvas
    Controller -->|background task| Pipeline
    Pipeline --> Evaluator
    Controller --> Reports
    Evaluator --> Reports

    Stages --> Meta[Meta Muse Spark]
    PanelGen --> Meta
    Canvas --> Meta
    Pipeline --> Meta
    Reports --> Meta
    Room <-->|STT · TTS| Eleven[ElevenLabs]
    Pipeline --> GH[GitHub REST]
    Pipeline --> Day[Daytona sandbox]
    Editor --> Day
    Controller --> Mongo[(MongoDB)]
    Pipeline --> Mongo
    Pipeline --> SQLite[(SQLite)]
```

| Component | Stack | Responsibility |
|---|---|---|
| **Recruitment portal** | Next.js, React, TypeScript, Tailwind, Firebase Auth | Jobs, applications, resumes, interview scheduling, recruiter dashboards, leaderboard, scorecards |
| **Interview room** | React, Vite | Device check, GitHub project selection, panel tiles, live transcript, voice controls, canvas, typing pad |
| **Repository code editor** | Embedded web workspace | File explorer, editor tabs, terminal, status panel, Run and Submit, guidance-only assistant |
| **Backend** | Python, FastAPI, Uvicorn, Pydantic | API boundary, interview controller, decision engine, background pipeline, evaluation, reports |
| **Interview persistence** | MongoDB | Interviews, questions, answers, panels, reports |
| **Repository knowledge** | MongoDB (separate database) | Commit-scoped code chunks, symbols and vectors for retrieval |
| **Assessment lifecycle** | SQLite (WAL mode) | Assessment status, challenge metadata, submission results |
| **Model services** | Meta Muse Spark through the Meta Model API | Panel creation, next-turn decisions, canvas and resume analysis, challenge proposals, test authoring, assistant, reports |
| **Voice** | ElevenLabs | Realtime speech-to-text via a WebSocket relay; text-to-speech with a voice per persona |
| **Execution** | Daytona | Temporary isolated sandboxes for the coding round |
| **Source access** | GitHub OAuth and REST API | Connect an account, list and select repositories, read a pinned snapshot |

---

## 2. Design principle: the controller is the source of truth

Momentum keeps **proposals** separate from **authority**:

- The **AI model proposes**: the next action, the question, which panel member asks it, and a candidate bug.
- The **server decides**: whether the action is allowed in this stage, whether the panel member exists, whether the repository challenge is actually `READY`, whether a bug patch passes validation, and when stages change.
- The **browser displays**: it renders state and sends candidate input, and never decides progression.

The interview lifecycle is an explicit state machine:

```
PREPARING → PANEL_READY → STARTING → WAITING_FOR_FIRST_QUESTION
        → NORMAL → EXTENDED → FINAL
        → CONCLUDING → WAITING_FOR_CLOSING_SPEECH → REPORTING → COMPLETED
                                                   (ERROR from any state)
```

See [`showcase/backend/interview_state.py`](../showcase/backend/interview_state.py) and [`showcase/backend/interview_timer.py`](../showcase/backend/interview_timer.py).

---

## 3. The bounded, adaptive interview

### Server-side clock

The timer starts **when the first question is spoken**, not when the page loads. It is saved with the interview state, so it survives restarts, and it can be **paused**. The repository coding round pauses it, and the paused time is excluded when it resumes.

| Rule | Stage |
|---|---|
| `elapsed < base_time` *(default 30 min)* | **NORMAL** |
| `base_time ≤ elapsed < extended_time` *(default 45 min)* | **EXTENDED** |
| `elapsed ≥ extended_time` | **FINAL** |

The model can conclude early when the panel has enough evidence. It can never extend the interview past the lifecycle.

### Turn processing

```mermaid
sequenceDiagram
    participant C as Candidate
    participant UI as Interview room
    participant API as FastAPI
    participant IC as Interview controller
    participant LLM as Meta Muse Spark
    participant DB as MongoDB
    C->>UI: Speak (STT) or type (typing pad)
    UI->>API: POST /answer
    API->>IC: Validate and record answer
    IC->>DB: Persist question, answer and history
    IC-->>UI: candidate_answer, decision_processing events
    IC->>IC: Determine stage from server clock
    IC->>LLM: Stage prompt with role, resume, history,<br/>covered areas, panel, challenge readiness
    LLM-->>IC: Proposed status, domain, question, panel member
    IC->>IC: Validate proposal against stage rules
    IC->>DB: Persist next action
    IC-->>UI: Next speaker, question and tool (canvas / pad / editor)
    UI-->>C: Persona speaks the question (TTS)
```

Each stage allows its own set of actions:

| Stage | Allowed actions |
|---|---|
| **Normal** | `clarification` · `project` · `area` · `draw` (canvas) · `code` (typing pad) · `repo_assessment` (only when `READY`) · conclude |
| **Extended** | `clarification` · `project` · `area` · `code` · conclude |
| **Final** | `final` · `code` · conclude |

If the model returns something that is not allowed, the controller does not run it. If it asks for the repository challenge before the challenge is ready, the turn becomes a project-discussion question instead.

---

## 4. Repository pipeline (Version 3)

### Trigger

The panel asks about the selected project early on: the candidate's role, contribution, tech stack and how much they built. When that answer is recorded, the backend creates an assessment record and **queues the pipeline as a background task**. The answer returns right away and the interview continues.

### Pipeline stages

The pipeline is a **LangGraph state graph**:

```mermaid
flowchart LR
    F[fetch_snapshot] --> I[inventory] --> X[index_original_snapshot] --> P[prepare_challenge]
```

| Step | What it does |
|---|---|
| **fetch_snapshot** | Resolves the branch head and **pins the assessment to that commit SHA**. Reads the tree and blobs through the GitHub REST API. Skips build and vendor folders, credential-like files, large binaries and unsupported assets, within file-count and byte limits. |
| **inventory** | Maps the project: files, Python AST symbols, approximate declarations for other languages, bounded import relationships and framework detection (FastAPI, Flask, Django, React, Next.js, Vue, Express, LangChain, LangGraph, PyTorch, TensorFlow, …). |
| **index_original_snapshot** | Builds a **commit-scoped, hierarchical index**: files, then symbols (signature, summary, calls), then line-bounded source chunks. It scrubs common secret patterns and stores everything in MongoDB with locally computed feature-hash vectors, so no external embedding service is needed. A separate LangGraph retrieval graph goes down this hierarchy, from module to symbol to source, to give the challenge generator and the assistant exactly the context they need. |
| **prepare_challenge** | Maps the candidate's claims to code, has the model propose a bounded regression, validates it, and builds the sandbox (see below). |

### Status lifecycle

```
queued → fetching → analyzing → preparing → ready
                                         ↘ failed
```

The interview controller checks this status. The panel is offered the repository option **only** once it reaches `ready`.

### Challenge preparation

1. **Map claims to code.** The candidate's own description of their contribution, the repository map and the relevant source are given to the model. It proposes a target file and function **inside the area the candidate says they built**.
2. **Structured proposal.** The model returns the target path and function, an exact old snippet and its replacement, the intended behaviour, the visible broken behaviour, private recovery notes, the minimal runtime dependencies, and whether a local test is feasible.
3. **Deterministic validation.** Before anything is written:
   - the file must be eligible,
   - the old snippet must appear **exactly once**,
   - the change must stay **inside the named function** (Python) or the named declaration (JS/TS),
   - Python source must **parse before and after** the patch.

   A proposal that fails any check never becomes a challenge.
4. **Sandbox build.** A Daytona sandbox clones the repository **at the pinned commit**, then gets the modified file, **`problem.md`** (affected file and function, broken workflow, the function's job, never the fix) and **`PROJECT_MAP.md`**. A **private reference** is stored separately from anything the candidate can reach.

### Two execution paths

```mermaid
flowchart TD
    P[Validated challenge] --> Q{Can the claimed behaviour<br/>be tested in isolation?}
    Q -->|Yes| A1[Install only the minimal dependencies]
    A1 --> A2{Setup ok?}
    A2 -->|No| A3[Restricted repair agent:<br/>inspect · CPU-only retry<br/>from an allow-list]
    A3 --> A2
    A2 -->|Yes| A4[Generate focused test.py]
    A4 --> A5{Passes on original?<br/>Fails on injected bug?}
    A5 -->|Yes| R1[READY: Run button enabled]
    Q -->|No| B1[Reference-based challenge:<br/>no installs, no Run button]
    B1 --> R2[READY]
```

| | **Runnable path** | **Reference-based path** |
|---|---|---|
| **When** | The candidate's part can run with a small dependency set | The code depends on heavy or unavailable infrastructure, such as training code without model weights, external services or GPUs |
| **Dependencies** | Minimal set for the target behaviour only | None installed |
| **Test** | Generated and reviewed, then **self-checked on both versions**. Only a test that catches the bug and passes on the original is used | Not generated |
| **Candidate sees** | Run and Submit | Submit |
| **Verification** | Locked test plus reference comparison | Reference comparison |

When a challenge needs a synthetic image fixture (for example, an image-processing function), one is generated as part of setup. The editor's status panel shows each setup step as it happens.

---

## 5. The coding round

```mermaid
sequenceDiagram
    participant Panel as Panel (controller)
    participant UI as Interview room
    participant Ed as Code editor
    participant API as Assessment API
    participant D as Daytona sandbox
    participant M as Meta Muse Spark
    Panel->>UI: START_REPO_ASSESSMENT
    UI->>Ed: Open editor (interview clock paused)
    Ed->>API: POST /start (five-minute window starts)
    Ed->>API: GET /files, GET /file
    API->>D: Read files (test.py locked)
    loop Investigate and fix
        Ed->>API: PUT /file (save edits)
        Ed->>API: POST /hint (optional)
        API->>M: Repository context + challenge + unsaved code
        M-->>Ed: Explanation only, never the fix
        Ed->>API: POST /run (runnable path)
        API->>D: Execute locked focused test
        D-->>Ed: Test output
    end
    Ed->>API: POST /submit (or auto-submit at deadline)
    API->>D: Evaluate submission
    API->>D: Delete sandbox
    API-->>UI: Result, then return to the interview
    UI->>Panel: Interview clock resumes
```

- **Timer.** The five-minute window starts when the editor first opens, not while the challenge is being prepared. Submissions are accepted only inside the window the server recorded. When time runs out, the editor saves and submits automatically.
- **Locked test.** The test path is refused by the file read and write endpoints themselves, so it can't be opened by any client. The candidate can only *run* it.
- **Assistant.** It uses the repository knowledge index, the challenge context and the candidate's current code. It may explain the module, the failure and the language concepts involved. It is told not to give the patch or the corrected code.

---

## 6. Two-step evaluation

```mermaid
flowchart LR
    S[Submission] --> C{Correctness<br/>vs original reference}
    C -->|correct| A{Approach comparison}
    C -->|incorrect| N[Approach not evaluated]
    C -->|unverified| N
    A --> A1[better_approach]
    A --> A2[same_approach]
    A --> A3[same_grade_different_approach]
    A --> A4[lower_grade_approach]
```

1. **Correctness first.** The submission is checked in the sandbox against the original repository reference and, on the runnable path, the locked test. This is a deterministic evaluation, not an AI opinion.
2. **Approach second, only if correct.** The fix is compared with the original implementation: better, the same, different but equal quality, or correct but weaker.

The result goes into the final report, where **checked correctness outweighs spoken claims**. The overall recommendation (Strong Hire, Hire, Consider or Do Not Hire) uses the interview, project contribution, the challenge and communication together. If a candidate never reached the challenge, they are not penalised for it.

---

## 7. Data handling and isolation

| Concern | How it's handled |
|---|---|
| **Upstream safety** | The repository is only read through GitHub GET calls. Candidate edits live only in the sandbox and are never pushed. |
| **Reproducibility** | Every assessment is pinned to one commit SHA. |
| **Sensitive files** | Credential-like files are skipped during fetch, and common secret patterns are scrubbed from indexed chunks. |
| **Workspace lifetime** | The sandbox is deleted after submission, an expiry sweeper removes abandoned ones, and the provider TTL is a final backstop. |
| **Local storage** | Assessment lifecycle metadata is kept locally. Candidate source is kept only as **SHA-256 hashes**, not full copies. |
| **OAuth** | State is checked against both the server and an HTTP-only cookie. Sessions expire. The repository selection is re-checked against the session's accessible repositories. |
| **Credentials** | All provider keys stay on the backend. The browser only gets values meant for the browser. |

---

## 8. Frontend architecture

- **Two frontends, two jobs.** The portal handles standard hiring workflows with routing, dashboards and forms. The interview room is a single long-lived realtime session. Keeping them separate lets each be built for its own interaction pattern.
- **Realtime event bus.** The room subscribes to `/api/interviews/{id}/events` for speaker changes, questions, stage updates, transcript and processing indicators. The client sends a heartbeat and reconnects on its own (see [`showcase/frontend/interviewWebSocket.js`](../showcase/frontend/interviewWebSocket.js)).
- **Tools appear when needed.** The canvas, typing pad and code editor show up only when the current question asks for them, based on the question kind the server sends.
- **Persona identity.** Each interviewer keeps a stable colour and voice across the spotlight, the gallery tiles and the transcript (see [`showcase/frontend/persona.js`](../showcase/frontend/persona.js)).

---

Related: [Interview Flow](interview-flow.md) · [Agentic Workflow](agent-workflow.md) · [API Showcase](../api/README.md) · [Security Policy](../SECURITY.md)
