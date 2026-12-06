# SciLab 12 — Open Agentic Web Virtual Physics & Chemistry Laboratory

**Live Production URL:** https://scilab-12-368646961693.asia-southeast1.run.app  
**Creator:** Patel Jigar (Solo Innovator & Architect)  
**License:** Apache-2.0 / MIT

**SciLab 12** turns 29 interactive Class 12 Physics & Chemistry virtual labs into a complete **Open Agentic Web + Remote MCP platform**. Autonomous AI agents, IDE clients (Claude Desktop / Cursor / Gemini CLI), browser WebMCP runtimes, teachers, and students collaborate on the exact same live interactive experiments in **English, Hindi, and Gujarati**.

---

## Key Open Agentic Web & Engineering Capabilities

| Capability | Endpoint / Interface | Highlights |
| --- | --- | --- |
| **Remote Streamable HTTP MCP Server** | `POST /mcp` (`GET /mcp`) | JSON-RPC 2.0 (`initialize`, `ping`, `tools/list`, `tools/call`) compatible with Claude Desktop, Cursor & Gemini CLI |
| **Real-Time SSE Multi-Agent Swarm** | `POST /api/agent/orchestrate-stream` | 4-agent pipeline (`Coordinator → Domain Specialist → Deterministic Verifier → Journal Scribe`) streaming `step_start`, `step_done`, `complete` |
| **Deep Browser WebMCP Control** | `navigator.modelContext` (**10 tools**) | Physically auto-wires all 7 Ohm's Law cables, sweeps rheostat, plots 3 V–I readings, pipettes titration flask & drips burette to pink endpoint |
| **Discovery & A2A Peer Network** | `/agent-manifest.json`, `/.well-known/agent.json`, `/agents/scilab12.network.json`, `/llms.txt` | CORS-enabled manifests with `allowed_peers` and SSRF-hardened `POST /api/agent/a2a-ping` |
| **Live Classroom Sync & Teacher Dashboard** | `/api/classroom/*` + SSE `/api/classroom/:code/stream` | Cross-device invite links (`/?room=PHY12A`), SHA-256 hashed teacher tokens, instant student submissions over SSE |
| **Zero-Dependency ESM SDK** | `/sdk/scilab12-agent.mjs` | Ready-to-import `SciLab12AgentClient` for Node 18+ and browsers |
| **Automated Integration Test Suite** | `npm test` (`tests/agentic.test.mjs`) | Uses Node built-in `node:test` verifying MCP, SSRF protection, deterministic math, SSE stream, and Classroom Sync |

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

### Exposed MCP & WebMCP Tools (10 Tools)
1. `list_practicals` — Query all 29 Class 12 experiments in `en`, `hi`, or `gu`.
2. `get_practical_protocol` — Full apparatus, reagent, theory, formula, precautions & viva data.
3. `calculate_lab_reading` — Deterministic SI-unit verification across 9 mathematical lab engines.
4. `check_color_reaction` — Chemistry reagent indicator/precipitate color rules & balanced equations.
5. `run_agent_workflow` — End-to-end 4-agent STEM swarm orchestrator + queued UI actions.
6. `open_practical_simulator` — Launch Physics/Chemistry/Modern Physics simulators live.
7. `open_practical_guide` — Jump directly to guide, observation table, viva, or quiz workspace.
8. `switch_app_language` — Toggle UI dynamically across English, Hindi, and Gujarati.
9. `control_physics_circuit` — Auto-wire Ohm's Law terminals, set voltage/rheostat, and sweep V–I graph points.
10. `control_titration_bench` — Pipette sample, add indicator, drip burette to pale pink endpoint, and record trial.
*(Plus `submit_classroom_result`, `open_student_journal`, and `record_verified_note`.)*

---

## Local Development & Verification

### Prerequisites
- Node.js 20+
- Optional `GEMINI_API_KEY` in `.env` (server falls back gracefully to deterministic routing when absent)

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
