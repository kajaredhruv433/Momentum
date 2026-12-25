# Security Policy

Momentum handles candidate resumes, interview audio and, in Version 3, read access to candidate GitHub repositories. Security and data isolation are built into the design.

---

## Security design

### Credentials stay on the server
- Every provider credential (Meta Model API, ElevenLabs, GitHub OAuth, Daytona) stays in backend environment files and is never committed.
- The browser talks only to Momentum's own REST and WebSocket endpoints. Provider tokens are never sent to client-side code.

### Server-owned interview state
- The interview clock, stage transitions and conclusion are controlled only by the backend state machine.
- Events from the browser, such as "speech started", are checked on the server before they affect the session.
- Model outputs are treated as **proposals**. Each one is validated against stage rules before it runs.

### Repository access (Version 3)
- **Read-only.** Repositories are read through GitHub GET calls. Candidate changes are never pushed upstream.
- **OAuth integrity.** OAuth state is checked against both server-side state and an HTTP-only cookie. Sessions expire, and repository selection is re-checked against the repositories the session can access.
- **Pinned snapshots.** Each assessment uses one commit SHA.
- **Sensitive content filtering.** Credential-like files are skipped during ingestion, and common secret patterns are scrubbed from indexed source.
- **Encrypted tokens.** Where evaluator access tokens are stored, they are encrypted with a key derived from a server secret.

### Isolated code execution
- All candidate code runs in a **temporary Daytona sandbox**, separate from the host and from other interviews.
- Hidden focused tests are **blocked at the file API**: they can be executed but not read or edited through the editor.
- Sandboxes are deleted after submission. An expiry sweeper removes abandoned ones, and the provider TTL is a final backstop.
- Candidate source is kept locally only as SHA-256 hashes, not full copies.

### Audio and candidate privacy
- Candidate audio is streamed through a WebSocket relay to speech-to-text and is not stored as audio files.
- The candidate's camera tile is a local preview only. No video or audio is recorded from it.
- Transcripts and reports belong to their interview session. Full reports are served through recruiter routes, not candidate routes.

---

## Source code

This repository is the public showcase: architecture, product behaviour, diagrams, screenshots and selected supporting code. **The main project and core code are in a private repository.**

---

## Reporting a security issue

If you find a vulnerability or privacy concern in this project or its design, please report it privately:

- **Email:** [kajaredhruv3@gmail.com](mailto:kajaredhruv3@gmail.com)
- **GitHub:** [@kajaredhruv433](https://github.com/kajaredhruv433)

Please include a description of the issue, steps to reproduce it and the likely impact. Reports are acknowledged within 48 hours.

Please don't open public GitHub issues for security vulnerabilities.
