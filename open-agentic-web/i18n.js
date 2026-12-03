const STRINGS = {
  en: {
    brand: "Evidence Gate",
    navBoard: "Board",
    navEvidence: "Evidence",
    navAssistant: "Assistant",
    eyebrow: "Open Agentic Web · browser-local demo",
    heroTitle: "Evidence before trust.",
    heroLead:
      "A portable agent network that treats stage hashes, real test exit codes, and human approval as first-class tools — running in your browser with your own LLM key. After consent it can ask Deadline Desk and RungLab Trust Peer.",
    demoNote:
      "Demo only: no real git writes, no deploy, no payment. Product lineage: AI Pipeline agent-orchestrator v0.5.10. Board hashes come from the offline judge-smoke evidence pack.",
    boardTitle: "Pipeline board",
    reset: "Reset demo",
    evidenceTitle: "Evidence list",
    evidenceLead: "Public facts other agents may read through the action bridge once peers are linked.",
    assistantTitle: "Ask Evidence Gate",
    assistantLead:
      "Ask about stages, hashes, and the pending approval. Approve, reject, and reset each ask for your confirmation in the browser first.",
    packWarning:
      "Evidence pack failed to load. The board shows placeholder fingerprints (not SHA-256), not real judge evidence.",
    assistantNote:
      "Your messages and this page's demo data go to the LLM provider you choose below. This site does not pay for model calls.",
    connecting: "Connecting the assistant…",
    settings: "AI model settings",
    embedTitle: "Reusable embed",
    embedLead: "Other sites can drop in the evidence board widget from /embed/evidence-board.js.",
    langToggle: "中文",
  },
  zh: {
    brand: "Evidence Gate",
    navBoard: "看板",
    navEvidence: "证据",
    navAssistant: "助手",
    eyebrow: "开放智能体网络 · 浏览器本地演示",
    heroTitle: "先有证据，再给信任。",
    heroLead:
      "把阶段哈希、真实测试退出码与人工审批做成可互连的浏览器 Agent 网络；使用你自己的 LLM Key。经同意后可询问 Deadline Desk 与 RungLab Trust Peer。",
    demoNote:
      "仅演示：不写真实 git、不部署、不收款。产品血统：AI Pipeline agent-orchestrator v0.5.10。看板哈希来自离线 judge-smoke 证据包。",
    boardTitle: "流水线看板",
    reset: "重置演示",
    evidenceTitle: "证据列表",
    evidenceLead: "其它 agent 站点经 action bridge 可读的公开事实。",
    assistantTitle: "询问 Evidence Gate",
    assistantLead: "可询问阶段、哈希与待审批项。批准、拒绝、重置都会先弹出浏览器确认。",
    packWarning: "证据包加载失败：看板显示的是占位指纹（非 SHA-256），不是真实评审证据。",
    assistantNote: "消息与本页演示数据会发往你选择的 LLM 提供商。本站不代付模型费用。",
    connecting: "正在连接助手…",
    settings: "AI 模型设置",
    embedTitle: "可复用嵌入组件",
    embedLead: "其它站点可引入 /embed/evidence-board.js 嵌入证据看板。",
    langToggle: "EN",
  },
};

export class I18n {
  static key = "evidence-gate-lang";

  static current() {
    return localStorage.getItem(I18n.key) === "zh" ? "zh" : "en";
  }

  static t(id) {
    const pack = STRINGS[I18n.current()] || STRINGS.en;
    return pack[id] || STRINGS.en[id] || id;
  }

  static toggle() {
    localStorage.setItem(I18n.key, I18n.current() === "zh" ? "en" : "zh");
    I18n.apply();
  }

  static apply() {
    document.documentElement.lang = I18n.current() === "zh" ? "zh-CN" : "en";
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const id = el.getAttribute("data-i18n");
      if (id) {
        el.textContent = I18n.t(id);
      }
    });
  }
}

document.addEventListener("DOMContentLoaded", () => {
  I18n.apply();
  document.querySelector("#lang-toggle")?.addEventListener("click", () => I18n.toggle());
});
