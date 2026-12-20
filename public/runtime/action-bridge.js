/**
 * Open Agentic Web action bridge runtime (protocol: nsdeploy-actions-v1).
 *
 * Implements the standard serveActionBridge() handshake so calling agent sites
 * receive immediate "ready" notifications and can query/execute allowlisted
 * read-only actions via an origin-checked MessageChannel.
 */

const PROTOCOL = "nsdeploy-actions-v1";
const FORBIDDEN_KEYS = new Set(["__proto__", "constructor", "prototype"]);

function sameOriginAsset(base, assetPath) {
  const url = new URL(assetPath, `${base.replace(/\/$/, "")}/`);
  const baseOrigin = new URL(base).origin;
  if (
    (url.protocol !== "https:" && url.protocol !== "http:") ||
    url.origin !== baseOrigin ||
    url.username ||
    url.password
  ) {
    throw new Error("Action assets must belong to their publishing origin.");
  }
  return url.href;
}

function isPlainObject(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function cloneSafe(value, depth = 0) {
  if (depth > 16) throw new Error("Payload nesting too deep.");
  if (
    value === null ||
    typeof value === "string" ||
    typeof value === "number" ||
    typeof value === "boolean"
  ) {
    return value;
  }
  if (Array.isArray(value)) {
    return value.map((item) => cloneSafe(item, depth + 1));
  }
  if (isPlainObject(value)) {
    const out = {};
    for (const [key, val] of Object.entries(value)) {
      if (FORBIDDEN_KEYS.has(key)) continue;
      if (val !== undefined) out[key] = cloneSafe(val, depth + 1);
    }
    return out;
  }
  throw new Error("Unsupported non-JSON value in action payload.");
}

function validateAgainstSchema(schema, data) {
  if (!schema || typeof schema !== "object") return;
  if (schema.type === "object") {
    if (!isPlainObject(data)) throw new Error("Arguments must be an object.");
    if (Array.isArray(schema.required)) {
      for (const reqKey of schema.required) {
        if (!Object.prototype.hasOwnProperty.call(data, reqKey)) {
          throw new Error(`Missing required argument: ${reqKey}`);
        }
      }
    }
    if (schema.properties && typeof schema.properties === "object") {
      if (schema.additionalProperties === false) {
        for (const key of Object.keys(data)) {
          if (!Object.prototype.hasOwnProperty.call(schema.properties, key)) {
            throw new Error(`Unexpected argument: ${key}`);
          }
        }
      }
      for (const [key, propSchema] of Object.entries(schema.properties)) {
        if (!Object.prototype.hasOwnProperty.call(data, key)) continue;
        const val = data[key];
        if (propSchema.type === "string" && typeof val !== "string") {
          throw new Error(`Argument "${key}" must be a string.`);
        }
        if (propSchema.type === "number" && (typeof val !== "number" || !Number.isFinite(val))) {
          throw new Error(`Argument "${key}" must be a finite number.`);
        }
        if (propSchema.type === "boolean" && typeof val !== "boolean") {
          throw new Error(`Argument "${key}" must be a boolean.`);
        }
        if (propSchema.type === "object" && !isPlainObject(val)) {
          throw new Error(`Argument "${key}" must be an object.`);
        }
        if (Array.isArray(propSchema.enum) && !propSchema.enum.includes(val)) {
          throw new Error(`Argument "${key}" must be one of: ${propSchema.enum.join(", ")}`);
        }
      }
    }
  }
}

export async function serveActionBridge() {
  const base = new URL("./", location.href).href.replace(/\/$/, "");
  const manifestRes = await fetch(`${base}/agent-manifest.json`, {
    credentials: "omit",
    cache: "no-store",
  });
  if (!manifestRes.ok) {
    throw new Error(`Cannot load action manifest (${manifestRes.status}).`);
  }
  const manifest = await manifestRes.json();
  const entries = new Map();

  if (manifest?.actions) {
    if (manifest.actions.version !== 1) {
      throw new Error("Unsupported action protocol version.");
    }
    const allowlist = Array.isArray(manifest.actions.agentTools)
      ? new Set(manifest.actions.agentTools)
      : null;

    const actionsFacade = {
      register(definition) {
        if (!definition || typeof definition.name !== "string" || typeof definition.execute !== "function") {
          throw new Error("Invalid action definition.");
        }
        if (allowlist && !allowlist.has(definition.name)) return;
        entries.set(definition.name, {
          name: definition.name,
          description: String(definition.description || ""),
          inputSchema: definition.inputSchema || { type: "object", properties: {} },
          outputSchema: definition.outputSchema || undefined,
          effect: definition.effect === "read" ? "read" : "write",
          availability: definition.availability || "bridge",
          callerOrigins: Array.isArray(definition.callerOrigins) ? definition.callerOrigins : [],
          execute: definition.execute,
        });
      },
    };

    const modulePaths = Array.from(
      new Set([manifest.actions.module, ...(Array.isArray(manifest.actions.modules) ? manifest.actions.modules : [])].filter(Boolean))
    );
    for (const modPath of modulePaths) {
      const modUrl = sameOriginAsset(base, modPath);
      const mod = await import(modUrl);
      if (typeof mod.registerActions !== "function") {
        throw new Error("Action module must export registerActions.");
      }
      await mod.registerActions(actionsFacade);
    }
  }

  const peer = window.opener || (window.parent !== window ? window.parent : null);
  if (!peer) {
    document.body.textContent = "SciLab 12 action bridge ready. Open this page through an agent action.";
    return;
  }

  let connected = false;
  // Broadcast readiness only (no data) so callers avoid the 10-second timeout fallback.
  const sendReady = () => {
    if (!connected) {
      peer.postMessage({ protocol: PROTOCOL, type: "ready" }, "*");
    }
  };
  const readyTimer = setInterval(sendReady, 250);
  sendReady();
  window.addEventListener("pagehide", () => clearInterval(readyTimer), { once: true });

  window.addEventListener("message", (event) => {
    if (
      connected ||
      event.source !== peer ||
      !event.origin ||
      event.origin === "null" ||
      (!event.origin.startsWith("https://") && !event.origin.startsWith("http://")) ||
      event.data?.protocol !== PROTOCOL ||
      event.data?.type !== "connect" ||
      event.ports.length !== 1
    ) {
      return;
    }

    connected = true;
    clearInterval(readyTimer);

    const caller = event.origin;
    const allowed = Array.from(entries.values()).filter(
      (entry) =>
        entry.availability !== "local-only" &&
        (entry.callerOrigins.includes(caller) || entry.callerOrigins.includes("*"))
    );

    const port = event.ports[0];
    const seenRequestIds = new Set();
    let busy = false;

    port.onmessage = async ({ data }) => {
      const id = data?.id;
      if (!Number.isSafeInteger(id)) return;
      try {
        const request = cloneSafe(data);
        if (request.type === "catalog") {
          const value = allowed.map(({ name, description, inputSchema, outputSchema, effect, availability }) => ({
            name,
            description,
            inputSchema,
            outputSchema,
            effect,
            availability,
          }));
          port.postMessage({ id, ok: true, value });
          return;
        }

        if (request.type !== "execute" || busy) {
          throw new Error("Invalid or concurrent action request.");
        }

        const entry = allowed.find((item) => item.name === request.name);
        if (!entry) {
          throw new Error("Action is not exposed to this caller.");
        }

        // Write/mutating actions must always execute in a top-level confirmation window.
        if (entry.effect !== "read" || entry.availability === "top-level") {
          if (window.top !== window || !window.opener) {
            throw new Error("This action requires its own confirmation window.");
          }
          const approved = await new Promise((resolve) => {
            const dialog = document.createElement("dialog");
            dialog.style.cssText =
              "max-width:480px;width:90%;border:1px solid #cbd5e1;border-radius:12px;padding:20px;font:14px system-ui,sans-serif;color:#0f172a;";
            const heading = document.createElement("h2");
            heading.textContent = `Allow ${entry.name}?`;
            heading.style.cssText = "margin:0 0 8px;font-size:18px;";
            const originLine = document.createElement("p");
            originLine.textContent = `Requested by: ${caller}`;
            originLine.style.cssText = "margin:0 0 10px;color:#475569;";
            const details = document.createElement("pre");
            details.textContent = JSON.stringify(args, null, 2);
            details.style.cssText =
              "margin:0 0 16px;padding:10px;background:#f8fafc;border-radius:8px;white-space:pre-wrap;overflow-wrap:anywhere;font-size:12px;";
            const actionsRow = document.createElement("div");
            actionsRow.style.cssText = "display:flex;gap:8px;justify-content:flex-end;";
            const cancelBtn = document.createElement("button");
            cancelBtn.type = "button";
            cancelBtn.textContent = "Cancel";
            const allowBtn = document.createElement("button");
            allowBtn.type = "button";
            allowBtn.textContent = "Confirm & Save";
            const done = (value) => {
              dialog.close();
              dialog.remove();
              resolve(value);
            };
            cancelBtn.addEventListener("click", () => done(false));
            allowBtn.addEventListener("click", () => done(true));
            dialog.addEventListener("cancel", () => done(false));
            actionsRow.append(cancelBtn, allowBtn);
            dialog.append(heading, originLine, details, actionsRow);
            document.body.append(dialog);
            dialog.showModal();
          });
          if (!approved) {
            throw new Error("User declined; action not started.");
          }
        }

        if (
          typeof request.requestId !== "string" ||
          !request.requestId ||
          request.requestId.length > 200 ||
          seenRequestIds.has(request.requestId)
        ) {
          throw new Error("Invalid or repeated request ID.");
        }

        const args = request.args === undefined ? {} : request.args;
        validateAgainstSchema(entry.inputSchema, args);

        busy = true;
        try {
          seenRequestIds.add(request.requestId);
          const rawResult = await entry.execute(args, {
            requestId: request.requestId,
            callerOrigin: caller,
          });
          const value = cloneSafe(rawResult);
          port.postMessage({ id, ok: true, value });
        } finally {
          busy = false;
        }
      } catch (err) {
        port.postMessage({ id, ok: false, error: String(err?.message || err) });
      }
    };

    port.start();
  });
}

serveActionBridge().catch((error) => {
  document.body.textContent = `Action bridge error: ${error.message}`;
});
