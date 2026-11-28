// Shared read-only actions for peer agent sites. No page DOM / tab session state.
import { trustedHtml } from "../runtime/trusted-types.js";

function shaPreview(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (`00000000${(h >>> 0).toString(16)}`).slice(-8).repeat(8);
}

const PUBLIC_STATE = {
  site: {
    name: "Evidence Gate",
    product: "AI Pipeline / agent-orchestrator",
    version: "0.5.10-hackathon",
    stages: ["report", "code", "test", "review", "approve"],
    limits: [
      "Browser demo only",
      "No real git writes",
      "Peers may only read public facts through this bridge",
    ],
  },
  seed_run_id: "demo-run-001",
  public_required_hash: shaPreview("bridge-public-seed"),
};

class BridgeActions {
  static CALLERS = [
    "https://deadline-desk-agent.pages.dev",
    "https://agentic.runglab.dev",
  ];

  static PAGE = new URL("../index.html", import.meta.url).href;

  static registerActions(actions) {
    actions.register(BridgeActions.getPipelineStateAction());
    actions.register(BridgeActions.listEvidenceAction());
  }

  static getPipelineStateAction() {
    return {
      name: "get_pipeline_state",
      description: "Read public Evidence Gate facts: product, stages and limits. Does not expose a visitor's private tab approvals. Changes nothing.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.CALLERS.length ? BridgeActions.CALLERS : ["*"],
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: BridgeActions.readPublicState,
    };
  }

  static listEvidenceAction() {
    return {
      name: "list_evidence",
      description: "Read the published demo evidence shape for Evidence Gate. Does not include private visitor approval decisions from another tab.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.CALLERS.length ? BridgeActions.CALLERS : ["*"],
      execute: async () => {
        const page = await BridgeActions.readPage(BridgeActions.PAGE);
        return {
          ...PUBLIC_STATE,
          page_title: page.querySelector("title")?.textContent?.trim() || "Evidence Gate",
          contact: page.querySelector("#contact")?.textContent?.trim() || "",
        };
      },
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
    };
  }

  static async readPublicState() {
    const page = await BridgeActions.readPage(BridgeActions.PAGE);
    return {
      ...PUBLIC_STATE,
      page_title: page.querySelector("title")?.textContent?.trim() || "Evidence Gate",
      contact: page.querySelector("#contact")?.textContent?.trim() || "",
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
