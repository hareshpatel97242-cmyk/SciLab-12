/**
 * Shared public read-only actions exposed by SciLab 12 through its action bridge.
 *
 * Security boundary:
 * - Only read-only public curriculum, reaction reference, and deterministic math tools
 *   are exposed to external origins via callerOrigins: ["*"].
 * - Mutating actions (journal writes, classroom sync, simulator commands) and private
 *   learner progress feeds are intentionally excluded from the hidden-frame bridge.
 */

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
  }
}

export const registerActions = SciLabBridgeActions.registerActions;
