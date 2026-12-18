/**
 * Browser-local Evidence Gate store.
 * Prefers real offline judge-smoke SHA-256 evidence; falls back to a seeded demo.
 */
function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

// Placeholder fingerprint used ONLY when the published pack cannot load. It is deliberately
// not SHA-256 shaped, so it can never be mistaken for real evidence.
function placeholderHash(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `placeholder-fnv1a-${(h >>> 0).toString(16).padStart(8, "0")}`;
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
    this.packSource = "seeded-demo";
    this.packState = "loading";
    this.run = PipelineStore.fallbackRun();
    this.history = [];
    this.listeners = new Set();
    this.ready = this.loadEvidencePack();
  }

  static fallbackRun() {
    const now = new Date().toISOString();
    const codeDiff = "fallback demo_gate.py patch";
    const testLog = "2 passed";
    const review = { pass: true, issues: [], summary: "Fallback seeded review." };
    return {
      run_id: "demo-run-001",
      status: "awaiting_approval",
      created_at: now,
      updated_at: now,
      stages: {
        report: { status: "passed", artifact_hash: placeholderHash("report"), summary: "Placeholder report (pack not loaded)." },
        code: { status: "passed", artifact_hash: placeholderHash(codeDiff), files: ["demo_gate.py"], diff: codeDiff },
        test: { status: "passed", artifact_hash: placeholderHash(testLog), exit_code: 0, log: testLog },
        review: { status: "passed", artifact_hash: placeholderHash(JSON.stringify(review)), verdict: review },
        approve: {
          status: "pending",
          required_hash: placeholderHash(codeDiff + testLog + JSON.stringify(review)),
          approved_hash: null,
          note: null,
        },
      },
    };
  }

  static fromPack(pack) {
    const stages = pack.stages || {};
    return {
      run_id: pack.run_id || "judge-smoke",
      status: pack.status || "awaiting_approval",
      created_at: pack.exported_at || new Date().toISOString(),
      updated_at: pack.exported_at || new Date().toISOString(),
      story: pack.story || "",
      stages: {
        report: stages.report,
        code: stages.code,
        test: stages.test,
        review: stages.review,
        approve: stages.approve,
      },
    };
  }

  async loadEvidencePack() {
    try {
      const url = new URL("./evidence/judge-smoke.json", import.meta.url).href;
      const res = await fetch(url, { cache: "no-store", credentials: "omit" });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const pack = await res.json();
      if (!pack?.stages?.approve?.required_hash) {
        throw new Error("Evidence pack is missing stages.approve.required_hash");
      }
      this.packSource = pack.source || "judge-smoke.json";
      this.packState = "loaded";
      this.run = PipelineStore.fromPack(pack);
      this.history = [];
      this.version = 1;
      this.emit();
      return true;
    } catch (error) {
      console.warn("Evidence pack load failed; showing placeholder demo.", error);
      this.packSource = "seeded-demo";
      this.packState = "fallback";
      this.run = PipelineStore.fallbackRun();
      this.history = [];
      this.emit();
      return false;
    }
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
      pack_source: this.packSource,
      pack_state: this.packState,
      clock: new Date().toISOString(),
    };
  }

  listEvidence() {
    const stages = this.run.stages;
    return {
      run_id: this.run.run_id,
      version: this.version,
      pack_source: this.packSource,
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
      pack_source: this.packSource,
      story: this.run.story || null,
      files: code.files,
      artifact_hash: code.artifact_hash,
      unified_diff: code.diff,
      test_exit_code: this.run.stages.test.exit_code,
      first_test_exit_code: this.run.stages.test.first_exit_code ?? null,
      review_pass: this.run.stages.review.verdict?.pass,
      approval_required_hash: this.run.stages.approve.required_hash,
      approval_status: this.run.stages.approve.status,
    };
  }

  requestApproval(note) {
    if (this.run.stages.approve.status === "approved") {
      return { ok: false, reason: "This demo run is already approved.", field: "status" };
    }
    if (this.run.stages.approve.status === "rejected") {
      return { ok: false, reason: "This run was rejected in this tab. Reset the demo to start over.", field: "status" };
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
    if (gate.status === "rejected") {
      return { ok: false, reason: "This run was rejected in this tab. Reset the demo to start over.", field: "status" };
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

  async resetDemo() {
    await this.loadEvidencePack();
    this.version += 1;
    this.emit();
    return { ok: true, result: this.getState() };
  }
}

export class App {
  static page = new PipelineStore();
}

// Only lowercase words may become CSS classes; anything else falls back to "unknown".
function cssToken(value) {
  return /^[a-z_-]{1,32}$/.test(String(value)) ? String(value) : "unknown";
}

function element(tag, text, className) {
  const el = document.createElement(tag);
  if (text !== undefined) {
    el.textContent = text;
  }
  if (className) {
    el.className = className;
  }
  return el;
}

function renderBoard(state) {
  const board = document.querySelector("#stage-board");
  const meta = document.querySelector("#run-meta");
  const evidence = document.querySelector("#evidence-list");
  const warning = document.querySelector("#pack-warning");
  if (!board || !meta || !evidence) {
    return;
  }
  if (warning) {
    warning.hidden = state.pack_state !== "fallback";
  }
  // Until the published pack answers, show no run data at all (not even placeholders).
  if (state.pack_state === "loading") {
    meta.textContent = "Loading evidence pack…";
    board.replaceChildren();
    evidence.replaceChildren();
    return;
  }
  meta.textContent = `run ${state.run.run_id} · ${state.run.status} · v${state.version} · ${state.pack_source}`;

  // Hashes and summaries are rendered as text nodes only (never innerHTML).
  board.replaceChildren();
  for (const name of state.site.stages) {
    const stage = state.run.stages[name];
    const card = element("article", undefined, `stage stage-${cssToken(stage.status)}`);
    card.append(
      element("h3", name),
      element("p", stage.status, "status"),
      element("p", stage.artifact_hash || stage.required_hash || "—", "hash"),
    );
    board.appendChild(card);
  }

  const items = App.page.listEvidence().evidence;
  evidence.replaceChildren(...items.map((item) => {
    const li = element("li");
    li.append(element("strong", item.stage), document.createTextNode(` · ${item.status}`), element("br"), element("code", item.artifact_hash || "—"));
    return li;
  }));
}

document.addEventListener("DOMContentLoaded", () => {
  const refresh = () => renderBoard(App.page.getState());
  App.page.subscribe(refresh);
  refresh();
  App.page.ready.then(refresh);
  document.querySelector("#reset-demo")?.addEventListener("click", () => {
    App.page.resetDemo();
  });
});
