# Momentum Release History

Momentum has shipped in three major versions. Each one builds on the previous version and replaces none of it.

| Version | Theme | Highlights |
|---|---|---|
| **Version 1: Foundation** | The recruitment product and an AI-led interview | Candidate and recruiter portals, job posting and applications, resume parsing and AI screening, a role-aware multi-role AI panel, transcripts, post-interview evaluation |
| **Version 2: Adaptive voice interview** | A live, spoken, multimodal and bounded interview | Realtime ElevenLabs voice with a distinct voice per persona, coordinated panel turns, interruption handling, live transcription, a **system-design canvas** with diagram analysis, the server-controlled **Normal → Extended → Final** lifecycle, recruiter leaderboard and scorecards |
| **Version 3: Project-grounded assessment** *(current)* | Checked evidence from the candidate's own code | GitHub OAuth and project selection, an in-interview **typing pad**, a background **LangGraph repository pipeline**, a claim-targeted **bug-fix challenge in an isolated Daytona sandbox**, conditional dependency setup, a **locked and self-checked focused test**, a **guidance-only AI assistant**, **two-step judging** (correct first, then approach), and stronger evidence-weighted decisions |

---

## Version 1: Foundation

Momentum started as a full recruitment platform. Recruiters post roles and review applicants. Candidates apply, keep a resume profile and launch interviews. A multi-role AI panel uses the role requirements and the parsed resume to run the interview, and a structured assessment is produced afterwards.

## Version 2: Adaptive voice interview

Version 2 turned the interview into a live experience:

- **Voice first.** Realtime speech-to-text over a WebSocket relay, and text-to-speech with a voice chosen for each persona's role.
- **Coordinated panel.** Personas take turns through one shared controller. The decision engine picks follow-ups, new competency areas and the best-suited interviewer.
- **System-design canvas.** Candidates draw architecture, and the drawing is analysed for components, relationships and design quality.
- **Bounded lifecycle.** Normal, Extended and Final stages run on a server-owned clock, so an adaptive interview can't drift for hours.
- **Recruiter insight.** Ranked leaderboard and detailed AI scorecards.

## Version 3: Project-grounded assessment

Version 3 keeps everything from Version 2 and adds ways to **check** what candidates say:

- **Typing pad.** When the panel asks a syntax question (a small function or a SQL query), a code pad appears in the interview.
- **GitHub project challenge.** The candidate selects a project. The panel asks about their role, contribution and tech stack, while a background pipeline pins a snapshot, indexes it hierarchically, maps the claims to code and puts one bounded bug into the part the candidate says they built.
- **Two execution paths.** Runnable code gets minimal dependencies and a self-checked, locked `test.py` with a Run button. Heavy code, such as training code without weights, gets a reference-based challenge with no installs.
- **Fourth panel option.** When the challenge is ready, the panel can open the code editor at any point. The interview clock pauses for the five-minute round and resumes afterwards.
- **Guidance-only assistant.** It knows the repository and helps the candidate understand the code and syntax, but is not allowed to give the fix.
- **Two-step judging.** Correctness is checked first against the original repository. Only a correct fix is compared with the original approach: better, the same, different but equal, or weaker.
- **Better decisions.** Checked code correctness now outweighs spoken claims in the final recommendation, and a candidate who never reached the challenge is not penalised for it.

---

Related: [README](../README.md) · [System Architecture](architecture.md)
