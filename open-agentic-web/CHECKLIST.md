# Open Agentic Web · 最小改造清单

对照官方 [MVP Spec 0.3](https://github.com/cognizant-ai-labs/agentic-web/blob/main/docs/worldwide_agentic_web_mvp_spec.md) 与本仓库 `open-agentic-web/` 骨架。

## 已完成（本骨架）

| 项 | 路径 / 说明 |
| --- | --- |
| 公开 manifest | `agent-manifest.json` |
| 解析后的 network | `evidence_gate.network.json` |
| 浏览器 runtime | `runtime/`（官方 nsDeploy 拷贝，勿随意改） |
| 交互 UI + BYOK 槽位 | `index.html` → `#agent-app` + settings slot |
| Site actions | `site-actions.js`（证据读取 / 审批 / 拒绝） |
| CORS 本地服务 | `node serve_site.mjs . --port 8088` |
| `.well-known` | `.well-known/nsdeploy.json`、`nsdeploy-agent.json` |
| Action bridge | `bridge/action-bridge.html` + `bridge-actions.js` |

## 下一步（参赛前必做）

1. **公网 HTTPS 部署**  
   - GitHub Actions 已配置：推送 `open-agentic-web/**` 到 `main` 即部署 Pages  
   - 预期 URL：`https://zjungang462-netizen.github.io/ai-pipeline-hackathon/`  
   - 注意：GitHub Pages **不读** `_headers`，入站 CORS 较弱；出站调用 peer（Deadline Desk / RungLab）不受影响。若要被其它站回调，再迁 Cloudflare/Netlify（已放 `_headers`）

2. **真实 BYOK 联调**  
   - DevPost 可领 Mozilla Otari 额度；或在 settings 里用 OpenRouter / 其它允许浏览器 CORS 的 OpenAI 兼容端点  
   - 录 ≤2 分钟真人演示视频（浏览器内操作 + 讲解，含一次 peer consent）

3. **Peer 互连（已接线，待公网验收）**  
   - `https://deadline-desk-agent.pages.dev`（竞赛/截止日）  
   - `https://agentic.runglab.dev`（manifest / MCP 校验）

4. **（可选）把本地 orchestrator 接成增强后端**  
   - 保持「浏览器可跑」为达标面；Python 流水线只做同源 MCP / 只读证据 API  
   - 不要把「必须起本机 dashboard」写成参赛主路径

5. **提交物料**  
   - 公网 URL、项目说明、截图、YouTube 演示链接  
   - 仓库保持开源（比赛要求作品开源；当前 GitHub 私有仓需在提交前改为 public 或另开 public 镜像）

## 差异化故事（评审口径）

- **不是**又一个聊天机器人网站  
- **是**把 AI Pipeline 的「证据哈希 + 真实测试门禁 + 人工审批」迁到 Open Agentic Web 的 site actions / irreversible confirm  
- 可延伸的 Impact 方向：给任意 agentic 站点复用的 **approval / evidence 组件**

## 本地验证

```powershell
cd D:\work\ai-pipeline-hackathon\open-agentic-web
node serve_site.mjs . --host 127.0.0.1 --port 8088
```

打开 `http://127.0.0.1:8088/`，确认看板可刷新；配置 AI key 后可对话并走 approve 确认框。
