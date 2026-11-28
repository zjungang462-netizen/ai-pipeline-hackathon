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

## 已验收

1. **公网 HTTPS**：https://zjungang462-netizen.github.io/ai-pipeline-hackathon/  
2. **BYOK**：Otari 已连通  
3. **审批闭环**：浏览器确认后 `approve → approved`  
4. **Peer**：Deadline Desk 出站调用成功；RungLab 校验表单已提交  
5. **真证据包**：`evidence/judge-smoke.json`（离线 `verify_judge_demo` SHA-256）  
6. **双语**：页头 `中文/EN` 切换（`i18n.js`）  
7. **可复用组件**：`embed/evidence-board.js`  
8. **CORS 配置**：`netlify.toml` + `_headers`（需你本地 `netlify login && npx netlify deploy --dir=open-agentic-web --prod`）

## 你还差两步（我无法代劳）

1. **录 ≤2 分钟真人讲解视频**（口播脚本见 `SUBMISSION.md`）并上传 YouTube  
2. **DevPost 提交**（文案与 URL 已写在 `SUBMISSION.md`）  
3. **（推荐）Netlify 部署** 以获得完整入站 CORS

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
