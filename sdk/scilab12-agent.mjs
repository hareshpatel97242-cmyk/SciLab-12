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

  /** List all registered MCP / WebMCP tools */
  async listMcpTools() {
    const result = await this.rpc("tools/list", {});
    return result.tools || [];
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
