/**
 * Browser-local demo store for the Evidence Gate agentic site.
 * Mirrors AI Pipeline ideas (stages, hashes, approvals) without a Python backend.
 */
function shaPreview(text) {
  // Deterministic demo fingerprint (not a security hash).
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (`00000000${(h >>> 0).toString(16)}`).slice(-8).repeat(8);
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

class PipelineStore {
  constructor() {
    this.version = 1;
    this.site = {
      name: "Evidence Gate",
      tagline: "Open Agentic Web demo of evidence-first multi-agent delivery",
      product: "AI Pipeline / agent-orchestrator",
      version: "0.5.10-hackathon",
      stages: ["report", "code", "test", "review", "approve"],
      principles: [
        "Model exit code 0 is not completion",
        "Tests run as fixed argv evidence, not model self-checks",
        "Approvals bind to artifact hashes",
        "Visitor BYOK: this site does not pay for LLM calls",
      ],
      limits: [
        "This browser demo does not edit your real git worktree",
        "No payment, deploy, or remote worker calls",
        "Cross-site writes are refused; peers may only read public state",
      ],
    };
    this.run = PipelineStore.seedRun();
    this.history = [];
    this.listeners = new Set();
  }

  static seedRun() {
    const now = new Date().toISOString();
    const codeDiff = [
      "--- a/agent-orchestrator/orchestrator/demo_gate.py",
      "+++ b/agent-orchestrator/orchestrator/demo_gate.py",
      "@@ -1,3 +1,8 @@",
      "+def evidence_ready(manifest_hash: str, approval_hash: str) -> bool:",
      "+    return bool(manifest_hash) and manifest_hash == approval_hash",
      "+",
      " def main():",
      "-    print('todo')",
      "+    print('gate-ok')",
    ].join("\n");
    const testLog = [
      "test_evidence_ready_matches ... ok",
      "test_reject_on_hash_drift ... ok",
      "2 passed in 0.04s",
    ].join("\n");
    const review = {
      pass: true,
      issues: [],
      summary: "Diff stays inside allowlist; tests green; approval still required.",
    };
    return {
      run_id: "demo-run-001",
      status: "awaiting_approval",
      created_at: now,
      updated_at: now,
      stages: {
        report: {
          status: "passed",
          artifact_hash: shaPreview("report:demo-run-001"),
          summary: "Build a hash-locked approval gate for browser agents.",
        },
        code: {
          status: "passed",
          artifact_hash: shaPreview(codeDiff),
          files: ["agent-orchestrator/orchestrator/demo_gate.py"],
          diff: codeDiff,
        },
        test: {
          status: "passed",
          artifact_hash: shaPreview(testLog),
          exit_code: 0,
          log: testLog,
        },
        review: {
          status: "passed",
          artifact_hash: shaPreview(JSON.stringify(review)),
          verdict: review,
        },
        approve: {
          status: "pending",
          required_hash: shaPreview(codeDiff + testLog + JSON.stringify(review)),
          approved_hash: null,
          note: null,
        },
      },
    };
  }

  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  emit() {
    for (const listener of this.listeners) {
      listener(this.getState());
    }
  }

  getState() {
    return {
      site: clone(this.site),
      run: clone(this.run),
      history: clone(this.history),
      version: this.version,
      clock: new Date().toISOString(),
    };
  }

  listEvidence() {
    const stages = this.run.stages;
    return {
      run_id: this.run.run_id,
      version: this.version,
      evidence: Object.entries(stages).map(([name, stage]) => ({
        stage: name,
        status: stage.status,
        artifact_hash: stage.artifact_hash || stage.required_hash || null,
        exit_code: stage.exit_code ?? null,
        summary: stage.summary || stage.note || stage.verdict?.summary || null,
      })),
    };
  }

  getDiffSummary() {
    const code = this.run.stages.code;
    return {
      run_id: this.run.run_id,
      files: code.files,
      artifact_hash: code.artifact_hash,
      unified_diff: code.diff,
      test_exit_code: this.run.stages.test.exit_code,
      review_pass: this.run.stages.review.verdict.pass,
      approval_required_hash: this.run.stages.approve.required_hash,
      approval_status: this.run.stages.approve.status,
    };
  }

  requestApproval(note) {
    if (this.run.stages.approve.status === "approved") {
      return { ok: false, reason: "This demo run is already approved.", field: "status" };
    }
    this.run.stages.approve.status = "pending";
    this.run.stages.approve.note = String(note || "").slice(0, 240) || "Visitor asked the assistant to prepare approval.";
    this.run.status = "awaiting_approval";
    this.run.updated_at = new Date().toISOString();
    this.version += 1;
    this.emit();
    return { ok: true, result: this.listEvidence() };
  }

  approveStage(expectedHash, note) {
    const gate = this.run.stages.approve;
    if (gate.status === "approved") {
      return { ok: false, reason: "Already approved in this tab.", field: "status" };
    }
    if (!expectedHash || expectedHash !== gate.required_hash) {
      return {
        ok: false,
        reason: "Hash mismatch. Call website_get_diff_summary and pass approval_required_hash.",
        field: "expected_hash",
      };
    }
    gate.status = "approved";
    gate.approved_hash = expectedHash;
    gate.note = String(note || "").slice(0, 240) || "Approved in browser with matching evidence hash.";
    this.run.status = "approved";
    this.run.updated_at = new Date().toISOString();
    this.history.unshift({
      at: this.run.updated_at,
      action: "approve",
      hash: expectedHash,
      note: gate.note,
    });
    this.version += 1;
    this.emit();
    return { ok: true, result: this.getState() };
  }

  rejectStage(reason) {
    const gate = this.run.stages.approve;
    if (gate.status === "approved") {
      return { ok: false, reason: "Cannot reject after approval in this demo.", field: "status" };
    }
    const text = String(reason || "").trim();
    if (!text) {
      return { ok: false, reason: "A rejection reason is required.", field: "reason" };
    }
    gate.status = "rejected";
    gate.note = text.slice(0, 240);
    this.run.status = "rejected";
    this.run.updated_at = new Date().toISOString();
    this.history.unshift({
      at: this.run.updated_at,
      action: "reject",
      reason: gate.note,
    });
    this.version += 1;
    this.emit();
    return { ok: true, result: this.getState() };
  }

  resetDemo() {
    this.run = PipelineStore.seedRun();
    this.history = [];
    this.version += 1;
    this.emit();
    return { ok: true, result: this.getState() };
  }
}

export class App {
  static page = new PipelineStore();
}

function renderBoard(state) {
  const board = document.querySelector("#stage-board");
  const meta = document.querySelector("#run-meta");
  const evidence = document.querySelector("#evidence-list");
  if (!board || !meta || !evidence) {
    return;
  }
  meta.textContent = `run ${state.run.run_id} · ${state.run.status} · v${state.version}`;
  board.innerHTML = "";
  for (const name of state.site.stages) {
    const stage = state.run.stages[name];
    const card = document.createElement("article");
    card.className = `stage stage-${stage.status}`;
    card.innerHTML = `<h3>${name}</h3><p class="status">${stage.status}</p><p class="hash">${stage.artifact_hash || stage.required_hash || "—"}</p>`;
    board.appendChild(card);
  }
  const items = App.page.listEvidence().evidence;
  evidence.innerHTML = items
    .map((item) => `<li><strong>${item.stage}</strong> · ${item.status}<br><code>${item.artifact_hash || "—"}</code></li>`)
    .join("");
}

document.addEventListener("DOMContentLoaded", () => {
  const refresh = () => renderBoard(App.page.getState());
  App.page.subscribe(refresh);
  refresh();
  document.querySelector("#reset-demo")?.addEventListener("click", () => {
    App.page.resetDemo();
  });
});
