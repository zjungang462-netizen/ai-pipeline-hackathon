// Registers Evidence Gate operations with the Open Agentic Web runtime.
// Manifest "actions.agentTools" names become website_<name> tools for the model.
import { App } from "./app.js";

class SiteActions {
  static registerActions(actions) {
    actions.register(SiteActions.getPipelineStateAction());
    actions.register(SiteActions.listEvidenceAction());
    actions.register(SiteActions.getDiffSummaryAction());
    actions.register(SiteActions.requestApprovalAction());
    actions.register(SiteActions.approveStageAction());
    actions.register(SiteActions.rejectStageAction());
    actions.register(SiteActions.resetDemoAction());
  }

  static getPipelineStateAction() {
    return {
      name: "get_pipeline_state",
      description: "Read this site's public demo pipeline: product facts, stage statuses, hashes, history and limits. Call before answering about the run. Changes nothing.",
      effect: "read",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: () => App.page.getState(),
    };
  }

  static listEvidenceAction() {
    return {
      name: "list_evidence",
      description: "List per-stage evidence records (status + artifact hash) for the current demo run. Changes nothing.",
      effect: "read",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: () => App.page.listEvidence(),
    };
  }

  static getDiffSummaryAction() {
    return {
      name: "get_diff_summary",
      description: "Read the code unified diff, test exit code, review verdict and approval_required_hash. Call before approve_stage. Changes nothing.",
      effect: "read",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: () => App.page.getDiffSummary(),
    };
  }

  static requestApprovalAction() {
    return {
      name: "request_approval",
      description: "Mark the demo run as awaiting human approval and attach a short note. Does not approve. Call only when the visitor asks.",
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        properties: {
          note: { type: "string", maxLength: 240, description: "Optional note shown on the page." },
        },
      },
      execute: (args) => App.page.requestApproval(args?.note),
    };
  }

  static approveStageAction() {
    return {
      name: "approve_stage",
      description: "Irreversible demo approval. Pass expected_hash equal to approval_required_hash from website_get_diff_summary. Visitor must confirm in the browser.",
      effect: "irreversible",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["expected_hash"],
        properties: {
          expected_hash: {
            type: "string",
            minLength: 8,
            maxLength: 128,
            description: "Must equal approval_required_hash from website_get_diff_summary.",
          },
          note: { type: "string", maxLength: 240, description: "Optional approval note." },
        },
      },
      execute: (args) => App.page.approveStage(args.expected_hash, args?.note),
    };
  }

  static rejectStageAction() {
    return {
      name: "reject_stage",
      description: "Reject the pending approval with a required reason. Call only when the visitor asks to reject.",
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["reason"],
        properties: {
          reason: { type: "string", minLength: 3, maxLength: 240 },
        },
      },
      execute: (args) => App.page.rejectStage(args.reason),
    };
  }

  static resetDemoAction() {
    return {
      name: "reset_demo",
      description: "Reset the in-tab demo run to the seeded awaiting_approval state. Call only when the visitor asks to start over.",
      effect: "write",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: async () => App.page.resetDemo(),
    };
  }
}

export const registerActions = SiteActions.registerActions;
