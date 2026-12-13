# SciLab 12 — Open Agentic Web Virtual Physics & Chemistry Laboratory

**Live Production URL:** https://scilab-12-368646961693.asia-southeast1.run.app  
**Creator:** Patel Haresh (Solo Innovator & Architect, Gujarat, India)  
**License:** Apache-2.0 / MIT

**SciLab 12** turns **29 interactive Class 12 Physics & Chemistry virtual labs** into a complete **Open Agentic Web + Remote MCP v2.0 platform**. Autonomous AI agents, IDE clients (Claude Desktop / Cursor / Gemini CLI), browser WebMCP runtimes, teachers, and students collaborate on the exact same live interactive experiments in **English, Hindi, and Gujarati**.

---

## Key Open Agentic Web & Engineering Capabilities

| Capability | Endpoint / Interface | Highlights |
| --- | --- | --- |
| **Remote Streamable HTTP MCP v2.0 Server** | `POST /mcp` (`GET/DELETE /mcp`) | Full JSON-RPC 2.0 (`initialize`, `ping`, `tools/list`, `tools/call`, `resources/list`, `resources/read`, `resources/templates/list`, `prompts/list`, `prompts/get`) with `Mcp-Session-Id` lifecycle & **15 MCP Tools** |
| **OpenAPI 3.1.0 Machine Spec** | `GET /openapi.json` (`/.well-known/openapi.json`) | Complete OpenAPI 3.1.0 schema covering MCP, Swarm Orchestrator, Scoped Progress API, Adaptive Recommender, Multimodal Lab Grader, Live Viva Evaluator, Classroom Sync & A2A endpoints |
| **1-Click 30-Second Judge Auto-Pilot** | Agentic Hub UI (`30-Sec Judge Auto-Pilot`) | Automated 6-stage live verification running OpenAPI + MCP Session Init → Resources & Prompts → 4-Agent SSE Swarm → Deterministic Lab Grader → Live Viva + WebMCP Journal → Safe Scoped Progress & Autonomous Adaptive AI Decision |
| **Scoped Zero-PII Progress API** | `GET /api/agent/progress` + `POST /api/agent/progress/sync` | Exposes anonymized experiment telemetry & weak topics via scoped Bearer tokens with strict zero-PII enforcement + MCP resource `scilab://learner/progress-summary` |
| **Autonomous Adaptive Learning Engine** | `POST /api/agent/recommend-next` + `recommend_next_experiment` | Independently detects where students make experimental/Viva errors and recommends + queues the exact next remedial or mastery experiment via WebMCP |
| **Deep Browser WebMCP Control** | `navigator.modelContext` (**14 tools**) | Auto-wires all 7 Ohm's Law cables & plots V–I sweeps, balances Meter Bridge Wheatstone null points, sweeps Optics Bench to prism minimum deviation `Dm`, drips Titration burette to pale pink endpoint, and executes adaptive diagnostics |
| **Multimodal Vision + Deterministic Lab Grader** | `POST /api/agent/grade-lab-photo` | Extracts readings from uploaded lab notebook/apparatus photos via Gemini Vision and grades accuracy %, % error & A+/A/B/C rubric in SI units |
| **Live Board Viva Exam + SHA-256 Certificate** | `POST /api/viva/evaluate` + Viva Exam Tab | Voice/text oral Viva simulator with AI/deterministic 0–10 rubric grading and printable/downloadable SHA-256 verified completion certificates |
| **Real-Time SSE Multi-Agent Swarm** | `POST /api/agent/orchestrate-stream` | Multi-agent pipeline (`Coordinator → Domain Specialist → Deterministic Verifier → Journal Scribe → Adaptive Agent`) streaming `step_start`, `step_done`, `complete` |
| **Discovery & A2A Peer Network** | `/agent-manifest.json`, `/.well-known/agent.json`, `/.well-known/mcp.json`, `/agents/scilab12.network.json`, `/llms.txt` | CORS-enabled manifests with `allowed_peers` and SSRF-hardened `POST /api/agent/a2a-ping` |
| **29 Labs × Deep Viva & Custom Quiz Engine** | `vivaQuestionsBank` + `POST /api/quiz/generate` | **16–18 board-level Viva Q&As per practical** (all 29 labs × 3 languages) plus **custom 1–35 question practice quizzes** (Single Practical or Mix-All-29) |
| **Live Classroom Sync & Cloud Firestore** | `/api/classroom/*` + SSE `/api/classroom/:code/stream` | Cross-device invite links (`/?room=PHY12A`), SHA-256 hashed teacher tokens, plus optional Google Sign-In & Cloud Firestore persistence |
| **Zero-Dependency ESM SDK & `node:test` Suite** | `/sdk/scilab12-agent.mjs` (`npm test`) | Ready-to-import `SciLab12AgentClient` + **12 automated integration tests** covering MCP v2.0, OpenAPI 3.1, Scoped Progress, Adaptive Learning, Viva Evaluator, SSRF, SSE Swarm, Grader & Classroom Sync |

---

## Connect Claude Desktop / Cursor / Gemini CLI via Remote MCP (`/mcp`)

Add SciLab 12 directly to your MCP client configuration (`mcp.json` or `claude_desktop_config.json`):

```json
{
  "mcpServers": {
    "scilab12": {
      "type": "http",
      "url": "https://scilab-12-368646961693.asia-southeast1.run.app/mcp"
    }
  }
}
```

### Exposed MCP Tools (15 Server Tools) & Browser WebMCP Tools (14 Live UI Tools)
1. `list_practicals` — Query all 29 Class 12 experiments in `en`, `hi`, or `gu`.
2. `get_practical_protocol` — Full apparatus, reagent, theory, formula, precautions & 16–18 Viva Q&As.
3. `calculate_lab_reading` — Deterministic SI-unit verification across 9 mathematical lab engines.
4. `check_color_reaction` — Chemistry reagent indicator/precipitate color rules & balanced equations.
5. `run_agent_workflow` — End-to-end 4-agent STEM swarm orchestrator + queued UI actions.
6. `grade_lab_observations` — Deterministic SI-unit accuracy, percent error & A+/A/B/C rubric grader.
7. `get_student_progress_summary` — Safely read anonymized learner progress & error metrics via scoped token (`Zero PII`).
8. `recommend_next_experiment` — Autonomous Adaptive Learning agent diagnosing lab/Viva errors and queueing the next practical.
9. `open_practical_simulator` — Launch Physics/Chemistry/Modern Physics simulators live.
10. `open_practical_guide` — Jump directly to guide, observation table, viva, or quiz workspace.
11. `switch_app_language` — Toggle UI dynamically across English, Hindi, and Gujarati.
12. `control_physics_circuit` — Auto-wire Ohm's Law terminals, set voltage/rheostat, and sweep V–I graph points.
13. `control_meter_bridge` — Balance Wheatstone Meter Bridge jockey to null point and verify unknown resistance `X`.
14. `control_optics_bench` — Sweep angle of incidence `i` to minimum deviation `Dm` and compute prism refractive index `n`.
15. `control_titration_bench` — Pipette sample, add indicator, drip burette to pale pink endpoint, and record trial.
*(Browser WebMCP also exposes `submit_classroom_result`, `open_student_journal`, and `record_verified_note`.)*

---

## Local Development & Verification

### Prerequisites
- Node.js 20+
- Optional `GEMINI_API_KEY` in `.env` (server falls back gracefully to deterministic routing & scoring when absent)

### Run Dev Server
```bash
npm install
npm run dev
```
The Express + Vite server runs on `http://localhost:3000`.

### Run Automated Verification Suite
```bash
npm run lint
npm run build
npm test
```
