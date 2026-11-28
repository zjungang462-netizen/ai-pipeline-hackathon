import { App } from "./app.js";

/**
 * Boots the nsDeploy browser runtime against this folder's manifest and actions.
 */
export class AssistantMount {
  static GREETING = "I can explain this Evidence Gate run backed by the offline judge-smoke SHA-256 pack, list stage hashes, approve or reject the pending gate with your confirmation, and after you agree I can ask Deadline Desk or RungLab Trust Peer. I do not edit real repositories.";

  static DIALOGS = {
    approve_stage: {
      title: "Approve this demo gate?",
      sentence: "This binds the in-tab demo run to the evidence hash you reviewed. It is simulated: no deploy and no git merge.",
      confirm: "Approve with matching hash",
      decline: "Don't approve",
    },
  };

  static async start() {
    const status = document.querySelector("#assistant-status");
    const siteBase = new URL("./", import.meta.url).href;
    try {
      const { boot } = await import("./runtime/index.js");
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
      status.textContent = needsKey
        ? "Assistant needs your AI provider key. Open AI model settings below."
        : "Assistant connected to this Evidence Gate page.";
      if (!needsKey) {
        AssistantMount.greet();
      }
      return booted.engine;
    } catch (error) {
      status.textContent = "Assistant could not load. The board and evidence list still work.";
      console.error("Assistant startup failed", error);
      return null;
    }
  }

  static greet() {
    const first = document.querySelector("#ns-msgs .ns-msg.bot");
    if (first) {
      first.textContent = AssistantMount.GREETING;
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
      if (!ok) {
        return false;
      }
      return true;
    }
    return AssistantMount.defaultReview(items);
  }

  static dialogContent(item) {
    const words = AssistantMount.DIALOGS[item.action];
    const expected = item.arguments?.expected_hash || "";
    const required = App.page.getState().run.stages.approve.required_hash;
    if (item.action === "approve_stage" && expected && expected !== required) {
      return {
        refusal: "Hash mismatch on this page. Read website_get_diff_summary again and pass approval_required_hash.",
      };
    }
    return {
      title: words.title,
      sentence: words.sentence,
      details: `expected_hash: ${expected || "(missing)"}\nrequired_hash: ${required}`,
      confirm: words.confirm,
      decline: words.decline,
    };
  }

  static async consent(request) {
    return AssistantMount.defaultConsent(request);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  AssistantMount.start();
});
