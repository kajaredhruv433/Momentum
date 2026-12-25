# Code Showcase

These files are copied from the Momentum codebase so you can see how the project is written: naming, typing, comments and boundaries. They are supporting modules, picked because each one shows an engineering decision on its own.

The main project and core code are in a private repository. That includes interview orchestration, stage prompts, panel generation, the repository-analysis pipeline, bug-injection and test generation, the assessment assistant, and evaluation. The files here are not enough to run Momentum, and they are not meant to be.

They are shared for reading only, under the repository [LICENSE](../LICENSE).

## Backend (Python · FastAPI)

| File | What it shows |
|---|---|
| [`backend/interview_state.py`](backend/interview_state.py) | The full interview lifecycle as an explicit state machine, from `PREPARING` to `COMPLETED`. The controller owns state and the browser never decides where the interview is. |
| [`backend/interview_timer.py`](backend/interview_timer.py) | The server-side clock that drives **Normal → Extended → Final**. It starts when the first question is spoken, can be paused (the coding round pauses the interview clock), and serialises to MongoDB so a session survives a restart. |
| [`backend/api_schemas.py`](backend/api_schemas.py) | Pydantic contracts for creating an interview, submitting voice or typed answers, canvas submissions, diagram analysis and the bounded final report, with every score validated to `0–100`. |
| [`backend/elevenlabs_tts.py`](backend/elevenlabs_tts.py) | The provider adapter pattern. Speech synthesis is isolated behind one small class, each panel member speaks with their own assigned voice, and no interview logic lives in the adapter. |

## Frontend (React)

| File | What it shows |
|---|---|
| [`frontend/interviewWebSocket.js`](frontend/interviewWebSocket.js) | The realtime event client for the interview room: typed event listeners, a wildcard channel, a heartbeat ping, and automatic reconnects that stop only on an intentional disconnect. |
| [`frontend/PanelMembers.jsx`](frontend/PanelMembers.jsx) | Video-call style tiles for the AI panel. The active interviewer lights up and shows **Asking** or **Speaking**. |
| [`frontend/persona.js`](frontend/persona.js) | Picks a stable accent colour for each interviewer from a hash of their name, so a persona looks the same in the spotlight, the gallery and the transcript. |
| [`frontend/InterviewTimer.jsx`](frontend/InterviewTimer.jsx) | The stage pill and elapsed clock. It only shows what the server reports and never computes stage changes itself. |
| [`frontend/repositorySelection.js`](frontend/repositorySelection.js) | Parses GitHub URLs and SSH remotes safely, and pre-selects the project the candidate linked in their resume. |

## Reading these alongside the docs

- [System Architecture](../docs/architecture.md): where these modules sit in the whole system.
- [Interview Flow](../docs/interview-flow.md): the lifecycle that `interview_state.py` and `interview_timer.py` enforce.
- [API Showcase](../api/README.md): the endpoints these schemas travel through.
