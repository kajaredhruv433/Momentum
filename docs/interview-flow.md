# Momentum Interview Flow

A Momentum interview pairs an **adaptive panel** with a **fixed lifecycle**. The panel decides what to ask. The server decides when the interview moves on and when it ends.

---

## 1. Before the interview

1. **Apply and launch.** The candidate applies for a role in the portal and launches the interview. Role requirements and the parsed resume become the interview context.
2. **Panel assembly.** Momentum creates a panel of **one to five personas** for that role, such as an HR Manager, a Lead Technical Interviewer and a Product Manager. Each has a role, seniority, evaluation focus and a voice that suits the role.
3. **Readiness check.** The candidate checks their camera and microphone. The camera preview stays on the device and is never recorded.
4. **Project selection (Version 3).** The candidate connects GitHub, picks the project they want to discuss (pre-selected if their resume links it), and approves a temporary, isolated analysis. The original repository is never modified.

---

## 2. The three-stage lifecycle

```mermaid
stateDiagram-v2
    direction LR
    [*] --> Normal: first question spoken (clock starts)
    Normal --> Extended: base time reached
    Normal --> Concluding: enough evidence
    Extended --> Final: extended threshold reached
    Extended --> Concluding: enough evidence
    Final --> Concluding: final answer received
    Concluding --> Reporting: closing speech finished
    Reporting --> [*]
```

| Stage | Default timing | Focus |
|---|---|---|
| **Normal** | 0–30 min | Broad, adaptive coverage, using every interview tool |
| **Extended** | 30–45 min | Deeper probing of areas that are still unclear |
| **Final** | 45 min + | One last evaluation question, then close |

**Why fixed stages?** An adaptive AI interviewer always has one more follow-up to ask. Without a fixed lifecycle, a 30-minute interview can stretch for hours. Momentum's stages give a **predictable time budget** that still varies by candidate. A strong candidate can finish in Normal, while an unclear one gets the extended and final rounds. The clock is server-owned, starts at the first spoken question, and **pauses during the repository coding round**.

---

## 3. Inside one turn

1. **Ask.** The selected persona asks the question in their own voice, and their tile lights up.
2. **Answer.** The candidate speaks (streamed to speech-to-text and shown live in the transcript), types, draws on the canvas or writes code in the typing pad.
3. **Record.** The backend saves the question and answer, updates the covered competencies, and broadcasts progress events to the room.
4. **Decide.** The stage decision engine reads the full context and proposes the next action and the panel member who should ask it.
5. **Validate.** The controller checks the proposal against the stage rules before running it.
6. **Show the next tool.** The room shows the canvas, typing pad or code editor when the next question needs it.

---

## 4. Interview tools

### Verbal interview

Clarifying vague or unsupported answers, digging into projects without making up details, and opening competency areas that haven't been covered yet. This is the main mode of every stage.

### System-design canvas *(Version 2)*

When a question needs architecture, the canvas opens inside the room. The candidate draws and explains, and the submitted drawing is analysed for **components, relationships, data flows, design quality and suggestions**. That analysis becomes part of the evidence. The canvas is a tool the panel chooses inside a stage, not a stage of its own.

### Typing pad *(Version 3)*

When the panel wants to check **syntax knowledge**, it asks for one small self-contained function or a single SQL query, and the typing pad appears automatically. It supports multi-line input and tab indentation. The answer is sent through the normal answer path with its formatting kept, so the panel reads real code.

### Repository code editor *(Version 3)*

Once the background pipeline has a challenge ready, the panel can open a **coding round in the candidate's own project**:

1. The interview clock pauses and the editor opens with a **five-minute** window.
2. The candidate reads **`problem.md`** (what's broken, never the fix) and **`PROJECT_MAP.md`**, then investigates the module they said they built.
3. They can ask the **guidance-only AI assistant**, which knows the whole repository and can explain the code, the failure and syntax, but won't give the solution.
4. On the runnable path, they press **Run** to execute a **locked** `test.py` they can't open or edit.
5. They press **Submit**, or the editor submits automatically when time runs out.
6. The fix is judged in **two steps**: correctness first, then a comparison with the original implementation, *only if correct*.
7. The sandbox is deleted, the interview clock resumes, and the panel carries on.

**Why it's hard to bluff.** The panel first hears the candidate describe their role and contribution, and the bug is placed in exactly the part they claim. Overstating means facing code you can't fix. Understating shows up as a small contribution.

---

## 5. What each stage allows

| | Clarify | Project | New area | Canvas | Typing pad | Repo challenge | Conclude |
|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| **Normal** | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ *when ready* | ✅ |
| **Extended** | ✅ | ✅ | ✅ | | ✅ | | ✅ |
| **Final** | final question | | | | ✅ | | ✅ |

---

## 6. Closing and evaluation

After the final answer, the panel gives a closing statement. When that speech finishes, the report is generated from all the session evidence:

- Scores for role, skills, experience, qualifications, technical depth, communication, problem solving, answer quality and project contribution.
- Repository challenge **correctness** and **approach comparison**, with checked correctness outweighing spoken claims.
- Canvas diagram insights.
- Strengths, concerns, hire reasons and reject reasons.
- A final recommendation: **Strong Hire · Hire · Consider · Do Not Hire**.

Recruiters review it in the dashboard, compare candidates on the leaderboard and can export a PDF.

---

## Screenshots

![Version 2 interviewer panel](screenshots/interview-room/04_lead_tech_interviewer_turn.png)
*Version 2: a role-specific interviewer asks a follow-up, with the panel and live transcript visible.*

![Version 2 system-design canvas](screenshots/interview-room/07_system_design_canvas_drawing.png)
*Version 2: the system-design canvas.*

![Version 3 typing pad](screenshots/version-3/02_python_typing_pad.png)
*Version 3: the typing pad appears for a syntax question.*

![Version 3 repository challenge](screenshots/version-3/04_repository_challenge_assistant.png)
*Version 3: the repository challenge with `problem.md`, a locked `test.py` and the guidance-only assistant.*

---

Related: [System Architecture](architecture.md) · [Agentic Workflow](agent-workflow.md)
