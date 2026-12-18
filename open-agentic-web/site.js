import { App } from "./app.js";
import { boot } from "./runtime/index.js";

/**
 * Boots the nsDeploy browser runtime against this folder's manifest and actions.
 */
export class AssistantMount {
  static GREETING = "I can explain this Evidence Gate run backed by the offline judge-smoke SHA-256 pack, list stage hashes, approve, reject, or reset the gate with your confirmation, and after you agree I can ask Deadline Desk or RungLab Trust Peer. I do not edit real repositories.";

  static GREETING_FALLBACK = "The published evidence pack did not load, so this board shows placeholder fingerprints, not SHA-256 evidence. I can still explain the flow, but treat every hash here as a placeholder.";

  // Actions that change state in the browser. Each one asks the visitor first.
  static DIALOGS = {
    approve_stage: {
      title: "Approve this demo gate?",
      sentence: "This binds the in-tab demo run to the evidence hash you reviewed. It is simulated: no deploy and no git merge.",
      confirm: "Approve with matching hash",
      decline: "Don't approve",
    },
    reject_stage: {
      title: "Reject this demo gate?",
      sentence: "This marks the in-tab demo run rejected. A rejected run cannot be approved until you reset the demo.",
      confirm: "Reject this run",
      decline: "Keep it pending",
    },
    reset_demo: {
      title: "Reset the demo?",
      sentence: "This discards this tab's approval or rejection and reloads the published demo run.",
      confirm: "Reset demo",
      decline: "Keep the current run",
    },
  };

  static async start() {
    const status = document.querySelector("#assistant-status");
    const siteBase = new URL("./", import.meta.url).href;
    try {
      const booted = await boot("#agent-app", {
        originUrl: siteBase,
        sandboxWorkerUrl: new URL("runtime/sandbox-worker.js", siteBase).href,
      });
      AssistantMount.engine = booted.engine;
      AssistantMount.defaultReview = booted.engine.onActionConfirm;
      booted.engine.onActionConfirm = AssistantMount.review;
      AssistantMount.defaultConsent = booted.engine.onConsent;
      booted.engine.onConsent = AssistantMount.consent;
      const needsKey = !booted.engine.mockLLM
        && (!booted.engine.byokKey || booted.engine.byokKey === "demo");
      status.removeAttribute("data-i18n");
      status.textContent = needsKey
        ? "Assistant needs your AI provider key. Open AI model settings below."
        : "Assistant connected to this Evidence Gate page.";
      if (!needsKey) {
        await App.page.ready;
        AssistantMount.greet();
      }
      return booted.engine;
    } catch (error) {
      status.removeAttribute("data-i18n");
      status.textContent = "Assistant could not load. The board and evidence list still work.";
      console.error("Assistant startup failed", error);
      return null;
    }
  }

  static greet() {
    const first = document.querySelector("#ns-msgs .ns-msg.bot");
    if (first) {
      first.textContent = App.page.packSource === "seeded-demo"
        ? AssistantMount.GREETING_FALLBACK
        : AssistantMount.GREETING;
    }
  }

  static async review(items) {
    const pageOrigin = new URL(document.URL).origin;
    if (items.length > 1) {
      for (const item of items) {
        if (item.origin === pageOrigin && Object.hasOwn(AssistantMount.DIALOGS, item.action)) {
          throw new Error(`Nothing ran. "${AssistantMount.DIALOGS[item.action].confirm}" needs its own confirmation.`);
        }
      }
    }
    const own = items.length === 1 && items[0].origin === pageOrigin;
    if (own && Object.hasOwn(AssistantMount.DIALOGS, items[0].action)) {
      const content = AssistantMount.dialogContent(items[0]);
      if (content.refusal) {
        throw new Error(content.refusal);
      }
      const ok = window.confirm(`${content.title}\n\n${content.sentence}\n\n${content.details}`);
      return ok;
    }
    return AssistantMount.defaultReview(items);
  }

  static dialogContent(item) {
    const words = AssistantMount.DIALOGS[item.action];
    const args = item.arguments || {};
    const gate = App.page.getState().run.stages.approve;
    let details = "";
    let refusal = "";

    if (item.action === "approve_stage") {
      const expected = args.expected_hash || "";
      if (gate.status === "rejected") {
        refusal = "This run was rejected in this tab. Reset the demo to start over.";
      } else if (expected && expected !== gate.required_hash) {
        refusal = "Hash mismatch on this page. Read website_get_diff_summary again and pass approval_required_hash.";
      }
      details = `expected_hash: ${expected || "(missing)"}\nrequired_hash: ${gate.required_hash}`;
    } else if (item.action === "reject_stage") {
      if (gate.status === "approved") {
        refusal = "This run was approved in this tab, so it cannot be rejected. Reset the demo to start over.";
      }
      details = `reason: ${String(args.reason || "(missing)").slice(0, 240)}`;
    }

    if (refusal) {
      return { refusal };
    }
    return {
      title: words.title,
      sentence: words.sentence,
      details,
      confirm: words.confirm,
      decline: words.decline,
    };
  }

  static async consent(request) {
    return AssistantMount.defaultConsent(request);
  }
}

// Top-level await keeps module evaluation (and window.onload) open until the
// runtime mounts #ns-key / #ns-input, eliminating slow-network layout races.
await AssistantMount.start();
