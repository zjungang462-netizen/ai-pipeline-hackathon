# Open Agentic Web · 改造与合规验收清单

对照官方 [MVP Spec 0.3](https://github.com/cognizant-ai-labs/agentic-web/blob/main/docs/worldwide_agentic_web_mvp_spec.md) 与本仓库 `open-agentic-web/` 实现。

## 已完成（本站点结构）

| 项 | 路径 / 说明 |
| --- | --- |
| 公开 manifest | `agent-manifest.json`（`peer_policy: closed`、2 个 HTTPS peer、7 个 `actions.agentTools`） |
| 最小权限三 Agent 网络 | `evidence_gate.network.json`（`evidence_gate_assistant` 协调/peer 网关 + 只读 `evidence_auditor` + 门禁审批 `gate_approver` + 7 个 `website_*` toolbox） |
| 浏览器 runtime | `runtime/`（已同步官方最新 `skills/agentify-website/runtime/`，含 `provider-http-error.js`） |
| 首屏并行预加载 | `index.html`（33 项 `modulepreload`）+ `site.js`（静态 `import { boot }`，消除 11 跳加载竞态） |
| 交互 UI + BYOK 槽位 | `index.html` → `#agent-app` + settings slot |
| Site actions | `site-actions.js`（只读证据 / 写入待审 / 不可逆审批、拒绝、重置，全量 `additionalProperties: false`） |
| CORS 本地服务 | `node serve_site.mjs . --port 8088` |
| `.well-known` | `.well-known/nsdeploy.json`、`nsdeploy-agent.json` |
| 只读 Action bridge | `bridge/action-bridge.html` + `bridge-actions.js`（仅公开读 `published-pack`，拒写、`credentials: "omit"`） |
| 安全响应头 | `netlify.toml` / `_headers`（HSTS、`nosniff`、`Referrer-Policy`、`Permissions-Policy`、sandbox worker CSP） |

## 已验收与 Stage 1 合规检查记录（2026-12-18）

- **主站（评审提交用）**：https://evidence-gate-oaw.netlify.app/（HSTS + CORS `*` on public JSON）
- **镜像（自动随 `main` 同步）**：https://zjungang462-netizen.github.io/ai-pipeline-hackathon/
- **官方检查脚本**：`cognizant-ai-labs/agentic-web` `conformance/check_site.mjs`（2026-12-18 `main` 未修改原版）
  - **文件检查（22 项）**：`S1–S2, M1–M5, L1, N1–N12, F1, R1` 全部 **PASS**（升级为三 Agent 后彻底消除 `N5` 单 Agent `INFO`）。
  - **页面级检查（Chromium）**：修复首屏动态 `import` 竞态并部署后，`P1 page.runs`（3 个 Agent 全量实跑）、`P3 page.grounded`、`P4 page.asks`、`P5 page.partner`、`P6 page.key` 全部 **PASS**（Try 1 首访即走 Otari `api.otari.ai`）。
  - **`P2 page.model`**：不设 `CONFORMANCE_OTARI_API_KEY` 时跳过真实模型调用（`INFO`，总结果仍 `PASS`）；可在本地临时传入低额度 `CONFORMANCE_OTARI_API_KEY` 跑通真响应 `PASS`。
  - **Fake-IP 本地复跑提示**：若 Windows 开启 Clash Verge Fake-IP TUN，域名会被解析为 `198.18.x.x`，触发 `S1` 误报 `FAIL`（“on the runner's own network”）；复跑前请关闭 Fake-IP TUN 或使用真实 DNS（评审环境为真实 DNS，不受影响）。
- **核心功能验收**：
  1. **BYOK**：Otari OAuth（PKCE）已连通，Key 仅发往模型 router，不暴露于公开文件或 URL。
  2. **三 Agent 最小权限防注入隔离**：`evidence_gate_assistant` 无直接本地写工具；`evidence_auditor` 仅具备只读工具，无法触达写/不可逆/跨站能力；`gate_approver` 无原始 diff 读取与跨站权限，且 `approve_stage` 在弹窗前先做 SHA-256 哈希锁校验并拒绝批量打包确认。
  3. **审批闭环**：`approve_stage` / `reject_stage` / `reset_demo` = `irreversible`，浏览器确认后执行；拒绝后不可再批准需先重置；跨站 bridge 仅读公开证据包，不暴露访客页内私密状态。
  4. **Peer**：Deadline Desk 出站调用与 RungLab Trust Peer 均接入封闭白名单，出站前弹同意卡。
  5. **真证据包 / 双语 / 嵌入组件**：`evidence/judge-smoke.json`（离线 `verify_judge_demo` SHA-256）、页头 `中文/EN` 切换、`embed/evidence-board.js` 全量 `textContent` 防 XSS。

## 主办方评审时间线（2026-12-18 邮件）

- **1 月 11 日**：提交截止（Submissions close）。
- **1 月 11 日 – 1 月 18 日**：Stage 1 自动合规检查 + 评审打分。**主站 `https://evidence-gate-oaw.netlify.app/` 必须全程在线**。
- **1 月 18 日 – 1 月 19 日**：私下联系获奖者。
- **约 1 月 20 日**：公开宣布结果。
- **评审顺序与重点**：评委先读 **DevPost 表单**（支持关键词检索）→ 再看 **视频** → 最后测 **线上站点**；**安全与防提示词注入权重很高**，务必在表单中突出（文案见 `SUBMISSION.md`）。

## 你还差两步（无法代劳）

1. **录 ≤2 分钟真人讲解视频**（口播脚本见 `SUBMISSION.md`，禁止 AI 配音）并上传 YouTube。
2. **DevPost 提交**：把 `SUBMISSION.md` 中的 URL、三 Agent 最小权限架构、安全/防注入要点与可检索关键词完整填入表单。

## 本地验证与真模型复测命令

启动本地服务：

```powershell
cd D:\work\ai-pipeline-hackathon\open-agentic-web
node serve_site.mjs . --host 127.0.0.1 --port 8088
```

公网全量合规检查（含 `P2` 真实 Otari 模型调用，需关闭 Fake-IP TUN）：

```powershell
$env:CONFORMANCE_OTARI_API_KEY = "<你的低额度 Otari API Key>"
node conformance/check_site.mjs https://evidence-gate-oaw.netlify.app/
Remove-Item Env:CONFORMANCE_OTARI_API_KEY
```
