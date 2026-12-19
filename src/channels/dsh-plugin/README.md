# dsh-plugin-dreamskin (v{{version}})

DreamSkin Prism v5.0 原生双半体插件，适配 DeepSeek Harness (DSH NEXT 2.0.24-next ~ 2.0.28+)。

## 工作机制
- **后端半体 (`lib/main.js`)**：通过 `cordis.patch.yml` 挂载，在宿主 `webserver/index-inject` 注入首屏三层样式，并暴露同源只读路由：
  - `/dsh-plugin-dreamskin/state`（读取 `%LOCALAPPDATA%\DreamSkin\dsh\active-skin.css` 与 `active-payload.json` 含 `quotaSnapshot` 本地镜像）
  - `/dsh-plugin-dreamskin/optical.js`（本地光学与像素桌宠套件）
  - `/dsh-plugin-dreamskin/micro.js`（读取 `%LOCALAPPDATA%\DreamSkin\dsh\active-micro.js` 按需微交互片段）
  - `/dsh-plugin-dreamskin/rhine.js`（本地莱茵生命终端运行时：画布、开屏与切回动效）
  - `/dsh-plugin-dreamskin/art-scene.js`（本地 WebGL2 实时画境运行时：宣墨、星空、印象厚涂及外置自定义主题）
- **前端半体 (`lib/client.js`)**：通过 `window.__ModuleLoader__` 自动加载，按 `active-payload.json` mtime 热同步六起手模式样式、壁纸舞台、WebGL2 实时画境、通用时间轴/气泡标色、微交互片段、`--lg-*` 液态玻璃变量及流式输出 `data-prism-refraction="off"` 防卡顿护栏，免 CDP、免重启、零改动 `app.asar`。

## 安全与礼让红线
- 零外部网络请求（仅允许同源或本机回环）；
- 零读取任何会话消息、凭证文件、Cookie 或浏览器存储；
- 6×6 配额胶囊默认关闭礼让 `dsh-quota-panel`（手动开启时仅读 `active-payload.json` 的本地只读镜像）；
- 关闭通道或撤回皮肤时立即移除全部注入 DOM 与样式，恢复原生界面。
