# SciLab 12 — Open Agentic Web Virtual Physics & Chemistry Laboratory

**Live Demo:** https://scilab-12-368646961693.asia-southeast1.run.app  
**Creator:** Patel Jigar  
**License:** MIT  

**SciLab 12** is an Open Agentic Web Class 12 Virtual Physics & Chemistry Laboratory featuring **29 interactive simulations**, an **Open Agentic Web MVP discovery & tool-execution layer**, **WebMCP browser tool registration**, a **2-way Voice & Vision AI Lab Tutor**, **Student Lab Journal** with print/HTML exports, and full **trilingual parity (English, Hindi, Gujarati)**.

---

## Open Agentic Web Architecture

SciLab 12 implements open discovery, multi-agent coordination metadata, CORS-enabled tool execution, and browser-native WebMCP hooks:

| Endpoint | Purpose |
| --- | --- |
| `GET /agent-manifest.json` | Root Open Agentic Web capability manifest (also mirrored at `/.well-known/agent-manifest.json`) |
| `GET /agents/scilab12.network.json` | Multi-agent network card (`SciLab_Front_Coordinator`, Physics, Chemistry, Journal, and Assessment agents) |
| `GET /.well-known/agent.json` | Standard A2A-compatible agent card |
| `GET /llms.txt` | Concise plain-text capability summary for LLM crawlers |
| `GET /api/agent/tools` | Machine-readable JSON schemas for server-side scientific & curriculum tools |
| `POST /api/agent/execute` | CORS-enabled tool execution API for external agents |
| `navigator.modelContext` (WebMCP) | Client-side browser tool bridge registering 6 live UI & simulation control tools |

---

## Core Features

- **29 Interactive Experiments:** Full Class 12 Physics & Chemistry suite (Ohm's Law, Metre Bridge, Potentiometer, Galvanometer, PN Junction Diode, Zener Diode, Concave/Convex Mirrors & Lenses, Prism, Travelling Microscope, Acid-Base & Redox Titrations, Chemical Kinetics, Thermochemistry, Lyophilic/Lyophobic Sols, Functional Group Analysis, Salt Analysis, Chromatography, and Preparation of Organic/Inorganic Compounds).
- **Real-Time Simulators & Calculations:** Interactive wiring, apparatus controls, live readings, automatic observation tables, graphs, and formula calculators.
- **2-Way Voice & Vision AI Tutor:** Spoken Q&A and camera/image analysis powered by Gemini API via server-side proxy routes (`/api/gemini/*`).
- **Trilingual UI (`?lang=en|hi|gu`):** Seamless switching between English, Hindi, and Gujarati with deep-link support (`?tab=physics|chemistry&exp=<id>`).
- **PWA & Offline Exports:** Installable Progressive Web App with downloadable standalone HTML lab reports and student journal PDFs.

---

## Local Development

### Prerequisites
- Node.js 20+
- A Gemini API key set in `GEMINI_API_KEY` (see `.env.example`)

### Setup & Run
```bash
npm install
npm run dev
```

The Express + Vite development server starts on `http://localhost:3000`.

### Production Build
```bash
npm run build
npm start
```
