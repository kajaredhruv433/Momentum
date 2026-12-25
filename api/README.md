# Momentum API Showcase

Momentum's backend is a single **FastAPI** application. The portal and the interview room talk to it over **REST** for actions and **WebSockets** for live events and speech. This page maps the public surface of that API so reviewers can see how the system is divided. Request and response schemas are in [`showcase/backend/api_schemas.py`](../showcase/backend/api_schemas.py).

> This is an interface map, not a deployable specification. Implementation, prompts and internal services are in the private repository.

---

## Interview session

| Method | Route | Purpose |
|---|---|---|
| `GET` | `/api/interviews/setup-data` | Load the candidate and job context for setup |
| `POST` | `/api/interviews` | Create an interview: build the panel, assign voices, prepare the opening |
| `GET` | `/api/interviews/{id}` | Read the public interview state (stage, speaker, question, timer) |
| `POST` | `/api/interviews/{id}/question-started` | Mark that the first question was spoken, which **starts the server clock** |
| `POST` | `/api/interviews/{id}/answer` | Submit a voice transcript or typed answer (`input_method: voice \| text`) |
| `POST` | `/api/interviews/{id}/canvas` | Submit a system-design drawing for analysis |
| `POST` | `/api/interviews/{id}/speech-finished` | Finish the closing speech, which **triggers report generation** |

## Realtime

| Protocol | Route | Purpose |
|---|---|---|
| `WS` | `/api/interviews/{id}/events` | Interview event bus: speaker, question, stage, transcript and processing events |
| `WS` | `/api/interviews/{id}/stt` | Realtime speech-to-text relay |

## GitHub connection (Version 3)

| Method | Route | Purpose |
|---|---|---|
| `GET` | `/auth/github` → `/auth/github/callback` | OAuth connect, protected with a state value and an HTTP-only cookie |
| `GET` · `DELETE` | `/api/github/session` | Check or disconnect the GitHub session |
| `GET` | `/api/github/repositories` | List repositories the connected account can access |
| `POST` | `/api/github/repository` | Select a repository for this interview (checked against that list) |

## Repository assessment (Version 3)

| Method | Route | Purpose |
|---|---|---|
| `GET` | `/api/interviews/{id}/repository-assessment` | Poll pipeline readiness from the interview |
| `POST` | `/api/interviews/{id}/repository-assessment/finish` | Return to the interview after submission (resumes the clock) |
| `GET` | `/api/assessments/{id}` | Assessment status: `queued → fetching → analyzing → preparing → ready` |
| `POST` | `/api/assessments/{id}/start` | Open the editor and **start the five-minute window** |
| `GET` | `/api/assessments/{id}/files` | List sandbox files (the test shows as *locked*) |
| `GET` · `PUT` | `/api/assessments/{id}/file` | Read or save an editable file. **The locked test is refused here** |
| `POST` | `/api/assessments/{id}/run` | Run the focused test in the sandbox (runnable path only) |
| `POST` | `/api/assessments/{id}/hint` | Ask the guidance-only assistant |
| `POST` | `/api/assessments/{id}/submit` | Submit, evaluate in two steps, then tear down the sandbox |

## Platform

| Method | Route | Purpose |
|---|---|---|
| `GET` | `/api/health` | Health check |
| — | `/api/jobs`, `/api/applications`, `/api/recruiter`, `/api/resume`, `/api/users`, `/api/ai` | Recruitment portal resources: jobs, applications, recruiter views, resume parsing and AI screening |

---

## End-to-end sequence

```mermaid
sequenceDiagram
    participant C as Candidate
    participant Room as Interview room
    participant API as Momentum API
    participant GH as GitHub
    participant BG as Background pipeline
    participant SB as Daytona sandbox
    C->>API: Connect GitHub and select project
    C->>API: POST /interviews
    API-->>Room: Panel and opening question
    Room->>API: POST /question-started (clock starts)
    loop Adaptive interview
        C->>Room: Speak / type / draw
        Room->>API: POST /answer or /canvas
        API-->>Room: WS events: next speaker, question, tool
    end
    API->>BG: Queue pipeline after the contribution answer
    BG->>GH: Read snapshot at pinned commit
    BG->>SB: Build challenge, problem.md, locked test
    BG-->>API: status = ready
    API-->>Room: Panel opens the code editor
    Room->>API: /start · /file · /hint · /run
    Room->>API: POST /submit
    API->>SB: Correctness, then approach
    API->>SB: Delete sandbox
    API-->>Room: Result, interview resumes
    Room->>API: POST /speech-finished
    API-->>Room: Report ready
```

---

Related: [System Architecture](../docs/architecture.md) · [Interview Flow](../docs/interview-flow.md)
