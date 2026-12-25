<div align="center">

# Momentum

### An agentic, multi-role AI interview panel that checks a candidate's claims

**Momentum interviews candidates the way a strong hiring panel does.** It talks with them, has them draw the architecture, asks them to write code, and then puts a bug into *their own GitHub project* to see whether they can fix it.

![Python](https://img.shields.io/badge/Python-FastAPI-009688?logo=fastapi&logoColor=white)
![Next.js](https://img.shields.io/badge/Next.js-React%20·%20TypeScript-000000?logo=nextdotjs&logoColor=white)
![Vite](https://img.shields.io/badge/Interview%20Room-React%20·%20Vite-646CFF?logo=vite&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-SQLite-47A248?logo=mongodb&logoColor=white)
![LangGraph](https://img.shields.io/badge/Pipeline-LangGraph-1C3C3C)
![Daytona](https://img.shields.io/badge/Sandbox-Daytona-6E40C9)
![ElevenLabs](https://img.shields.io/badge/Voice-ElevenLabs-000000)
![Meta](https://img.shields.io/badge/LLM-Meta%20Muse%20Spark-0467DF?logo=meta&logoColor=white)

</div>

---

## 🎬 Full explanation video (13 minutes)

[![Momentum: full explanation and live interview demonstration](demo/demo-video-preview.png)](https://www.youtube.com/watch?v=Vsutph-l0Jc&t=100s)

**[▶ Watch the 13-minute full explanation on YouTube](https://www.youtube.com/watch?v=Vsutph-l0Jc&t=100s)**. It walks through the platform and a complete live interview with the multi-role AI panel.

---

## Contents

- [The problem Momentum solves](#the-problem-momentum-solves)
- [What Momentum is](#what-momentum-is)
- [Product evolution: Version 1 → 2 → 3](#product-evolution)
- [How an interview works](#how-an-interview-works)
  - [The agentic multi-role panel](#1-the-agentic-multi-role-panel)
  - [Why the interview is bounded by three stages](#2-why-the-interview-is-bounded-by-three-timed-stages)
  - [System-design canvas](#3-the-system-design-canvas)
  - [Typing pad (Version 3)](#4-the-typing-pad-version-3)
  - [GitHub project challenge (Version 3)](#5-the-github-project-challenge-version-3)
  - [The decision engine](#6-the-decision-engine-what-the-panel-can-do-next)
  - [Evidence-based evaluation](#7-evidence-based-evaluation)
- [Screenshots](#screenshots)
- [Architecture](#architecture)
- [Engineering highlights](#engineering-highlights)
- [Tech stack](#tech-stack)
- [Code showcase](#code-showcase)
- [Documentation](#documentation)
- [Source code availability](#source-code-availability)
- [Contact](#contact)

---

## The problem Momentum solves

A resume says *"Built the payment service in FastAPI"*. A normal interview can only ask about that. A good candidate and a good storyteller can sound the same.

Momentum tests the claim directly:

1. **Talk.** A panel of AI interviewers, each with their own role, voice and focus, runs a live spoken interview.
2. **Draw.** When a design question comes up, the candidate sketches the architecture on a canvas and the panel reads the drawing.
3. **Write.** When the panel wants to check syntax, a typing pad appears and the candidate writes a function or a SQL query.
4. **Prove it.** While the conversation continues, Momentum reads the candidate's GitHub repository. It finds the code they say they wrote, puts a bug into that code in an isolated sandbox, and asks them to fix it.

**The result: candidates can't bluff.** Claim too much and you will meet a bug in code you can't explain. Claim too little and the panel sees a small contribution. Every answer counts toward the evaluation.

---

## What Momentum is

Momentum is a complete recruitment platform built around a **live, agentic interview**:

- **A recruitment portal** (Next.js) where recruiters post roles, review applicants and see a ranked leaderboard. Candidates use it to apply, manage their resume and launch interviews.
- **A realtime interview room** (React + Vite) with a video-call style panel, a live transcript, voice in and out, a drawing canvas, a typing pad and an embedded code editor.
- **A FastAPI backend** that owns the interview state machine and timer, coordinates the panel, and runs repository analysis in the background. It also manages the Daytona sandbox where the coding challenge runs.
- **An evaluation engine** that turns the transcript, drawings, typed answers and checked coding results into a structured hiring report.

---

## Product evolution

| | **Version 1: Foundation** | **Version 2: Adaptive voice interview** | **Version 3: Project-grounded assessment** *(current)* |
|---|---|---|---|
| **Theme** | The recruitment product and an AI-led interview | A live, spoken, multimodal interview with a fixed time limit | Checked evidence from the candidate's own code |
| **Recruiter side** | Job posting, applicants, AI resume screening | Ranked leaderboard, detailed AI scorecards | Reports now include code correctness and a comparison of the candidate's approach |
| **Candidate side** | Jobs, applications, resume profile | Device check lobby, video-call style interview room | GitHub connection and project selection before the interview |
| **Interview** | Role-aware, multi-role AI panel with resume context | Realtime voice (ElevenLabs STT/TTS), coordinated panel turns, interruption handling, live transcript | All of Version 2, plus new interview tools that open when needed |
| **Structure** | Question-and-answer session | **Three bounded stages, Normal → Extended → Final**, driven by a server-side clock | Same bounded lifecycle. The interview clock pauses during the coding round |
| **Response modes** | Spoken and typed answers | + **System-design canvas** with visual diagram analysis | + **Typing pad** for syntax and SQL, + **repository code editor** with an AI assistant |
| **Evaluation** | Post-interview assessment | Evidence-based report: strengths, concerns, hire and reject reasons | **Two-step code judging** (correct first, then approach), with checked correctness given the most weight |

Version 3 does not replace Version 2. It builds on top of it: the conversation and the canvas work as before, and the new tools join the panel's set of options.

---

## How an interview works

### 1. The agentic multi-role panel

For every job, Momentum creates a **panel of one to five interviewer personas**, such as an HR Manager, a Lead Technical Interviewer and a Product Manager. Each persona gets a role, a seniority, an evaluation focus and **a voice that suits the role**. In the room they appear as video-call tiles that light up when that interviewer asks or speaks.

The panel is **agentic**. After every answer, a decision step looks at the role requirements, the candidate's resume and projects, the full question-and-answer history, which competencies are covered and which are not, and which tools are ready. It then decides:

- **What to do next:** probe a vague answer, dig into a project, open a new competency area, ask for a drawing, ask for code, open the repository challenge, or conclude.
- **Who asks it:** the panel member whose role fits the question best.

The personas share one interview state and take turns under one controller. That keeps the panel consistent: interviewers don't repeat each other, and every turn moves the evaluation forward.

### 2. Why the interview is bounded by three timed stages

An open-ended AI interviewer has a real failure mode: **it never stops.** There is always one more follow-up, and a "30-minute" interview can drift for hours.

Momentum separates two concerns:

- **What gets asked** is adaptive and chosen by the agentic panel.
- **When the interview moves on and ends** is fixed and controlled by the server.

```mermaid
stateDiagram-v2
    direction LR
    [*] --> Normal
    Normal --> Extended: base time reached
    Normal --> Concluding: panel has enough evidence
    Extended --> Final: extended threshold reached
    Extended --> Concluding: panel has enough evidence
    Final --> Concluding: final question answered
    Concluding --> Reporting: closing speech finished
    Reporting --> [*]
```

| Stage | Purpose | What the panel can do |
|---|---|---|
| **Normal** *(default first 30 min)* | Broad, adaptive interviewing | Clarify, discuss projects, cover new areas, use the canvas, use the typing pad, and **open the repository challenge** once it is ready |
| **Extended** *(default up to 45 min)* | Go deeper on areas that are still unclear | Clarify, discuss projects, cover remaining areas, use the typing pad |
| **Final** | Last high-value questions | A final evaluation question or a last code question, then close |

The clock is **owned by the server**. It starts when the first question is spoken, not when the page loads. The browser only displays it. The AI model never decides when a stage changes. The session length can vary, since a strong candidate may finish in Normal, but **it always fits inside a known time budget.**

### 3. The system-design canvas

When a question needs architecture, the panel invites the candidate to **draw it**. The canvas sits inside the interview room. When the candidate submits a sketch, the backend analyses the image and extracts the **components, relationships and data flows**, plus design notes and suggestions. That analysis joins the spoken explanation as evidence.

The canvas is a tool the panel can choose inside a stage. It is **not** an extra stage.

### 4. The typing pad (Version 3)

Talking about code is not the same as writing it. When the panel decides to check **syntax knowledge**, it asks for a small self-contained function or a single SQL query, and **a typing pad appears automatically** in the interview room.

The pad supports multi-line code with tab indentation. The answer is sent back through the normal answer path with its formatting kept, so the panel reads real code, not a flattened transcript. Then the conversation continues.

### 5. The GitHub project challenge (Version 3)

This is the core of Version 3. **Momentum turns the candidate's own project into a live, personalised coding round.**

**Before the interview.** The candidate connects GitHub through OAuth and picks a repository. If their resume links a GitHub project, Momentum pre-selects it. They agree to a temporary, isolated analysis. The original repository is never modified.

**During the interview, in the background:**

```mermaid
flowchart LR
    A[Candidate explains role,<br/>contribution and tech stack] --> B[Fetch snapshot<br/>pinned to a commit SHA]
    B --> C[Inventory<br/>symbols, imports, frameworks]
    C --> D[Index<br/>commit-scoped knowledge base]
    D --> E[Map claims to code<br/>find what they built]
    E --> F[Inject one bounded bug<br/>in an isolated Daytona sandbox]
    F --> G[Write problem.md,<br/>PROJECT_MAP.md, locked test]
    G --> H{Runnable in<br/>isolation?}
    H -->|Yes| I[Install minimal deps<br/>self-check the test]
    H -->|No| J[Reference-based path<br/>no installs, no Run]
    I --> K[READY]
    J --> K
```

1. Early on, the panel asks what the candidate built in that project: their **role, contribution, tech stack and how much of it they wrote**. This is an ordinary spoken interview turn.
2. As soon as the answer arrives, a **background pipeline** starts. The live interview does not wait for it. The pipeline fetches the repository at a **pinned commit**, skips vendor and build folders and anything that looks like a credential, maps the project structure, and builds a **hierarchical, commit-scoped knowledge index** that both the challenge generator and the assistant can query.
3. The pipeline matches the candidate's **claims to the code**. It picks a function inside the part *they said they built* and introduces **one small, realistic bug** there. The bug patch must pass strict checks before it is used: the target must be eligible, the replaced snippet must appear exactly once, the change must stay inside the named function, and Python files must parse before and after the change. A patch that fails any check is never shown to the candidate.
4. It writes a **`problem.md`** describing the broken behaviour (never the fix) and a **`PROJECT_MAP.md`** to help the candidate find their way around.
5. Then it chooses one of **two execution paths**:

| Path | When | What happens |
|---|---|---|
| **Runnable** | The candidate's part can be tested on its own | Only the **minimal dependencies** for that part are installed in the sandbox. If setup fails, a restricted AI repair agent can inspect and retry, but only through a short allow-list of safe actions. A focused **`test.py` is generated and self-checked: it must pass on the original code and fail on the injected bug.** Then a **Run** button appears. |
| **Reference-based** | The code depends on heavy infrastructure, for example training code with no model weights | Nothing is installed and no Run button is shown. The bug and `problem.md` are still prepared, and the fix is verified against the original repository. |

**When the challenge is ready, the panel gets a new option.** It can open the code editor at any point it thinks is right. The interview clock **pauses**, and the candidate gets a **five-minute** window in a VS Code-style editor running on the sandbox, with a file explorer, terminal, status panel and **Run** / **Submit**.

- **The test file is locked.** `test.py` appears in the explorer as *locked*. The candidate can't open, read or edit it. Only the Run button executes it against the module with the bug.
- **The AI assistant guides but does not solve.** The assistant (marked *Guidance only*) knows the whole repository through the knowledge index, the challenge context and even the candidate's unsaved code. It can explain the affected module, the failing behaviour and syntax. It is **not allowed to give the fix or the corrected code.**

**After submission, the solution is judged in two steps:**

```mermaid
flowchart LR
    S[Submitted fix] --> C{Step 1: Correct?<br/>checked against the<br/>original repository}
    C -->|No| X[Incorrect:<br/>could not fix their own code]
    C -->|Yes| Q{Step 2: Approach vs<br/>original implementation}
    Q --> Q1[Better than the original]
    Q --> Q2[Same as the original]
    Q --> Q3[Different, equal quality]
    Q --> Q4[Correct, but weaker approach]
```

Correctness is checked **first and on its own**. It is a deterministic check in the sandbox, not an AI grading opinion. Only a correct fix moves on to the comparison of approaches, so an incorrect fix can never earn credit for looking like the original. The sandbox is then **deleted**, the interview clock **resumes**, and the panel goes back to its normal options.

### 6. The decision engine: what the panel can do next

In the Normal stage, the panel can keep the **verbal interview** going (clarify, dig into projects, open new areas), give a **system-design** question on the canvas, or give a **syntax question** on the typing pad. **Once the repository challenge is ready, a fourth option unlocks:** opening the code editor for the candidate's own project. After the candidate submits, the panel returns to its normal options.

```mermaid
flowchart TD
    A[Candidate answers] --> D{Panel decision}
    D --> V[Verbal interview<br/>clarify · project · new area]
    D --> SD[System design<br/>on the canvas]
    D --> TP[Syntax question<br/>on the typing pad]
    D -. only when the challenge is READY .-> RC[Open the code editor<br/>fix a bug in their own project]
    D --> E[Conclude]
    RC --> R[Submit → judge → resume interview]
    V --> P[Pick the best-suited panel member]
    SD --> P
    TP --> P
    R --> P
    P --> A
```

Every decision is validated by the server before it runs. The panel member must exist, the action must be allowed in the current stage, and the repository option is accepted **only** when the sandbox reports `READY`. If the challenge isn't ready yet, the panel keeps the project discussion going instead.

### 7. Evidence-based evaluation

At the end, Momentum builds a structured report from all the evidence collected: the transcript, canvas analyses, typed code and the repository challenge result.

- **Scores** from 0–100 for role match, skills, experience, qualifications, technical depth, communication, problem solving, answer quality and **project contribution**.
- **Code correctness** and **approach comparison** from the repository challenge. **A checked correctness result outweighs anything the candidate said.** If no challenge took place, the candidate's score is **not** lowered for it.
- **Strengths, concerns, hire reasons and reject reasons**, each tied to evidence.
- A final recommendation: **Strong Hire · Hire · Consider · Do Not Hire**.

Recruiters see the report in the dashboard, compare candidates on a ranked leaderboard and can export the report to PDF.

---

## Screenshots

> The interface has been refreshed since these were captured. New screenshots are coming soon. The flows shown here are unchanged.

### Version 2: The live interview

<table>
<tr>
<td width="50%"><img src="docs/screenshots/interview-room/01_preflight_device_lobby.png" alt="Pre-flight device lobby"/><br/><sub><b>Pre-flight lobby:</b> camera and microphone check before the panel joins.</sub></td>
<td width="50%"><img src="docs/screenshots/interview-room/02_interview_opening_stage.png" alt="Interview opening"/><br/><sub><b>Opening stage:</b> the panel introduces itself and the server clock starts.</sub></td>
</tr>
<tr>
<td><img src="docs/screenshots/interview-room/03_hr_manager_turn.png" alt="HR manager turn"/><br/><sub><b>HR Manager turn:</b> each persona has its own role, focus and voice.</sub></td>
<td><img src="docs/screenshots/interview-room/04_lead_tech_interviewer_turn.png" alt="Lead technical interviewer turn"/><br/><sub><b>Lead Technical Interviewer turn:</b> technical follow-ups shaped by earlier answers.</sub></td>
</tr>
<tr>
<td><img src="docs/screenshots/interview-room/05_product_manager_challenge.png" alt="Product manager challenge"/><br/><sub><b>Product Manager challenge:</b> product judgement from a third point of view.</sub></td>
<td><img src="docs/screenshots/interview-room/06_live_speech_transcription.png" alt="Live speech transcription"/><br/><sub><b>Live transcription:</b> realtime speech-to-text streamed over WebSockets.</sub></td>
</tr>
<tr>
<td><img src="docs/screenshots/interview-room/07_system_design_canvas_drawing.png" alt="System design canvas"/><br/><sub><b>System-design canvas:</b> the candidate draws and the panel analyses the diagram.</sub></td>
<td><img src="docs/screenshots/interview-room/08_extended_stage_deep_dive.png" alt="Extended stage"/><br/><sub><b>Extended stage:</b> deeper probing of areas that are still unclear.</sub></td>
</tr>
<tr>
<td><img src="docs/screenshots/interview-room/09_interview_conclusion.png" alt="Interview conclusion"/><br/><sub><b>Conclusion:</b> the panel closes the interview.</sub></td>
<td><img src="docs/screenshots/interview-room/10_post_interview_summary.png" alt="Post-interview summary"/><br/><sub><b>Post-interview summary:</b> the report is generated from the session evidence.</sub></td>
</tr>
</table>

### Version 3: New capabilities

<table>
<tr>
<td width="50%"><img src="docs/screenshots/version-3/01_github_repository_selection.png" alt="GitHub repository selection"/><br/><sub><b>Project selection:</b> connect GitHub, pick the project from the resume and approve a temporary, isolated analysis.</sub></td>
<td width="50%"><img src="docs/screenshots/version-3/02_python_typing_pad.png" alt="Python typing pad"/><br/><sub><b>Typing pad:</b> appears automatically when the panel asks a syntax question.</sub></td>
</tr>
<tr>
<td><img src="docs/screenshots/version-3/03_typing_pad_interview.png" alt="Typing pad during interview"/><br/><sub><b>Code inside the conversation:</b> functions and SQL queries are answered as part of a normal turn.</sub></td>
<td><img src="docs/screenshots/version-3/04_repository_challenge_assistant.png" alt="Repository challenge with AI assistant"/><br/><sub><b>Repository challenge:</b> the candidate's own project in a sandboxed editor with a five-minute timer, <code>problem.md</code>, a <i>locked</i> <code>test.py</code> and a guidance-only AI assistant.</sub></td>
</tr>
<tr>
<td colspan="2"><img src="docs/screenshots/version-3/05_repository_challenge_test_results.png" alt="Repository challenge test results"/><br/><sub><b>Run and verify:</b> the hidden, locked test runs in the sandbox against the candidate's fix. The status panel shows environment setup and that the test was checked against the original code.</sub></td>
</tr>
</table>

<details>
<summary><b>Recruitment portal screenshots</b> (landing, candidate portal, recruiter dashboard)</summary>

<br/>

| | |
|---|---|
| ![Landing hero](docs/screenshots/landing-and-auth/01_landing_hero.png) | ![Landing features](docs/screenshots/landing-and-auth/02_landing_features.png) |
| ![Sign in](docs/screenshots/landing-and-auth/03_auth_signin.png) | ![Candidate jobs list](docs/screenshots/candidate-portal/01_candidate_jobs_list.png) |
| ![Job detail](docs/screenshots/candidate-portal/02_job_detail_apply.png) | ![Candidate applications](docs/screenshots/candidate-portal/03_candidate_applications.png) |
| ![Candidate resume profile](docs/screenshots/candidate-portal/04_candidate_profile_resume.png) | ![Recruiter jobs dashboard](docs/screenshots/recruiter-dashboard/01_recruiter_jobs_dashboard.png) |
| ![Post new job](docs/screenshots/recruiter-dashboard/02_post_new_job.png) | ![Applicants list](docs/screenshots/recruiter-dashboard/03_candidate_applicants_list.png) |
| ![Ranked leaderboard](docs/screenshots/recruiter-dashboard/04_recruiter_leaderboard_ranked.png) | ![AI evaluation scorecard](docs/screenshots/recruiter-dashboard/05_detailed_ai_evaluation_scorecard.png) |

</details>

---

## Architecture

```mermaid
flowchart LR
    subgraph Clients
        Candidate([Candidate])
        Recruiter([Recruiter])
    end

    subgraph Frontends
        Portal[Recruitment portal<br/>Next.js · React · TS]
        Room[Interview room<br/>React · Vite]
        Editor[Embedded code editor<br/>+ AI assistant]
    end

    subgraph Backend [FastAPI backend]
        API[REST + WebSocket API]
        Controller[Interview controller<br/>state machine · server clock]
        Panel[Agentic panel<br/>decision engine]
        Tools[Canvas analysis ·<br/>typing pad]
        Pipeline[Repository pipeline<br/>LangGraph, background]
        Judge[Two-step evaluator]
        Report[Evidence-based report]
    end

    subgraph Services
        Meta[Meta Muse Spark]
        Eleven[ElevenLabs STT/TTS]
        GH[GitHub OAuth + REST]
        Day[Daytona sandbox]
        Mongo[(MongoDB)]
        SQL[(SQLite)]
    end

    Candidate --> Portal
    Recruiter --> Portal
    Candidate --> Room
    Portal --> API
    Room <-->|HTTP · WebSocket| API
    API --> Controller --> Panel --> Meta
    Controller --> Tools
    Room <-->|voice| Eleven
    Controller -->|answer triggers| Pipeline
    Pipeline --> GH
    Pipeline --> Mongo
    Pipeline --> Meta
    Pipeline --> Day
    Editor <--> Day
    Editor -->|guidance| Meta
    Day --> Judge --> Report
    Controller --> Report
    Controller --> Mongo
    Pipeline --> SQL
```

The **controller is the single source of truth** for interview state. The browser shows that state and the AI model proposes actions, but only the controller changes state. The repository pipeline runs **next to** the conversation, never in its way. All candidate code runs in a **temporary, isolated Daytona sandbox** that is deleted after submission or expiry.

For the deeper picture, read [System Architecture](docs/architecture.md).

---

## Engineering highlights

| | |
|---|---|
| **Server-authoritative state machine** | Twelve explicit lifecycle states, from `PREPARING` to `COMPLETED`. The browser never decides what stage the interview is in, and the model never decides when it ends. |
| **Zero-wait background pipeline** | Repository fetch, indexing, bug injection, dependency setup and test validation all run while the candidate keeps talking. The coding round shows up only when it's ready. |
| **AI proposals checked by deterministic rules** | The model *proposes* a bug, and code *checks* it: the snippet must be unique, the change must stay inside the target function, the file must parse before and after, and the test must pass on the original and fail on the bug. A bad proposal never reaches a candidate. |
| **Two execution paths** | Runnable code gets a minimal, purpose-built environment and a Run button. Heavy code gets a reference-based challenge. Neither path tries to rebuild someone's whole production stack. |
| **Locked tests and guardrails** | Hidden tests are blocked at the file API, not just hidden in the UI. The assistant has full repository context but is not allowed to reveal the fix. |
| **Correctness outweighs talk** | A checked fix result counts for more than any spoken answer in the final score, and a missing challenge never lowers a candidate's score. |
| **Pausable, persistent clock** | The interview clock starts with the first spoken question, pauses for the coding round, and is saved with the session so it survives restarts. |
| **Isolation and data care** | Snapshots are pinned to a commit, credential-like files are skipped, secrets are scrubbed from indexed chunks, sandboxes are torn down after submission (with an expiry sweeper as backup), and only hashes of candidate source are kept locally. |
| **Realtime UX** | WebSocket event bus with heartbeat and auto-reconnect, streaming speech-to-text, a distinct voice per panel member, and video-call style speaker tiles. |

---

## Tech stack

| Layer | Technologies |
|---|---|
| **Recruitment portal** | Next.js, React, TypeScript, Tailwind CSS, Radix UI, Framer Motion, Recharts, Firebase Authentication, Mongoose |
| **Interview room** | React, Vite, custom drawing canvas, WebSocket client, embedded code editor workspace |
| **Backend** | Python, FastAPI, Uvicorn, Pydantic, Motor/PyMongo, httpx, WebSockets |
| **Agentic pipeline** | LangGraph state graphs, OpenAI-compatible SDK client, local feature-hash vector index |
| **AI models** | Meta Muse Spark through the Meta Model API: panel decisions, canvas and resume analysis, challenge generation, the assistant and reports |
| **Voice** | ElevenLabs realtime speech-to-text (WebSocket relay) and text-to-speech |
| **Code execution** | Daytona isolated remote sandboxes |
| **Integrations** | GitHub OAuth and REST API |
| **Persistence** | MongoDB (product, interview and repository knowledge), SQLite in WAL mode (assessment lifecycle) |
| **Reports** | Structured JSON reports, PDF export |

---

## Code showcase

The [`showcase/`](showcase/) folder holds **real files copied from the Momentum codebase**, chosen so reviewers can see how the project is built without the core implementation:

- [`interview_state.py`](showcase/backend/interview_state.py): the interview lifecycle state machine
- [`interview_timer.py`](showcase/backend/interview_timer.py): the server-side, pausable stage clock
- [`api_schemas.py`](showcase/backend/api_schemas.py): Pydantic request, response and report contracts
- [`elevenlabs_tts.py`](showcase/backend/elevenlabs_tts.py): the provider adapter with a voice per persona
- [`interviewWebSocket.js`](showcase/frontend/interviewWebSocket.js): realtime client with heartbeat and auto-reconnect
- [`PanelMembers.jsx`](showcase/frontend/PanelMembers.jsx) and [`persona.js`](showcase/frontend/persona.js): video-call style panel tiles with stable persona colours
- [`repositorySelection.js`](showcase/frontend/repositorySelection.js): GitHub URL parsing and pre-selecting the project linked in the resume

Sample data is in [`examples/`](examples/).

---

## Documentation

| Document | What's inside |
|---|---|
| [System Architecture](docs/architecture.md) | Components, data flow, the repository pipeline, execution paths, evaluation |
| [Interview Flow](docs/interview-flow.md) | Lifecycle, stages, what happens inside a turn, every interview tool |
| [Agentic Workflow](docs/agent-workflow.md) | How the panel decides the next action and the next speaker |
| [Engineering Principles](docs/system-design.md) | The design decisions behind the platform |
| [Release History](docs/release-history.md) | Version 1 → Version 2 → Version 3 |
| [API Showcase](api/README.md) | Public endpoint map and interaction sequence |
| [Demo Video](demo/demo-video.md) | The 13-minute full explanation |
| [Security Policy](SECURITY.md) | Security design and responsible disclosure |

---

## Source code availability

This repository is the **public showcase** for Momentum: product behaviour, architecture, diagrams, screenshots, the demo video and selected supporting code. **The main project and core code are in a private repository.** That covers interview orchestration, prompts, the panel decision engine, the repository-analysis pipeline, challenge generation and the evaluation logic.

If you're a recruiter or hiring manager and want to go deeper, I'm happy to walk you through the implementation on a call. See below.

---

## Contact

**Dhruv Kajare**: software and AI engineer, building Momentum.

If you're a recruiter or hiring manager and Momentum interests you, I'd love to hear from you.

- 📧 **Email:** [kajaredhruv3@gmail.com](mailto:kajaredhruv3@gmail.com)
- 💼 **LinkedIn:** [Dhruv Kajare](https://www.linkedin.com/in/dhruv-kajare-b060b0260/)
- 🐙 **GitHub:** [@kajaredhruv433](https://github.com/kajaredhruv433)

<div align="center">
<sub>© Dhruv Kajare. See <a href="LICENSE">LICENSE</a>.</sub>
</div>
