import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import { SciLab12AgentClient } from "../sdk/scilab12-agent.mjs";

const BASE_URL = (process.env.SCILAB_TEST_URL || "http://127.0.0.1:3000").replace(/\/$/, "");
let sdkClient;

before(async () => {
  sdkClient = new SciLab12AgentClient(BASE_URL);
  const res = await fetch(`${BASE_URL}/api/health`);
  assert.equal(res.status, 200, `Expected dev server running on ${BASE_URL}`);
});

after(() => {
  // Clean teardown
});

test("1. Agentic Discovery & Manifests (/agent-manifest.json, .well-known/agent.json, .network.json, /llms.txt)", async () => {
  const [manifestRes, cardRes, networkRes, llmsRes] = await Promise.all([
    fetch(`${BASE_URL}/agent-manifest.json`),
    fetch(`${BASE_URL}/.well-known/agent.json`),
    fetch(`${BASE_URL}/agents/scilab12.network.json`),
    fetch(`${BASE_URL}/llms.txt`),
  ]);

  assert.equal(manifestRes.status, 200);
  assert.equal(cardRes.status, 200);
  assert.equal(networkRes.status, 200);
  assert.equal(llmsRes.status, 200);

  const manifest = await manifestRes.json();
  const card = await cardRes.json();
  const network = await networkRes.json();
  const llmsTxt = await llmsRes.text();

  assert.equal(manifest.capabilities.mcp_streamable_http, true);
  assert.equal(manifest.capabilities.real_time_sse_swarm, true);
  assert.equal(manifest.capabilities.classroom_live_sync, true);
  assert.equal(manifest.capabilities.webmcp_tools_count, 10);
  assert.ok(Array.isArray(manifest.allowed_peers) && manifest.allowed_peers.length >= 2);
  assert.ok(card.endpoints.mcpServer.endsWith("/mcp"));
  assert.equal(network.agents.length, 5);
  assert.match(llmsTxt, /control_physics_circuit/);
  assert.match(llmsTxt, /control_titration_bench/);
});

test("2. Remote Streamable HTTP MCP Server (/mcp JSON-RPC 2.0 initialize, tools/list, tools/call)", async () => {
  const infoRes = await fetch(`${BASE_URL}/mcp`);
  assert.equal(infoRes.status, 200);
  const info = await infoRes.json();
  assert.equal(info.serverInfo.name, "scilab12-mcp-server");

  const init = await sdkClient.rpc("initialize", {});
  assert.equal(init.protocolVersion, "2024-11-05");

  const tools = await sdkClient.listMcpTools();
  assert.ok(tools.length >= 9, "Expected at least 9 registered MCP tool definitions");
  assert.ok(tools.some((t) => t.name === "control_physics_circuit"));
  assert.ok(tools.some((t) => t.name === "control_titration_bench"));
  assert.ok(tools.some((t) => t.name === "submit_classroom_result"));

  const ohmOut = await sdkClient.callMcpTool("calculate_lab_reading", {
    experimentType: "ohms_law",
    inputs: { voltage: 3.6, current: 0.45 },
  });
  assert.equal(ohmOut.resistanceOhm, 8);
  assert.equal(ohmOut.unit, "Ω");

  const trilingualList = await sdkClient.callMcpTool("list_practicals", {
    subject: "chemistry",
    language: "gu",
  });
  assert.equal(trilingualList.language, "gu");
  assert.ok(trilingualList.count >= 5);
});

test("3. Deterministic Stem Calculation Engine (/api/agent/execute)", async () => {
  const res = await fetch(`${BASE_URL}/api/agent/execute`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      toolName: "calculate_lab_reading",
      language: "en",
      arguments: {
        experimentType: "redox_titration",
        inputs: { mohrM: 0.05, mohrV: 10, kmno4V: 12.5 },
      },
    }),
  });
  assert.equal(res.status, 200);
  const data = await res.json();
  assert.equal(data.success, true);
  assert.equal(data.result.molarityM, 0.008);
});

test("4. Real-Time SSE Multi-Agent Swarm Streaming (/api/agent/orchestrate-stream)", async () => {
  const events = [];
  const finalPayload = await sdkClient.orchestrateStream(
    "Verify Ohm's Law for V = 4.0V and I = 0.5A and log into Student Journal",
    "en",
    (eventName, data) => {
      events.push({ eventName, data });
    }
  );

  const starts = events.filter((e) => e.eventName === "step_start");
  const dones = events.filter((e) => e.eventName === "step_done");
  assert.equal(starts.length, 4, "Expected 4 real-time SSE step_start events");
  assert.equal(dones.length, 4, "Expected 4 real-time SSE step_done events");
  assert.equal(finalPayload.success, true);
  assert.equal(finalPayload.summary.verifiedCalculation.resistanceOhm, 8);
  assert.ok(
    finalPayload.browserActions.some((a) => a.tool === "control_physics_circuit"),
    "Expected deep WebMCP circuit control action queued automatically"
  );
});

test("5. SSRF-Safe Cross-Site A2A Peer Verifier (/api/agent/a2a-ping)", async () => {
  const blockedRes = await fetch(`${BASE_URL}/api/agent/a2a-ping`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ peerUrl: "http://169.254.169.254/latest/meta-data/" }),
  });
  assert.equal(blockedRes.status, 403, "Private metadata IP must be blocked for SSRF protection");

  const selfRes = await fetch(`${BASE_URL}/api/agent/a2a-ping`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ peerUrl: `${BASE_URL}/.well-known/agent.json` }),
  });
  assert.equal(selfRes.status, 200);
  const selfData = await selfRes.json();
  assert.equal(selfData.reachable, true);
  assert.ok(selfData.toolsCount >= 9);
});

test("6. Live Cross-Device Classroom Room Create, Submit & Fetch (/api/classroom/*)", async () => {
  const code = `TST${Date.now().toString().slice(-4)}`;
  const createRes = await fetch(`${BASE_URL}/api/classroom/create`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      teacherName: "Automated Test Teacher",
      className: "Batch Test 12A",
      roomCode: code,
      assignedPracticals: ["ohms_law"],
    }),
  });
  assert.equal(createRes.status, 201);
  const created = await createRes.json();
  assert.equal(created.room.code, code);
  assert.ok(created.teacherToken, "Teacher token must be issued");
  assert.equal(created.room.teacherTokenHash, undefined, "Public room must never expose token hash");

  const subRes = await sdkClient.submitClassroomResult(code, {
    studentName: "Diya Joshi",
    rollNo: "07",
    practicalId: "ohms_law",
    practicalTitle: "Ohm's Law",
    verifiedResult: "Mean R = 8.00 Ω",
    quizScore: "5/5",
  });
  assert.equal(subRes.success, true);

  const getRes = await fetch(`${BASE_URL}/api/classroom/${code}`);
  assert.equal(getRes.status, 200);
  const fetched = await getRes.json();
  assert.equal(fetched.room.submissions.length, 1);
  assert.equal(fetched.room.submissions[0].studentName, "Diya Joshi");
});
