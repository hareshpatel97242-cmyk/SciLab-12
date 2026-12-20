/**
 * Shared public read-only actions exposed by SciLab 12 through its action bridge.
 *
 * Security boundary:
 * - Only read-only public curriculum, reaction reference, and deterministic math tools
 *   are exposed to external origins via callerOrigins: ["*"].
 * - Mutating actions require top-level visitor confirmation and exact origin allowlists.
 *   Private learner progress feeds and classroom submissions are never exposed here.
 */

const CALLERS = ["https://scilab-12-368646961693.asia-southeast1.run.app"];
const EVERY_SITE = ["*"];

async function executeReadTool(tool, args) {
  const endpoint = `${location.origin}/api/agent/execute`;
  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "omit",
    body: JSON.stringify({ tool, args: args || {} }),
  });
  const payload = await response.json().catch(() => null);
  if (!response.ok || payload?.success === false) {
    throw new Error(payload?.error || `SciLab 12 tool "${tool}" returned HTTP ${response.status}.`);
  }
  return payload;
}

class SciLabBridgeActions {
  static registerActions(actions) {
    actions.register({
      name: "list_practicals",
      description:
        "Read-only: list or search all 29 Class 12 Physics and Chemistry virtual practicals in English (en), Hindi (hi), or Gujarati (gu). Exposes public catalog metadata only; makes no changes and reads no private user data.",
      effect: "read",
      availability: "bridge",
      callerOrigins: EVERY_SITE,
      inputSchema: {
        type: "object",
        properties: {
          subject: { type: "string", enum: ["physics", "chemistry", "all"] },
          query: { type: "string" },
          language: { type: "string", enum: ["en", "hi", "gu"] },
        },
        additionalProperties: false,
      },
      execute: (args) => executeReadTool("list_practicals", args),
    });

    actions.register({
      name: "get_practical_protocol",
      description:
        "Read-only: retrieve aim, apparatus, chemicals, theory, formula, step-by-step procedure, precautions, and viva questions for a practicalId. Makes no changes and reads no private user data.",
      effect: "read",
      availability: "bridge",
      callerOrigins: EVERY_SITE,
      inputSchema: {
        type: "object",
        properties: {
          practicalId: { type: "string" },
          language: { type: "string", enum: ["en", "hi", "gu"] },
        },
        required: ["practicalId"],
        additionalProperties: false,
      },
      execute: (args) => executeReadTool("get_practical_protocol", args),
    });

    actions.register({
      name: "calculate_lab_reading",
      description:
        "Read-only: run deterministic Class 12 Physics or Chemistry calculations with formula breakdown and exact SI units. Cannot grade official exams or mutate records.",
      effect: "read",
      availability: "bridge",
      callerOrigins: EVERY_SITE,
      inputSchema: {
        type: "object",
        properties: {
          experimentType: {
            type: "string",
            enum: [
              "ohms_law",
              "meter_bridge",
              "potentiometer_emf",
              "potentiometer_internal_res",
              "prism_deviation",
              "convex_lens",
              "titration",
              "redox_titration",
              "chemical_kinetics",
            ],
          },
          inputs: { type: "object" },
        },
        required: ["experimentType", "inputs"],
        additionalProperties: false,
      },
      execute: (args) => executeReadTool("calculate_lab_reading", args),
    });

    actions.register({
      name: "check_color_reaction",
      description:
        "Read-only: inspect qualitative or volumetric Chemistry reagent color transitions, precipitate formation, and balanced equations. Educational reference only; not a substitute for physical lab safety procedures.",
      effect: "read",
      availability: "bridge",
      callerOrigins: EVERY_SITE,
      inputSchema: {
        type: "object",
        properties: {
          testId: { type: "string" },
          language: { type: "string", enum: ["en", "hi", "gu"] },
        },
        additionalProperties: false,
      },
      execute: (args) => executeReadTool("check_color_reaction", args),
    });

    actions.register({
      name: "record_verified_note",
      description:
        "Write (top-level confirmation required, SciLab 12 origin only): save a verified observation note into this browser's local Student Journal after explicit user confirmation.",
      effect: "write",
      availability: "top-level",
      callerOrigins: CALLERS,
      inputSchema: {
        type: "object",
        properties: {
          practicalId: { type: "string" },
          note: { type: "string" },
        },
        required: ["practicalId", "note"],
        additionalProperties: false,
      },
      execute: async (args) => {
        if (window.top !== window || !window.opener) {
          throw new Error("Saving a journal note requires top-level confirmation.");
        }
        const safeId = String(args.practicalId || "").slice(0, 80);
        const safeNote = String(args.note || "").slice(0, 1000);
        const key = "scilab12_bridge_verified_notes";
        let existing = [];
        try {
          const parsed = JSON.parse(localStorage.getItem(key) || "[]");
          if (Array.isArray(parsed)) existing = parsed.slice(-49);
        } catch {
          existing = [];
        }
        const entry = {
          practicalId: safeId,
          note: safeNote,
          savedAt: new Date().toISOString(),
        };
        existing.push(entry);
        localStorage.setItem(key, JSON.stringify(existing));
        return { success: true, saved: true, entry };
      },
    });

    actions.register({
      name: "issue_practice_certificate",
      description:
        "Irreversible (top-level confirmation required, SciLab 12 origin only): issue a tamper-evident SHA-256 self-study practice completion certificate receipt. Cannot issue official school or board exam certificates.",
      effect: "irreversible",
      availability: "top-level",
      callerOrigins: CALLERS,
      inputSchema: {
        type: "object",
        properties: {
          practicalId: { type: "string" },
          displayName: { type: "string" },
          scorePercent: { type: "number" },
        },
        required: ["practicalId"],
        additionalProperties: false,
      },
      execute: async (args) => {
        if (window.top !== window || !window.opener) {
          throw new Error("Issuing a practice certificate requires top-level confirmation.");
        }
        const endpoint = `${location.origin}/api/agent/issue-certificate`;
        const response = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "omit",
          body: JSON.stringify(args || {}),
        });
        const payload = await response.json().catch(() => null);
        if (!response.ok || payload?.success === false) {
          throw new Error(payload?.error || `Certificate issuance returned HTTP ${response.status}.`);
        }
        return payload;
      },
    });
  }
}

export const registerActions = SciLabBridgeActions.registerActions;
