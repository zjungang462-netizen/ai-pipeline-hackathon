// Shared read-only actions for peer agent sites. No page DOM / tab session state.
import { trustedHtml } from "../runtime/trusted-types.js";

class BridgeActions {
  // Public evidence reads are open to any caller origin (deny-by-default for writes elsewhere).
  static EVERY_SITE = ["*"];

  static PAGE = new URL("../index.html", import.meta.url).href;
  static EVIDENCE = new URL("../evidence/judge-smoke.json", import.meta.url).href;

  static registerActions(actions) {
    actions.register(BridgeActions.getPipelineStateAction());
    actions.register(BridgeActions.listEvidenceAction());
  }

  static getPipelineStateAction() {
    return {
      name: "get_pipeline_state",
      description: "Read public Evidence Gate facts and the published judge-smoke evidence summary. Does not expose another visitor's private tab approvals. Changes nothing.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.EVERY_SITE,
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: BridgeActions.readPublicState,
    };
  }

  static listEvidenceAction() {
    return {
      name: "list_evidence",
      description: "Read the published judge-smoke stage hashes and statuses. Does not include private visitor approval decisions from another tab.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.EVERY_SITE,
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: BridgeActions.listEvidence,
    };
  }

  static async loadPack() {
    const res = await fetch(BridgeActions.EVIDENCE, { cache: "no-store" });
    if (!res.ok) {
      throw new Error(`Evidence pack answered ${res.status}.`);
    }
    return res.json();
  }

  static async readPublicState() {
    const [page, pack] = await Promise.all([
      BridgeActions.readPage(BridgeActions.PAGE),
      BridgeActions.loadPack(),
    ]);
    return {
      site: {
        name: "Evidence Gate",
        product: pack.product || "AI Pipeline / agent-orchestrator",
        version: pack.version || "0.5.10-hackathon",
        stages: Object.keys(pack.stages || {}),
        limits: [
          "Browser demo only",
          "No real git writes",
          "Public bridge reads only; write approvals stay on the visitor's own page",
        ],
      },
      run_id: pack.run_id,
      status: pack.status,
      story: pack.story || null,
      pack_source: pack.source || null,
      page_title: page.querySelector("title")?.textContent?.trim() || "Evidence Gate",
      contact: page.querySelector("#contact")?.textContent?.trim() || "",
    };
  }

  static async listEvidence() {
    const pack = await BridgeActions.loadPack();
    const stages = pack.stages || {};
    return {
      run_id: pack.run_id,
      status: pack.status,
      pack_source: pack.source || null,
      evidence: Object.entries(stages).map(([name, stage]) => ({
        stage: name,
        status: stage.status,
        artifact_hash: stage.artifact_hash || stage.required_hash || null,
        exit_code: stage.exit_code ?? null,
        summary: stage.summary || stage.note || stage.verdict?.summary || null,
      })),
    };
  }

  static async readPage(url) {
    if (typeof DOMParser === "undefined") {
      throw new Error("Reading the site's page needs a browser.");
    }
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`The site's page answered ${response.status}.`);
    }
    const page = new DOMParser().parseFromString(trustedHtml(await response.text()), "text/html");
    const base = page.createElement("base");
    base.href = url;
    page.head.prepend(base);
    return page;
  }
}

export const registerActions = BridgeActions.registerActions;
