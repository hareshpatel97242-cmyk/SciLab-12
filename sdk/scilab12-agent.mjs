/**
 * SciLab 12 Open Agentic Web JavaScript/ESM SDK
 * Zero-dependency client for Remote MCP (/mcp), SSE Swarm Orchestration, and Classroom Sync.
 *
 * Usage:
 *   import { SciLab12AgentClient } from "https://your-scilab12-host/sdk/scilab12-agent.mjs";
 *   const client = new SciLab12AgentClient("https://your-scilab12-host");
 *   const res = await client.callMcpTool("calculate_lab_reading", {
 *     experimentType: "ohms_law",
 *     inputs: { voltage: 3.6, current: 0.45 }
 *   });
 */

export class SciLab12AgentClient {
  /**
   * @param {string} baseUrl Root URL of the SciLab 12 deployment (no trailing slash)
   */
  constructor(baseUrl) {
    this.baseUrl = String(baseUrl || "https://scilab-12-368646961693.asia-southeast1.run.app").replace(/\/$/, "");
    this._rpcCounter = 1;
  }

  /** Fetch /.well-known/agent.json discovery card */
  async discoverAgentCard() {
    const res = await fetch(`${this.baseUrl}/.well-known/agent.json`);
    if (!res.ok) throw new Error(`Agent discovery failed (${res.status})`);
    return await res.json();
  }

  /** Fetch /agent-manifest.json Open Agentic Web MVP manifest */
  async getManifest() {
    const res = await fetch(`${this.baseUrl}/agent-manifest.json`);
    if (!res.ok) throw new Error(`Manifest fetch failed (${res.status})`);
    return await res.json();
  }

  /** Send a JSON-RPC 2.0 request to Remote MCP Server (/mcp) */
  async rpc(method, params = {}) {
    const res = await fetch(`${this.baseUrl}/mcp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: this._rpcCounter++,
        method,
        params,
      }),
    });
    if (!res.ok) throw new Error(`MCP HTTP ${res.status}`);
    const payload = await res.json();
    if (payload.error) {
      throw new Error(`MCP Error ${payload.error.code}: ${payload.error.message}`);
    }
    return payload.result;
  }

  /** Fetch /.well-known/mcp.json discovery card */
  async discoverMcpCard() {
    const res = await fetch(`${this.baseUrl}/.well-known/mcp.json`);
    if (!res.ok) throw new Error(`MCP discovery failed (${res.status})`);
    return await res.json();
  }

  /** List all registered MCP / WebMCP tools */
  async listMcpTools() {
    const result = await this.rpc("tools/list", {});
    return result.tools || [];
  }

  /** List all MCP Resources */
  async listMcpResources() {
    const result = await this.rpc("resources/list", {});
    return result.resources || [];
  }

  /** List MCP Resource Templates */
  async listMcpResourceTemplates() {
    const result = await this.rpc("resources/templates/list", {});
    return result.resourceTemplates || [];
  }

  /** Read an MCP Resource by URI (e.g. scilab://practicals/ohms_law) */
  async readMcpResource(uri) {
    return await this.rpc("resources/read", { uri });
  }

  /** List MCP Prompts */
  async listMcpPrompts() {
    const result = await this.rpc("prompts/list", {});
    return result.prompts || [];
  }

  /** Fetch a concrete MCP Prompt by name and arguments */
  async getMcpPrompt(name, args = {}) {
    return await this.rpc("prompts/get", { name, arguments: args });
  }

  /** Grade lab observations or notebook photos deterministically */
  async gradeLabObservations({ practicalId, readings = {}, expectedValue, language = "en", image } = {}) {
    const res = await fetch(`${this.baseUrl}/api/agent/grade-lab-photo`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ practicalId, readings, expectedValue, language, image }),
    });
    const data = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(data?.error || `Lab grader failed (${res.status})`);
    }
    return data;
  }

  /** Verify an external Open Agentic Web peer card (SSRF-safe) */
  async pingA2APeer(peerUrl) {
    const res = await fetch(`${this.baseUrl}/api/agent/a2a-ping`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ peerUrl }),
    });
    return await res.json();
  }

  /** Publish an anonymized zero-PII progress snapshot and obtain a scoped read-only Bearer token */
  async syncLearnerProgress(payload = {}) {
    const res = await fetch(`${this.baseUrl}/api/agent/progress/sync`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(data?.error || `Progress sync failed (${res.status})`);
    }
    return data;
  }

  /** Safely read anonymized learner progress using scoped Bearer token (or public cohort if omitted) */
  async getScopedProgress({ shareId, accessToken, language = "en" } = {}) {
    const url = new URL(`${this.baseUrl}/api/agent/progress`);
    if (shareId) url.searchParams.set("shareId", shareId);
    if (language) url.searchParams.set("language", language);
    const headers = {};
    if (accessToken) headers.Authorization = `Bearer ${accessToken}`;
    const res = await fetch(url.toString(), { headers });
    const data = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(data?.error || `Scoped progress read failed (${res.status})`);
    }
    return data;
  }

  /** Invoke the Autonomous Adaptive Learning Agent to diagnose errors and recommend the next practical */
  async recommendNextExperiment(payload = {}) {
    const res = await fetch(`${this.baseUrl}/api/agent/recommend-next`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(data?.error || `Adaptive recommendation failed (${res.status})`);
    }
    return data;
  }

  /** Invoke an MCP tool and parse JSON text content automatically */
  async callMcpTool(name, args = {}) {
    const result = await this.rpc("tools/call", { name, arguments: args });
    const textItem = Array.isArray(result?.content) ? result.content[0]?.text : null;
    if (typeof textItem === "string") {
      try {
        return JSON.parse(textItem);
      } catch {
        return textItem;
      }
    }
    return result;
  }

  /** Execute real-time SSE multi-agent orchestration stream */
  async orchestrateStream(goal, language = "en", onEvent = () => {}) {
    const res = await fetch(`${this.baseUrl}/api/agent/orchestrate-stream`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ goal, language }),
    });
    if (!res.ok || !res.body) {
      throw new Error(`Streaming orchestrator failed (${res.status})`);
    }
    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    let completePayload = null;

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const blocks = buffer.split("\n\n");
      buffer = blocks.pop() || "";
      for (const block of blocks) {
        let eventName = "message";
        let dataStr = "";
        for (const line of block.split("\n")) {
          if (line.startsWith("event:")) eventName = line.slice(6).trim();
          else if (line.startsWith("data:")) dataStr += line.slice(5).trim();
        }
        if (!dataStr) continue;
        const parsed = JSON.parse(dataStr);
        onEvent(eventName, parsed);
        if (eventName === "complete") completePayload = parsed;
      }
    }
    return completePayload;
  }

  /** Submit a verified student observation into a live Classroom room */
  async submitClassroomResult(roomCode, submission) {
    const res = await fetch(
      `${this.baseUrl}/api/classroom/${encodeURIComponent(String(roomCode).toUpperCase())}/submit`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(submission),
      }
    );
    const data = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(data?.error || `Classroom submit failed (${res.status})`);
    }
    return data;
  }
}

export default SciLab12AgentClient;
