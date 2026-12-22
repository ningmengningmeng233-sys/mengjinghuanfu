/**
 * DreamSkin Prism — 高性能 DOM 汉化引擎（融合 antigravity-codex-theme 60-i18n-engine.js 真源码）
 * 特性：无原型词典 + 4,255 条内置中文词典 + WeakMap O(1) 原位翻译/无损还原 + 80+ 动态正则首字符分流
 *     + 上下文消歧 + title/placeholder/aria-label 属性翻译 + MutationObserver rAF 批处理
 */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.__dsI18nEngine = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var BUILTIN_DICT = {"New Conversation":"新建对话","Conversation History":"历史对话","Pinned Conversations":"置顶对话","Automations":"自动化任务","Customizations":"技能与自定义","Projects":"项目管理","CLI Project":"CLI 项目","No conversations yet":"暂无对话记录","Settings":"系统设置","Open IDE":"打开 IDE","Load older messages":"加载更早消息","Conversation Log":"会话日志","Overview":"概览","Review":"代码审查","Subagents":"子智能体","Background Tasks":"后台任务","Artifacts":"交付工件","Files Changed":"文件变更","Terminals":"终端会话","Proceed":"确认执行","Cancel":"取消","Reject":"拒绝","Copy":"复制","Retry":"重试","Submit":"提交","Save":"保存","Done":"完成","Running":"运行中","Completed":"已完成","Failed":"失败","See all":"查看全部","Show All":"显示全部","Open":"打开","Close":"关闭","Edit":"编辑","Recommended":"推荐","Sign Out":"退出登录","Provide Feedback":"提供反馈","Give Feedback":"反馈建议","Font":"字体设置","Bug Report":"错误反馈 (Bug)","Feature Request":"新功能建议","General":"常规设置","Application":"应用配置","Appearance":"外观界面","Models":"模型配置","Conversations":"对话管理","Shortcuts":"快捷键","Keyboard shortcuts":"键盘快捷键","Account":"用户账号","Execution":"执行策略","Queued Messages":"排队消息","Global Permissions":"全局权限","Permissions":"权限","This Computer":"本机","Remote":"远程","Configure what the agent can do in local and remote conversations.":"配置智能体在本地与远程对话中的操作权限。","Configure what the agent can do in local and remote conversations":"配置智能体在本地与远程对话中的操作权限","Controls permissions for remote conversations.":"控制智能体在远程对话中的操作权限。","Controls permissions for remote conversations":"控制智能体在远程对话中的操作权限","Network Permissions":"网络权限","Terminal & Tooling Permissions":"终端与工具权限","Terminal & Tooling":"终端与工具","Tool Permissions":"工具权限","Network Access Rules":"网络访问规则","Agent Behavior":"智能体行为","Plan Review Policy":"计划审查策略","Browser":"内置浏览器","Browser Javascript Execution Policy":"浏览器 JS 执行策略","Browser Actuation Rules":"浏览器操作规则","Chat Settings":"聊天设置","Editor Settings":"编辑器设置","Marketplace":"插件市场","Token Usage":"Token 用量","Skills":"技能列表","Plugins":"扩展插件","Remote Control":"远程控制","Notifications":"系统通知","Advanced Settings":"高级设置","Developer":"开发者模式","Permission Preset":"权限预设","Turbo":"全自动放行 (Turbo)","Auto":"自动判断 (Auto)","Auto (Preview)":"自动模式 (Auto Preview)","Strict":"严格模式 (Strict)","Always Proceed":"直接执行 (Always Proceed)","Request Review":"请求审查 (Request Review)","Require Review":"请求审查 (Require Review)","Use Global Settings":"使用全局设置","Deny":"拒绝 (Deny)","Allow":"允许 (Allow)","Ask":"询问 (Ask)","Send Immediately":"立即发送","Queue":"排队等待","Default":"默认","Every command requires approval.":"每项命令均需经过用户批准。","Every command requires approval":"每项命令均需经过用户批准","Ask before sensitive operations.":"执行敏感操作前进行确认。","Ask before sensitive operations":"执行敏感操作前进行确认","Run all commands without restrictions.":"不受限制地直接执行所有命令。","Run all commands without restrictions":"不受限制地直接执行所有命令","Automatically decide if commands run.":"自动判断是否直接执行命令。","Automatically decide if commands run":"自动判断是否直接执行命令","Delete All Remote Agents Data":"删除所有远程智能体数据","Permanently delete your remote conversations, projects, scheduled tasks, connected plugins and settings. Data in the desktop app and your Google account are not affected.":"永久删除您的远程对话、项目、定时自动化任务、已连接插件及设置。桌面客户端及 Google 账户中的数据不受影响。","Work with local agents from another device.":"允许从其他设备连接并协同本地智能体。","Only stored on your machine.":"仅保存在您的本地设备上。","Configure GitHub access policies.":"配置 GitHub 访问授权策略。","Outside of folders file access policy":"工作目录外文件访问策略","Configures how the agent tries to access files outside of its working folders.":"配置智能体尝试访问其工作目录以外文件时的行为策略。","Terminal Command Auto Execution":"终端命令自动执行策略","Controls whether terminal commands require your approval before running.":"控制终端命令在运行前是否需要您的批准。","New Conversation Button":"新建对话按钮默认工作区","Which workspace the New Conversation button and keyboard shortcut start you in.":"“新建对话”按钮及快捷键默认开启的工作区。","Manage Hooks":"管理生命周期钩子","Configure hooks that run on agent lifecycle events.":"配置在智能体生命周期事件中触发的 Hooks 脚本。","Command Setup Script":"命令前置初始化脚本","A shell setup script run before every command the agent executes in this project. Overrides the global script.":"智能体在此项目中执行每条命令前运行的 Shell 初始化脚本。将覆盖全局脚本。","Folders these agents can access.":"这些智能体可以访问的文件夹。","Access grants":"访问授权","Commands and files these agents can use.":"这些智能体可以使用的命令与文件权限。","Strong":"高对比度","Default Light":"默认浅色","Default Dark":"默认深色","Light Theme":"浅色主题","Dark Theme":"深色主题","Theme":"主题模式","Contrast":"对比度","Background":"背景色","Foreground":"前景色","Accent":"强调色","Verbose Agent Chat":"显示详细思考过程","Conversation Width":"对话显示宽度","Narrow":"居中紧凑","Wide":"宽版居中","Prevent Sleep":"防止电脑休眠","Keep In Menu Bar":"保持在系统菜单栏","Enable Remote Control":"启用远程控制","Open System Preferences":"打开系统设置","Toggle Sidebar":"切换侧边栏","Toggle Auxiliary Pane":"切换辅助看板","Toggle Terminal":"切换终端面板","Model Credits":"模型点数","Enable AI Credit Overages":"启用 AI 点数超额抵扣","Model Quota":"模型配额","Gemini Models":"Gemini 模型","Claude and GPT models":"Claude 与 GPT 模型","Gemini 4 Argon Weekly Limit":"Gemini 4 Argon 每周限额","Weekly Limit Remaining":"每周剩余配额","Five Hour Limit Remaining":"5 小时剩余配额","When toggled on, Antigravity will use your AI credits to fulfill model requests once you're out of model quota. Antigravity will always use your model quota first before using AI credits.":"开启后，当模型配额耗尽时，Antigravity 将使用您的 AI 点数来满足模型调用需求。Antigravity 始终优先消耗模型配额，然后再使用 AI 点数。","Refresh quota and credits data":"刷新配额与点数数据","Archive This Conversation":"归档当前会话","Toggle Maximize Auxiliary Pane":"最大化/还原辅助看板","Toggle Overview Panel":"切换概览面板","Configure agent execution, queued message delivery, and permissions.":"配置智能体执行策略、排队消息发送及权限。","Configure when follow-up messages are sent.":"配置后续追加消息的发送时机。","Configure global allowed and denied resource permissions.":"配置全局允许与拒绝的系统资源访问权限。","Learn more.":"了解更多。","Learn more":"了解更多","Controls the actions the agent can take.":"控制智能体可直接采取的系统操作范围。","Modify permissions for file, terminal, and MCP tools.":"配置针对文件系统、终端和 MCP 工具的具体权限。","Inherit Global":"继承全局 (Inherit Global)","Folders":"项目目录","Add Folder":"添加目录","+ Add Folder":"+ 添加目录","Permission Settings":"权限设置","Also includes":"还将一并应用","when working in this project.":"。","File Access Rules":"文件访问规则","Configure allowed and denied paths for file reads and writes.":"配置文件读取与写入的允许和拒绝路径。","Configure allowed and denied URLs for reading.":"配置允许与拒绝读取的 URL 规则。","Terminal Commands":"终端命令","Configure allowed terminal commands.":"配置允许智能体执行的终端命令。","Danger Zone":"危险区域","Delete Project":"删除项目","Permanently delete":"永久删除","Configure link opening and built-in browser preferences.":"配置链接打开方式与内置浏览器偏好设置。","Download Location":"下载位置","Folder where files downloaded in the built-in browser are saved.":"内置浏览器中下载文件的保存目录。","Browsing History":"浏览记录","Clear visited URLs and autocomplete suggestions from the built-in browser.":"清除内置浏览器中访问过的网址及自动补全建议。","Clear":"清除","Change...":"更改...","Change…":"更改…","Change":"更改","Browser Subagent":"浏览器子智能体","Whether the agent asks you to review its documents.":"控制智能体在生成文档时是否请求您进行审查。","Type":"类型","and select":"并选择","to have the agent generate a plan.":"让智能体生成计划。","Configure the browser subagent. It requires":"配置内置浏览器子智能体。需要安装","to be installed. The browser subagent can be invoked by typing /browser in the conversation input box.":"。可以在对话输入框中键入 /browser 调出浏览器子智能体。","to be installed.":"。","The browser subagent can be invoked by typing /browser in the conversation input box.":"可以在对话输入框中键入 /browser 调出浏览器子智能体。","Controls whether the agent can run custom JavaScript to automate complex browser actions.":"控制智能体是否可以运行自定义 JavaScript 以自动化复杂的浏览器操作。","Configure allowed and denied URLs for browser actuation.":"配置允许和拒绝进行浏览器交互操作的 URL 规则。","Voice":"音色","The voice used in Voice mode. Powered by Gemini Live.":"语音模式下使用的声音。由 Gemini Live 驱动。","Microphone":"麦克风","Input device for voice mode and dictation.":"语音模式与语音听写所使用的输入设备。","System default":"系统默认","How loud Antigravity's voice is.":"Antigravity 语音播放的音量大小。","Manage Antigravity Insiders app settings.":"管理 Antigravity Insiders 应用程序设置。","Manage Antigravity app settings.":"管理 Antigravity 应用程序设置。","Chat":"对话","Conversation Steps":"对话执行步骤","Choose how much detail is shown during a conversation.":"选择对话过程中展示的执行细节丰富程度。","Verbose":"详细 (Verbose)","Rename":"重命名","Pin":"固定","Unpin":"取消固定","Archive":"归档","Unarchive":"取消归档","Split":"分屏","Split Right":"向右分屏","Split Left":"向左分屏","Split Up":"向上分屏","Split Down":"向下分屏","Replace with New":"替换为新对话","Close Tab":"关闭标签页","Close Other Tabs":"关闭其他标签页","Close Tabs to the Right":"关闭右侧标签页","Prevent the computer from sleeping while the app is running.":"在应用运行期间阻止系统进入休眠状态。","Keep the app accessible from the menu bar and running in the background when all windows are closed.":"在所有窗口关闭后保持应用在后台运行，并可通过菜单栏快捷访问。","Notification Settings":"通知设置","To modify notification settings, open your operating system's system preferences.":"如需修改通知设置，请前往操作系统的系统设置进行配置。","Version":"版本信息","App version":"客户端版本","MCP Tools":"MCP 工具","Configure external tools via Model Context Protocol.":"通过模型上下文协议 (Model Context Protocol) 配置外部工具。","Not in Project":"未关联项目","Rules":"项目规则","Other Customizations":"其他自定义项","Delete":"删除","Project":"项目","including":"及","Global":"全局","Preset":"预设方案","Choose the experience that fits how you work.":"选择适合您工作方式的界面体验。","Choose between the Default and Project 4K experience.":"在默认体验与 Project 4K 体验之间进行切换。","Configure editor-specific behaviors and shortcuts.":"配置编辑器专属行为与快捷键。","Marketplace Item URL":"插件市场项目链接","Marketplace Gallery URL":"插件市场画廊链接","Selection Actions":"划词操作","Show Selection Actions":"显示划词操作","Show \"Edit\" and \"Chat\" buttons when selecting text in the editor.":"在编辑器中划选文本时显示“编辑”和“对话”按钮。","To modify editor settings, open Settings within the editor window.":"如需修改编辑器设置，请在编辑器窗口内打开“设置”。","Open Editor Settings":"打开编辑器设置","Tab":"Tab 补全","Configure tab completion, suggestions, and navigation behavior.":"配置 Tab 补全、代码建议及导航行为。","Configure default behaviors, skills, and MCP servers.":"配置默认行为、技能及 MCP 服务器。","Build With Google Plugins":"Build With Google 官方插件","Browse and enable plugins from the Build With Google catalog.":"浏览并启用来自 Build With Google 目录的扩展插件。","Customize":"自定义","Keyboard shortcuts for quick navigation and control.":"用于快速导航与全局控制的键盘快捷键。","Open Conversation Picker":"打开对话选择器","Open File Search":"打开文件搜索","Focus Input":"聚焦输入框","Navigation":"导航","File Picker":"文件选择器","Select Previous Conversation":"切换到上一个对话","Select Next Conversation":"切换到下一个对话","Previous Pane Tab":"上一个面板标签页","Next Pane Tab":"下一个面板标签页","Open Settings":"打开系统设置","Conversation":"对话","Toggle Model Selector":"切换模型选择器","Toggle Voice Recording":"切换语音输入录制","Find in Pane":"在面板中查找","Add to Chat/Quote":"添加至对话/引用","Layout Controls":"界面布局控制","Models & Usage":"模型与用量","Manage your model quota and credits.":"管理您的模型配额与额度。","Plan":"计划","Email":"电子邮箱","Terms of Service":"服务条款","By using this app, you agree to its":"使用此应用即表示您同意其","Regroup Google3 Chats":"重新分组 Google3 会话","Google3 chats will be regrouped into their workspaces in the sidebar.":"Google3 对话将重新归类至侧边栏对应的各工作区中。","Feedback Type":"反馈类型","Auth and Billing":"认证与计费","Remote Control Issue":"远程控制问题","General Feedback":"常规反馈","Description":"详细描述","Steps to reproduce the issue":"复现步骤","Expected behavior":"预期行为","Actual behavior":"实际行为","Any error messages":"任何错误信息","Any relevant information":"其他相关信息","Steps to Reproduce":"复现步骤","Attach a screenshot (optional)":"附加屏幕截图（可选）","Attach Antigravity server logs":"附加 Antigravity 服务端日志","Visit":"访问","Legal Help":"法律援助","to ask for content changes for legal reasons.":"以出于法律原因申请内容变更。","Configure the agent's visual theme and display preferences.":"配置智能体的视觉主题与界面显示偏好。","Display and preserve intermediate thinking steps.":"显示并保留详细的中间思考过程。","Configure the maximum width of the conversation panel.":"配置对话主界面的最大显示宽度。","Manage project folders, agent settings, and permissions.":"管理项目目录、智能体设置及权限。","Manage your plan, credentials, and general preferences.":"管理您的订阅方案、凭证及常规偏好。","Enable Telemetry":"启用遥测数据上报","When toggled on, Antigravity collects usage data to help Google enhance performance and features.":"开启后，Antigravity 将收集匿名使用数据以帮助 Google 改进性能与功能。","Marketing Emails":"产品推广邮件","Receive product updates, tips, and promotions from Google Antigravity via email.":"通过电子邮件接收 Google Antigravity 的产品更新、使用技巧和优惠信息。","Your Plan:":"当前套餐：","You can upgrade to a Google AI Ultra plan to receive higher rate limits.":"您可以升级到 Google AI Ultra 方案以获得更高的配额速率限制。","Upgrade":"升级方案","Ask anything, @ to mention, / for actions":"向智能体提问，键入 @ 引用上下文，键入 / 调出快捷操作","Running commands":"正在执行命令","Add Context":"添加上下文","Files":"文件","Folder":"文件夹","Mentions":"提及引用 (@)","Actions":"操作","Screen Recording":"屏幕录制","Drive":"Google 云端硬盘","Log in":"登录","Set up":"配置","Record voice memo":"录制语音输入","Send message":"发送消息","Manage your notification preferences.":"管理您的系统通知与提示音偏好设置。","Enable Notifications for Agent":"启用智能体系统通知","Show system notifications when your action is needed or the agent finishes.":"当需要您操作或智能体完成任务时显示系统通知。","Sound":"提示音","Enable Sounds for Agent":"启用智能体提示音","Play a sound when your action is needed or the agent finishes.":"当需要您操作或智能体完成任务时播放提示音。","Volume":"提示音量","Set the volume of agent sounds.":"调节智能体提示音的音量大小。","Chime volume":"提示音音量","The breakdown below shows token usage from customizations like rules, skills, and MCP. If a budget is exceeded, large rules are demoted to path pointers and large customizations are excluded automatically.":"下方明细展示了规则、技能及 MCP 等自定义项的 Token 占用情况。若超出预算上限，体积较大的规则将自动降级为路径指针，过大的自定义项将被自动排除。","Customization token budget exceeded. Large customizations are excluded from context.":"已超出自定义项 Token 预算上限，体积较大的自定义项已自动从上下文中排除。","Rules and customization token budgets exceeded. Large rules are demoted to path pointers and large customizations are excluded from context.":"已超出规则与自定义项 Token 预算上限，较大规则已降级为路径指针，较大自定义项已从上下文中排除。","Rules token budget exceeded. Large rules are demoted to path pointers.":"已超出规则 Token 预算上限，体积较大的规则已自动降级为路径指针。","There are no customizations enabled.":"当前未启用任何自定义项。","Loading token usage...":"正在加载 Token 占用数据...","No token data available.":"暂无可用的 Token 占用数据。","Loading workspace customizations...":"正在加载工作区自定义项...","Hide breakdown":"收起明细","Hide breakdowns":"收起明细","Hide tools":"收起工具","Excluded":"已排除","Demoted":"已降级","Default Customizations":"默认自定义项","Include Jetski Default Customizations":"包含内置默认自定义项","Include default customizations, such as default skills.":"包含系统内置的默认自定义项（如默认技能等）。","Customize Global Skills":"管理全局技能","Custom Agents":"自定义智能体","MCP Servers":"MCP 服务器","Copy Path":"复制路径","Path copied!":"路径已复制！","Delete agent":"删除智能体","Delete plugin":"删除插件","Workspace":"工作区","Local":"本地","Context Menus":"右键快捷菜单","Custom Context Menus":"自定义右键菜单","Replace the default browser right-click menu with quick actions.":"使用快捷操作菜单替换默认的浏览器右键菜单。","Markdown Artifact Width":"Markdown 交付工件显示宽度","Configure the default width of markdown artifacts.":"配置 Markdown 交付工件的默认显示宽度。","Fill":"铺满全宽","Open Links In":"默认打开链接方式","Choose where links open by default when clicked.":"选择点击链接时的默认打开位置。","Side Panel":"右侧边栏","Built-in Browser":"内置浏览器","New Tab":"新标签页","External Browser":"系统外部浏览器","Enable Browser Tools":"启用浏览器工具","Let the agent use browser tools to open URLs, read web pages, and interact with browser content. This gives the agent access to important (and often critical) knowledge and methods of validation, but any browser integration does increase exposure to external malicious parties for security exploits.":"允许智能体使用浏览器工具打开网址、读取网页并与页面内容交互。这能让智能体获取重要知识并完成验证，但接入浏览器也会增加遭受外部恶意内容攻击的风险。","Disabled":"已禁用","Block all browser JavaScript execution.":"禁止执行任何浏览器端 JavaScript 脚本。","Prompt for approval before running browser scripts.":"在运行浏览器脚本前请求您的批准。","Allow full browser script execution without prompting.":"允许直接执行所有浏览器脚本，无需每次询问。","Advanced":"高级选项","Chrome Binary Path":"Chrome 可执行文件路径","Path to the Chrome/Chromium executable. Leave empty for auto-detection.":"Chrome/Chromium 可执行文件的绝对路径，留空则自动检测。","Browser User Profile Path":"浏览器用户配置目录路径","Custom path for the browser user profile directory. Leave empty for default (~/.gemini/antigravity-browser-profile).":"浏览器用户数据目录的自定义路径，留空则使用默认路径 (~/.gemini/antigravity-browser-profile)。","Browser CDP Port":"浏览器 CDP 调试端口","Port number for Chrome DevTools Protocol remote debugging. Leave empty for default (9222).":"Chrome DevTools Protocol 远程调试端口号，留空则使用默认值 (9222)。","Updater":"软件更新","Automatic Check for Updates":"自动检查更新","Automatically prompt you to restart the app when a new update is available. When disabled, you can check for updates manually from the app menu.":"当有新版本可用时自动提示重启应用进行更新；关闭后仍可通过应用菜单手动检查更新。","Manage your conversations from the companion website.":"通过配套网页端远程管理您的本地会话。","Nickname":"设备昵称","A nickname for identifying this application in the companion website. Changing this will restart the connection.":"用于在配套网页端识别此客户端的设备昵称，修改后将重新建立连接。","Inline Actions":"行内快捷操作卡片","Show a floating notification card when background conversations need your input. Answer questions, approve commands, and grant permissions without leaving your current conversation. Share feedback at go/inline-actions-feedback.":"当后台会话需要您输入时显示浮动通知卡片，无需离开当前会话即可回答问题、批准命令或授予权限。","Autonomous Mode":"全自主运行模式 (Autonomous)","Adds an Autonomous Mode switch to the modes dropdown below the input box. Turns sent with it on run non-interactively: the agent does not ask questions or request new permissions.":"在输入框下方的模式菜单中增加“全自主模式”开关。开启后发送的轮次将以非交互方式运行：智能体不会向您提问或请求新的权限。","Allow List Terminal Commands":"终端命令白名单 (Allow List)","Deny List Terminal Commands":"终端命令黑名单 (Deny List)","Proceed in Sandbox":"沙盒内自动执行","Enable Terminal Sandbox":"启用终端沙盒隔离","Run terminal commands with sandbox restrictions.":"在沙盒安全限制下运行终端命令。","Sandbox Allow Network":"允许沙盒访问网络","Allow sandboxed commands to make network requests.":"允许在沙盒内运行的终端命令发起网络请求。","A shell setup script run before every command the agent executes.":"智能体在执行每条终端命令前自动运行的 Shell 环境初始化脚本。","Agent Non-Workspace File Access":"允许访问工作区外文件","Allow the agent to automatically view and edit files outside the current workspace. Use with caution: this gives the agent access to additional potentially-relevant information, but also allows the agent to access credential files, secrets, and other files outside of the workspace that could be targeted in prompt injection attacks or other exploits by malicious actors.":"允许智能体自动查看和编辑当前工作区目录以外的文件。请谨慎开启：这虽能提供更多参考信息，但也可能让智能体接触到工作区外的凭证或密钥文件。","Strict Mode":"严格安全模式 (Strict Mode)","Enforce settings that prevent the agent from autonomously running targeted exploits and require human review for all agent actions. Visit antigravity.google/docs/strict-mode for details.":"强制启用安全限制，防止智能体自主运行高风险操作，并要求所有智能体动作均经过人工审查。","Review Policy":"交付工件审查策略","Specifies the agent's behavior when asking for review on artifacts, which are documents it creates to enable a richer conversation experience.":"指定智能体在创建文档类交付工件时请求人工审查的策略。","Always Ask":"始终询问 (Always Ask)","The agent always asks for review.":"智能体始终请求人工审查。","Agent always asks for review.":"智能体始终请求人工审查。","See Activity":"查看消费明细","Get More AI Credits":"获取更多 AI 点数","Back":"返回","Configure link opening and built-in browser preferences":"配置链接打开方式与内置浏览器偏好设置","Folder where files downloaded in the built-in browser are saved":"内置浏览器中下载文件的保存目录","Clear visited URLs and autocomplete suggestions from the built-in browser":"清除内置浏览器中访问过的网址及自动补全建议","Voice Mode":"语音模式","The voice used in Voice mode. Powered by Gemini Live":"语音模式下使用的声音。由 Gemini Live 驱动","Input device for voice mode and dictation":"语音模式与语音听写所使用的输入设备","How loud Antigravity's voice is":"Antigravity 语音播放的音量大小","Manage Antigravity Insiders app settings":"管理 Antigravity Insiders 应用程序设置","Manage Antigravity app settings":"管理 Antigravity 应用程序设置","Choose how much detail is shown during a conversation":"选择对话过程中展示的执行细节丰富程度","Remote Agents Data":"远程智能体数据","Delete All Data":"删除所有数据","Toggle Side Panel":"切换侧边面板","Toggle Maximize Side Panel":"最大化/还原侧边面板","Zoom In":"放大","Zoom Out":"缩小","Reset Zoom":"重置缩放","You can upgrade to a higher Google AI Ultra plan to receive the highest rate limits.":"您可以升级到更高的 Google AI Ultra 方案以获取最高速率配额。","Developer-only tools. These settings are stored locally in this browser and do not affect other users.":"仅限开发者使用的调试工具。这些设置仅保存在本地浏览器中，不会影响其他用户。","Select a branch":"选择分支","Select a branch...":"选择分支...","Select Branch":"选择分支","Select Branch...":"选择分支...","Branch, current: Select branch":"分支，当前：选择分支","Current branch":"当前分支","Main branch":"主分支","Switch branch":"切换分支","Create branch":"创建分支","No branch":"无分支","Branch":"分支","Branches":"分支列表","Select project":"选择项目","Select workspace":"选择工作区","No Project":"未关联项目","No workspace":"未关联工作区","Interface Layout":"界面布局模式","Knowledge Work":"知识工作","Simplified interface for research, writing, and everyday tasks.":"面向研究、写作与日常任务的精简界面。","Simplified interface for research, writing, and everyday tasks":"面向研究、写作与日常任务的精简界面","Software Engineering":"软件工程","Full interface for coding, developer tools, and managing agents.":"面向编码、开发者工具与智能体管理的完整界面。","Full interface for coding, developer tools, and managing agents":"面向编码、开发者工具与智能体管理的完整界面","Project 4K":"知识工作 (Project 4K)","Project 4K interface without developer tooling.":"去除开发者工具栏的精简知识工作界面。","Project 4K interface without developer tooling":"去除开发者工具栏的精简知识工作界面","The full developer experience.":"完整的开发者体验。","The full developer experience":"完整的开发者体验","Configure built-in browser, link opening, and browser subagent preferences.":"配置内置浏览器、链接打开方式与浏览器子智能体偏好设置。","Configure built-in browser, link opening, and browser subagent preferences":"配置内置浏览器、链接打开方式与浏览器子智能体偏好设置","Configure allowed and denied URLs for the browser subagent (invoked with /browser). Requires":"配置浏览器子智能体（通过 /browser 调用）允许或拒绝访问的网址。需要安装","Configure allowed and denied URLs for the browser subagent. It runs in the built-in browser, so no separate browser install is needed.":"配置浏览器子智能体允许或拒绝访问的网址。它在内置浏览器中运行，无需额外安装独立浏览器。","Configure allowed and denied URLs for the browser subagent. It runs in the built-in browser, so no separate browser install is needed":"配置浏览器子智能体允许或拒绝访问的网址。它在内置浏览器中运行，无需额外安装独立浏览器","Side Panel Preview":"侧边栏预览","Developer-only tools. These settings do not affect other users.":"仅限开发者使用的调试工具。这些设置不会影响其他用户。","Developer-only tools. These settings do not affect other users":"仅限开发者使用的调试工具。这些设置不会影响其他用户","Workspace Settings":"工作区设置","Configure workspace-specific permissions, resources, and customizations.":"配置当前工作区专属的权限、资源与自定义扩展。","Configure workspace-specific permissions, resources, and customizations":"配置当前工作区专属的权限、资源与自定义扩展","No project selected or project management not available.":"未选择项目，或当前不支持项目管理。","Context and Quota Indicator":"上下文与配额指示器","Show how full the context window is next to the send button. Click it for a breakdown and to see your model quota.":"在发送按钮旁显示上下文窗口占用率。点击可查看明细与模型配额。","Show how full the context window is next to the send button. Click it for a breakdown and to see your model quota":"在发送按钮旁显示上下文窗口占用率。点击可查看明细与模型配额","The voice Jetski speaks with.":"智能体播报时使用的声音。","Not set":"未设置","How loud Jetski's voice is.":"智能体语音播放的音量大小。","Voice volume":"语音音量","Save audio recordings":"保存音频录音","Recordings":"录音记录","No recordings":"暂无录音","Delete all":"全部删除","Delete all recordings?":"删除全部录音？","Local Permissions":"本地权限","Remote Permissions":"远程权限","Permission Details":"权限明细","Security Preset":"安全预设","Inherits your Global Permissions when working in this project.":"在此项目中工作时继承您的全局权限设置。","Inherits your Global Permissions when working in these conversations.":"在这些会话中工作时继承您的全局权限设置。","Custom":"自定义","Manually customize individual settings.":"手动自定义各项详细权限设置。","Full machine":"整机访问","Machine":"整机","Turbo mode":"全自动放行 (Turbo)","Requires manual review for all terminal commands and file accesses outside of the working folders.":"所有终端命令以及工作目录外的文件访问均需手动审阅。","All terminal commands require review. The agent can read or write to any file in the machine.":"所有终端命令均需审阅；智能体可读写本机任意文件。","Disables all safety barriers for maximal iteration velocity.":"关闭所有安全拦截以获得最高迭代速度。","Modify permissions for file and terminal tools.":"修改文件与终端工具的访问权限。","File Permissions":"文件权限","File Reads":"文件读取","Allow/deny agent read access to specific files or directories.":"允许或拒绝智能体读取特定文件或目录。","File Writes":"文件写入","Allow/deny agent write access to specific files or directories.":"允许或拒绝智能体写入特定文件或目录。","Read URLs":"读取网址","Allow/deny agent read access to specific URLs or domains.":"允许或拒绝智能体读取特定网址或域名。","Allow/deny specific terminal commands.":"允许或拒绝执行特定终端命令。","Commands Outside Sandbox":"沙盒外命令","Configure allowed commands outside the sandbox.":"配置允许在沙盒外执行的命令。","Allow/deny agent command execution outside the sandbox.":"允许或拒绝智能体在沙盒外执行命令。","External tools the agent can call via Model Context Protocol.":"智能体可通过模型上下文协议 (MCP) 调用的外部工具。","New Workspace":"新建工作区","Create a new workspace from your first message.":"根据您的首条消息创建新工作区。","Start without a workspace, for general questions.":"不关联工作区直接开始，适合日常通用问答。","Last Workspace":"上次使用的工作区","Reuse your last workspace.":"继续使用您上一次所在的工作区。","Fork conversation in this folder":"在此文件夹中分叉会话","Keeps working in this folder. Nothing is copied.":"继续在当前文件夹中工作，不会复制任何文件。","Rewinds the conversation only. Files in this folder stay as they are now.":"仅回溯对话历史，当前文件夹中的文件保持现状不变。","Waiting for your approval":"等待您的批准","Working":"正在工作","Thinking":"正在思考","Exploring":"正在探索","Running command":"正在运行命令","Editing":"正在编辑","Reading":"正在读取","Listing":"正在列出","Searching":"正在搜索","Explored":"已探索","Explored file":"已探索文件","Explored files":"已探索文件","Explored artifact":"已探索交付工件","Explored artifacts":"已探索交付工件","Ran command":"已运行命令","Ran commands":"已运行命令","Edited file":"已编辑文件","Edited files":"已编辑文件","Edited artifact":"已编辑交付工件","Edited artifacts":"已编辑交付工件","Customize Sections":"自定义显示模块","Goals":"目标","Documents":"文档","Links":"链接","Modified Files":"修改的文件","Uploads":"上传文件","Side Questions":"旁路提问","Extensions":"扩展","Data Science & Analytics":"数据科学与分析","Product Management":"产品管理","Marketing & Content":"市场营销与内容创作","General Productivity":"日常通用办公","Google Workspace":"Google Workspace 办公套件","Connect to Google Workspace, including Docs, Sheets, Slides, Drive, and Calendar.":"连接 Google Workspace，包括 Docs、Sheets、Slides、Drive 与 Calendar。","Build with Google":"使用 Google 技术构建","Build on Google's developer platforms, including Android, Chrome, Gemini, and Google Cloud.":"基于 Google 开发者平台构建，包括 Android、Chrome、Gemini 与 Google Cloud。","Design, Creative & Media":"设计、创意与媒体","Design, creative, and media tools.":"设计、创意与多媒体工具。","Productivity & Project Management":"效率工具与项目管理","Plan work, track issues, sign documents, and manage your notes and files.":"规划工作、追踪问题、签署文档并管理您的笔记与文件。","Cloud Hosting & Deployment":"云托管与部署","Deploy and host your apps, sites, and their backends.":"部署与托管您的应用、网站及后端服务。","Developer Tools":"开发者工具","APIs, services, and tools to build, test, secure, and run your apps.":"用于构建、测试、加固与运行应用的 API、服务与工具。","Business":"商业与企业服务","Payments, CRM, accounting, data, identity, customer support, marketing, and workflow automation.":"涵盖支付、CRM、财务、数据、身份认证、客户支持、营销与工作流自动化。","More Plugins":"更多插件","Explore other marketplace customizations":"探索插件市场中的更多自定义扩展","Explored file and artifact":"已探索文件与交付工件","Explored files and artifact":"已探索文件与交付工件","Explored file and artifacts":"已探索文件与交付工件","Explored files and artifacts":"已探索文件与交付工件","Edited":"已编辑","Edited file and artifact":"已编辑文件与交付工件","Edited files and artifact":"已编辑文件与交付工件","Edited file and artifacts":"已编辑文件与交付工件","Edited files and artifacts":"已编辑文件与交付工件","Running processes are killed. This cannot be undone.":"正在运行的进程将被终止，此操作无法撤销。","Running (Dev only)":"运行中（仅限开发）","See less":"收起","Show less":"收起","Cancelled":"已取消","Empty log":"日志为空","All Workspaces":"所有工作区","Google3 Configuration":"Google3 配置","No resources added yet.":"暂未添加任何资源。","No folders added yet.":"暂未添加任何目录。","Copy version details":"复制版本详情","Copied version details":"已复制版本详情","Copied to clipboard":"已复制到剪贴板","Invalid Media":"无效的媒体文件","Error fetching MCP prompt":"获取 MCP 提示词失败","Removing the message from the queue…":"正在从队列中移除该消息…","This chat is archived.":"此对话已归档。","Restore":"恢复","Manage project folders and settings.":"管理项目目录与相关设置。","Agent settings and permissions for conversations outside of projects.":"未关联项目的独立对话的智能体设置与权限。","Settings for conversations outside of projects.":"未关联项目的独立对话设置。","Edit project name":"编辑项目名称","Failed to load subagents":"加载子智能体失败","No conversation selected":"未选择任何对话","Loading subagent transcript...":"正在加载子智能体会话记录...","Failed to load transcript":"加载会话记录失败","Conversation ID":"会话 ID","Waiting for output…":"正在等待输出…","Failed to terminate task":"终止任务失败","Terminate task":"终止任务","Terminating":"正在终止","Stop All":"全部停止","Loading diff...":"正在加载差异对比...","No file diff available":"暂无文件差异对比","Binary file — cannot display diff":"二进制文件 — 无法显示差异对比","Download as zip":"打包下载为 ZIP","Download File":"下载文件","Download":"下载","Open in Editor":"在编辑器中打开","Open in IDE":"在 IDE 中打开","Open in Google Docs":"在 Google Docs 中打开","Select a folder":"选择目录","Main Workspace":"主工作区","Conversation workspace":"当前会话工作区","Remove folder from project":"从项目中移除目录","Changes could not be saved":"更改无法保存","Add instruction":"添加指令","Move up":"上移","Move down":"下移","Remove instruction":"移除指令","Delete artifact":"删除交付工件","Knowledge":"知识库","Toggle Between Light/Dark Themes":"切换浅色/深色主题","View Usage":"查看用量","Usage":"用量","View plans":"查看套餐","See Plans":"查看套餐","Purchase Credits":"购买点数","Enable Overages":"启用超额抵扣","Best of N Models":"Best of N 多模型优选","Best of N mode is not available":"当前不支持 Best of N 模式","Select Model":"选择模型","Edit Model":"编辑模型","Add Model":"添加模型","No models available":"暂无可用模型","Loading models...":"正在加载模型...","No quota information available.":"暂无可用的配额信息。","Work in a New Worktree":"在新建 Worktree 中工作","Keeps your checkout untouched":"保持当前检出目录不受影响","Previous Worktrees":"历史 Worktree","Loading worktrees...":"正在加载 Worktree...","No previous worktrees":"暂无历史 Worktree","Select Worktree":"选择 Worktree","Ask /btw":"旁路提问 (/btw)","Ask a side question without interrupting the main conversation":"在不打断主对话的前提下发起旁路提问","Delete Side Question":"删除旁路提问","Minimize side question":"最小化旁路提问","Previous side question":"上一个旁路提问","Next side question":"下一个旁路提问","Sort Conversations":"会话排序","Sort By":"排序方式","Group By":"分组方式","Last Updated":"最后更新","Last Prompt":"最后提问","Custom Order":"自定义顺序","Only Unread":"仅看未读","Only Archived":"仅看已归档","Archived Only":"仅看已归档","Archived":"已归档","Projects (Archived)":"项目管理（已归档）","Workspaces (Archived)":"工作区（已归档）","Conversations (Archived)":"对话管理（已归档）","Mark All as Read":"全部标为已读","Mark as Read":"标为已读","Mark as Unread":"标为未读","Mark This Conversation as Read":"将此会话标为已读","Mark This Conversation as Unread":"将此会话标为未读","Pin This Conversation":"置顶此会话","Unpin This Conversation":"取消置顶此会话","Rename This Conversation":"重命名此会话","Delete Conversation":"删除会话","Delete Permanently":"永久删除","Archive conversation":"归档会话","Restore Conversation":"恢复会话","Move Conversation":"移动会话","Archive / Restore":"归档 / 恢复","Copy Conversation Markdown":"复制会话 Markdown","Copy Conversation ID":"复制会话 ID","Copy Trajectory ID":"复制轨迹 ID","Move to New Group":"移至新分组","Move to Group":"移至分组","Remove from Group":"从分组移除","New Group":"新建分组","Display Options":"显示选项","Pinned Actions":"固定快捷项","Subtitles":"副标题","Decorations":"状态装饰","Auto Pin":"自动置顶","Needs Attention":"需要处理","In Progress":"进行中","Blocked":"已阻塞","Blocked, needs input":"已阻塞，等待输入","Idle":"空闲","Web Preview":"网页预览","Code Preview":"代码预览","Artifact Comments":"交付工件评论","File Diff Comments":"差异对比评论","File Comments":"文件评论","Comments":"评论","Select text in the artifact to add a comment":"划选交付工件中的文本以添加评论","Artifact updated by agent":"智能体已更新此交付工件","Open in Side Panel":"在侧边面板中打开","Open in side pane":"在侧边面板中打开","Open in External Browser":"在外部浏览器中打开","Open in Built-in Browser":"在内置浏览器中打开","Open in New Tab":"在新标签页中打开","Fork Conversation":"分叉会话","Forked from":"分叉自","Bundles":"插件组合包","Built In":"内置","Installed":"已安装","Enable Recommended Skills":"启用推荐技能","What's in this bundle":"组合包内含项目","Each plugin can be managed on its own.":"每个插件均可独立管理。","This bundle has no plugins yet.":"此组合包暂无插件。","Create a Plugin with the Agent":"使用智能体创建插件","Add MCP Server":"添加 MCP 服务器","Loading MCP servers...":"正在加载 MCP 服务器...","No MCP servers installed":"暂未安装 MCP 服务器","MCP Servers Disabled":"MCP 服务器已禁用","Loading plugins...":"正在加载插件...","No plugins available.":"暂无可用插件。","No Plugins Available":"暂无可用插件","Loading customizations...":"正在加载自定义项...","No customizations match your search.":"没有匹配搜索条件的自定义项。","Connectors":"连接器","Connect GitHub":"连接 GitHub","GitHub Repositories":"GitHub 仓库","Repositories":"代码仓库","Read access":"读取权限","Toggle this on to enable read access on contents.":"开启后允许读取仓库内容。","Issue creation":"创建 Issue","Allow creating issues and grant access to specific issues.":"允许创建 Issue 并授予特定 Issue 的访问权限。","Toggle this on to allow creating new issues.":"开启后允许新建 Issue。","Pull requests":"拉取请求 (PR)","Allow opening pull requests and grant access to specific PRs.":"允许发起拉取请求并授予特定 PR 的访问权限。","Toggle this on to allow creating new pull requests.":"开启后允许创建新的拉取请求。","Remote branches":"远程分支","Grant create, update, or delete access to specific branches.":"授予对特定分支的创建、更新或删除权限。","Workflow runs":"工作流运行","Run visibility":"运行记录可见性","Organizations":"组织机构","Access rules":"访问规则","Sends after agent finishes working":"待智能体完成当前任务后发送","Send Now":"立即发送","Cancel Generation":"停止生成","Stop execution":"停止执行","Check for Updates":"检查更新","A new version is available.":"有新版本可用。","Reload this window.":"重新加载当前窗口。","Command Palette":"命令面板","Open Command Palette":"打开命令面板","Search conversations...":"搜索会话...","Search Conversations":"搜索会话","Search customizations...":"搜索自定义项...","The conversation was compacted to fit within the context window.":"会话上下文已自动压缩以适配窗口容量。","Weekly limit":"每周限额","Daily limit":"每日限额","Monthly limit":"每月限额","5h limit":"5 小时限额","% left":"% 剩余","Resets in <1m":"不到 1 分钟后重置","Refreshing...":"正在刷新...","Search or enter a URL":"搜索或输入网址","Search tabs, files and more":"搜索标签页、文件及更多内容","Search for content to open":"搜索要打开的内容","Clear Search":"清除搜索","Open Search":"打开搜索","No results":"无匹配结果","No matching results":"无匹配结果","Search results":"搜索结果","Open File":"打开文件","Open Folder":"打开目录","File Viewer":"文件查看器","Terminal":"终端","New Terminal":"新建终端","New Terminal Tab":"新建终端标签页","Close Terminal Tab":"关闭终端标签页","Kill Terminal":"终止终端","Split Terminal":"拆分终端","Toggle Terminal Panel":"切换终端面板","Preview":"预览","Side Question":"旁路提问","Send a message in the main conversation first to start a side question":"请先在主对话中发送一条消息，再发起旁路提问","Search automations...":"搜索自动化任务...","Search branches":"搜索分支","Enter a URL (e.g. http://localhost:8080)":"输入网址（例如 http://localhost:8080）","Address bar":"地址栏","Reload":"重新加载","Go Back":"后退","Go Forward":"前进","Go Back in Pane":"面板内后退","Go Forward in Pane":"面板内前进","Close Panel":"关闭面板","Reopen Closed Tab":"重新打开已关闭的标签页","Close Tabs to the Left":"关闭左侧标签页","Keep Open":"保持打开","Our most advanced model yet.":"迄今最强大的旗舰模型。","Dismiss":"忽略","Unpin conversation":"取消置顶会话","Pin conversation":"置顶会话","More options":"更多选项","Create New Project":"新建项目","Project options":"项目选项","New Conversation in Project":"在项目中新建对话","Untitled Conversation":"未命名会话","Undo to this point":"回退至此节点","Scroll to Bottom":"滚动到底部","Start Voice mode":"开启语音模式","Table options":"表格选项","Just now":"刚刚","This Conversation":"当前会话","Only this conversation uses this preset.":"仅当前会话使用此权限预设。","Your This Computer setting":"当前为您的本机默认设置","Your Remote setting":"当前为您的远程默认设置","Project setting":"当前为项目默认设置","Workspace setting":"当前为工作区默认设置","This project overrides your global permission settings.":"当前项目已覆盖您的全局权限设置。","This workspace overrides your global permission settings.":"当前工作区已覆盖您的全局权限设置。","View":"视图","Window":"窗口","Check for Updates...":"检查更新...","Create Project":"新建项目","Command Palette...":"命令面板...","Minimize":"最小化","Maximize":"最大化","Close Window":"关闭窗口","Reload Window":"重新加载窗口","Toggle Full Screen":"切换全屏","Toggle Developer Tools":"切换开发者工具","Quit":"退出","Quit Antigravity":"退出 Antigravity","Ask anything, @ for context, / for commands":"向智能体提问，键入 @ 引用上下文，键入 / 调出快捷命令","Ask anything":"向智能体提问","Listening. Ask anything.":"正在聆听，请随时提问。","Message input":"消息输入框","No Model Selected":"未选择模型","Analyzed":"已分析","Ran":"已运行","Created":"已创建","Searched":"已搜索","Listed":"已列出","You said":"您说","Agent said":"智能体回复","Agent working":"智能体正在执行","Chat Layout":"对话布局","Accessibility":"无障碍","Chat Input":"对话输入","Quota":"配额","Terminal Placement":"终端位置","Choose where terminal sessions appear.":"选择终端会话的默认显示位置。","Choose where terminal sessions appear":"选择终端会话的默认显示位置","Bottom Panel":"底部面板","Screen Reader Mode":"屏幕阅读器模式","Optimize the interface and terminal output for screen readers.":"针对屏幕阅读器优化界面与终端输出。","Optimize the interface and terminal output for screen readers":"针对屏幕阅读器优化界面与终端输出","Enter to Send":"回车键发送 (Enter)","Send messages with the keyboard's Enter key instead of starting a new line.":"按键盘 Enter 键直接发送消息，而非换行。","Send messages with the keyboard's Enter key instead of starting a new line":"按键盘 Enter 键直接发送消息，而非换行","Interrupt the agent and send immediately.":"打断当前智能体执行并立即发送。","Interrupt the agent and send immediately":"打断当前智能体执行并立即发送","Queue until after the current turn.":"排队等待当前轮次结束后发送。","Queue until after the current turn":"排队等待当前轮次结束后发送","Controls whether terminal commands require your approval before running.\n\nNote: A change to this setting will only apply to new messages sent to the agent. In-progress responses will use the previous setting value.":"控制终端命令在运行前是否需要您的批准。\n\n注意：修改此设置仅对随后发送给智能体的新消息生效，正在生成中的回复仍沿用修改前的设置。","Note: A change to this setting will only apply to new messages sent to the agent. In-progress responses will use the previous setting value.":"注意：修改此设置仅对随后发送给智能体的新消息生效，正在生成中的回复仍沿用修改前的设置。","Sidebar":"侧边栏","More actions":"更多操作","Conversation turns":"对话轮次导航","Cannot revert this message":"无法回退此消息","Cannot revert to a message that was cleared to save space":"无法回退至因节省空间而已清理的消息","Cannot revert a message sent while the agent was running":"无法回退在智能体运行期间插入发送的消息","Good Response":"回答不错","Bad Response":"回答欠佳","Cancel (Ctrl+D)":"取消生成 (Ctrl+D)","Typeahead menu":"自动补全菜单","Telemetry is off for all conversations.":"已对所有对话关闭遥测上报。","Telemetry is off for this conversation.":"已对此对话关闭遥测上报。","Telemetry is turned off in settings":"已在设置中关闭遥测上报","Telemetry will be enabled for this conversation; click to disable.":"此对话已启用遥测上报，点击可关闭。","Telemetry will be disabled for this conversation; click to enable.":"此对话已关闭遥测上报，点击可开启。","Cancel (Cmd+D)":"取消生成 (Cmd+D)","Cancel (⌘D)":"取消生成 (⌘D)","Full Access":"完全访问","Copy Message":"复制消息","Undo to Here":"撤销到此处","Confirm Undo":"确认撤销","Revert file changes":"回退文件改动","Always Allow":"始终允许","Allow Once":"仅允许一次","Cancel Sending Message":"取消发送消息","Full Error":"完整错误信息","The conversation was compacted while generating this response.":"生成此回复期间对话已被压缩。","Stop Subagent":"停止子智能体","Browser Use":"浏览器操作","Browser steps":"浏览器步骤","Confirm Browser Interaction":"确认浏览器交互","Capture Screenshot":"截取屏幕截图","Capture Console Logs":"捕获控制台日志","Open Browser Setup":"打开浏览器设置","Deny setting up browser":"拒绝设置浏览器","Mention Page":"引用页面","Cancel step":"取消此步骤","Previous question":"上一个问题","Next question":"下一个问题","Cancel questionnaire":"取消问卷","This command ran in the sandbox.":"此命令在沙盒中运行。","View Page":"查看页面","AI Credits Used to Generate Response":"生成此回复消耗的 AI 点数","Fork":"分叉","Fork in Shared Workspace":"在共享工作区中分叉","Fork in New Workspace":"在新工作区中分叉","Fork warning":"分叉提醒","Failed to fork conversation":"分叉对话失败","Close split view and go to forked conversation":"关闭分屏并前往分叉对话","Best of N":"多方案择优 (Best of N)","Best-of-N Started":"多方案择优已开始","Best-of-N Ended":"多方案择优已结束","Failed to start Best of N mode":"启动多方案择优模式失败","Custom agents are not available in Best of N mode.":"多方案择优模式下不可使用自定义 Agent。","Not suitable for Best-of-N":"不适合多方案择优","This request is not well-suited for parallel Best-of-N generation.":"此请求不太适合并行多方案择优生成。","New Worktree":"新建 Worktree","Run in a new worktree":"在新建 Worktree 中运行","Failed to create worktree":"创建 Worktree 失败","Workspace setup warning":"工作区设置提醒","Workspaces":"工作区","Model quota reached":"模型配额已用尽","Baseline model quota reached":"基础模型配额已用尽","Daily conversation limit reached":"已达每日对话上限","Conversation limit reached":"已达对话上限","Remote agents are busy":"远程 Agent 繁忙","Daily environment time used":"今日环境时长已用完","Too many environments running":"运行中的环境过多","Plan upgrade required":"需要升级套餐","Failed to send side question":"旁路提问发送失败","Failed to start side question":"旁路提问启动失败","Conversation Archived":"对话已归档","Conversation Unarchived":"对话已取消归档","Failed to rename conversation":"重命名对话失败","Failed to delete conversation":"删除对话失败","Failed to stop conversation":"停止对话失败","Failed to start conversation":"启动对话失败","Failed to revert conversation":"回退对话失败","Failed to proceed":"无法继续执行","Failed to continue":"继续失败","Conversation unavailable":"对话不可用","Couldn't mark conversations as read":"无法将对话标记为已读","Move Conversation Up":"上移对话","Move Conversation Down":"下移对话","Open Conversation":"打开对话","Open Conversation History":"打开对话历史","Open Conversation in New Tab":"在新标签页中打开对话","Find in Conversation":"在对话中查找","Split Conversation Vertically":"垂直拆分对话","Split Conversation Horizontally":"水平拆分对话","Equalize Split Panes":"均分拆分窗格","Continue Response":"继续生成回复","New Window":"新建窗口","Toggle File Viewer":"切换文件查看器","Toggle Project Selector":"切换项目选择器","Toggle Environment Selector":"切换环境选择器","Open Workspace Selector":"打开工作区选择器","Add to Chat":"添加到对话","Terminal: Add to Chat":"终端：添加到对话","Quote Selection":"引用所选内容","Comment on Selection":"评论所选内容","Open Keyboard Shortcuts":"打开键盘快捷键","Open Commit Graph":"打开提交记录图","Download Diagnostics":"下载诊断信息","Previous Side Panel Tab":"上一个侧边面板标签","Next Side Panel Tab":"下一个侧边面板标签","Collapse All Folders":"折叠所有文件夹","Expand All Folders":"展开所有文件夹","Scheduled Tasks":"定时任务","Schedule":"定时计划","Change schedule":"修改定时计划","On a schedule":"按计划定时运行","Edit Shortcut":"编辑快捷键","Add Shortcut":"添加快捷键","Remove Shortcut":"移除快捷键","Reset to Default":"恢复默认","Search shortcuts":"搜索快捷键","Reset All to Defaults":"全部恢复默认","Reset all shortcuts to defaults":"将所有快捷键恢复为默认值","Cancel recording":"取消录制","Background tasks and terminals agents left running, across all conversations.":"所有对话中 Agent 遗留运行的后台任务与终端。","Delete Task":"删除任务","Cancel All Tasks":"取消所有任务","Background Task Output":"后台任务输出","Stop Editing":"停止编辑","Device Name":"设备名称","Enter device name...":"输入设备名称...","Show Remote Control QR code":"显示远程控制二维码","Open in Remote Control":"在远程控制中打开","Continue your work from another device with Remote Control. Scan the QR code or open the link below.":"通过远程控制在其他设备上继续工作。扫描二维码或打开下方链接。","A label for this computer when you connect from another device. Changing it reconnects.":"从其他设备连接时显示的本机名称，修改后将重新连接。","Enable Sandbox Mode":"启用沙盒模式","Restricts agent tools to a secure, isolated local sandbox.":"将 Agent 工具限制在安全隔离的本地沙盒中运行。","Labs":"实验室功能","Hooks":"钩子 (Hooks)","Accounts":"账户","Signed-in accounts":"已登录账户","Connections":"连接","Installed MCP Servers":"已安装的 MCP 服务器","Refresh MCP servers":"刷新 MCP 服务器","Add MCP Servers":"添加 MCP 服务器","Search MCP servers by name":"按名称搜索 MCP 服务器","Delete Hook":"删除钩子","Options":"选项","Browser Actuation Permissions":"浏览器操控权限","Execute URLs":"可操控网址","Download files":"下载文件","Allow/deny agent browser actuation access to specific URLs.":"允许或拒绝 Agent 对特定网址进行浏览器操控。","Allow/deny agent browser file downloads from specific sites.":"允许或拒绝 Agent 从特定网站下载文件。","Sign in again":"重新登录","Not Signed In":"未登录","Subscription":"订阅","Themes":"主题","Open Appearance":"打开外观设置","Pick one of these themes under Preset in Settings > Appearance.":"可在「设置 > 外观」的预设方案中选择这些主题。","Unnamed Theme":"未命名主题","Choose icon and color":"选择图标与颜色","Reset to preset":"恢复为预设","Font Size":"字号","Agent Edits":"Agent 编辑","Files modified by the agent in this conversation":"本次对话中 Agent 修改的文件","Staged Changes":"已暂存的更改","Changes":"更改","Branch Changes":"分支更改","Clear filter":"清除筛选","Added (Staged)":"已添加（已暂存）","Untracked (Unstaged)":"未跟踪（未暂存）","Modified":"已修改","Deleted":"已删除","Renamed":"已重命名","Amend succeeded":"追加修改提交成功","References":"参考来源","Close references":"关闭参考来源","Export as PDF":"导出为 PDF","Open in New Window":"在新窗口中打开","Failed to export artifact":"导出交付工件失败","Uploading to Google Drive…":"正在上传到 Google Drive…","Uploaded to Google Drive":"已上传到 Google Drive","Dismiss artifact update notice":"忽略交付工件更新提示","All Files":"所有文件","Search file contents...":"搜索文件内容...","Search for commands...":"搜索命令...","Search for conversations...":"搜索对话...","Search projects...":"搜索项目...","Recent Files":"最近文件","Commands":"命令","Dismiss notification":"忽略通知","Getting started with Google Antigravity":"Google Antigravity 入门","Build with one agent or a team":"与单个或一组 Agent 协作","Describe what you want. Your agent plans and builds it, and brings in other agents when needed.":"描述你的需求，Agent 会自动规划并执行，必要时调动其他 Agent 协作。","Review plans and walkthroughs":"审阅计划与完成总结","Comment on the plan before your agent starts, and get a walkthrough when it finishes.":"在 Agent 开工前批注计划，完成后获取完成总结。","Set the rules, define the boundaries.":"制定规则，划定边界。","By default, agents work in folders you choose and ask before sensitive changes. Adjust this anytime in Settings.":"默认情况下，Agent 仅在你选择的文件夹中工作，并在敏感改动前征求确认。可随时在设置中调整。","Open Link in New Tab":"在新标签页中打开链接","Open Link in External Browser":"在外部浏览器中打开链接","Copy Link Address":"复制链接地址","Open Image in New Tab":"在新标签页中打开图片","Copy Image Address":"复制图片地址","Copy Image":"复制图片","This site can’t be reached":"无法访问此网站","This page isn’t working":"此网页无法正常运作","Downloads":"下载内容","Show in folder":"在文件夹中显示","Cancel download":"取消下载","Remove from list":"从列表中移除","Address bar suggestions":"地址栏建议","Remove from history":"从历史记录中移除","Inspect element to comment":"检查元素以添加评论","Add screenshot to conversation":"将截图添加到对话","View site information":"查看网站信息","Cancel (⌃C)":"取消生成 (⌃C)","Cancel (Ctrl+C)":"取消生成 (Ctrl+C)","Timed":"定时","Cancel Task":"取消任务","No more older messages":"没有更早的消息","Search tasks...":"搜索任务...","Middle Click":"中键点击","Accept Step":"接受步骤","Reject Step":"拒绝步骤","Start Voice Recording":"开始语音录制","Stop Voice Recording":"停止语音录制","Start/Stop Voice Recording":"开始/停止语音录制","Mute Voice Mic":"麦克风静音","Mute Voice Speaker":"扬声器静音","Complete Onboarding Step":"完成引导步骤","Select All":"全选","Undo":"撤销","Redo":"重做","Ask anything, @ to mention":"向 Agent 提问，键入 @ 引用上下文","Research anything":"输入任意研究课题","Message this chat":"向此对话发送消息","Select Model to Send Message":"选择模型以发送消息","Select another model":"选择其他模型","Change model":"切换模型","Send reply":"发送回复","Proceed with Plan":"按计划执行","Proceed Anyway":"仍然继续","At mention code block":"引用代码块 (@)","Record Audio":"录制语音","Stop Recording":"停止录制","Remove audio":"移除音频","Switch mic":"切换麦克风","Voice speed":"语音倍速","Voice engine":"语音引擎","Voices":"音色","Finalizing transcription...":"正在完成语音转写...","Sending transcribed message...":"正在发送转写消息...","Couldn't edit queued message":"无法编辑排队中的消息","Write a comment...":"输入评论...","Submit comment":"提交评论","Add inline comment":"添加行内评论","View comments":"查看评论","View or edit comment":"查看或编辑评论","Edit comment":"编辑评论","Delete comment":"删除评论","Click to view or edit comment":"点击查看或编辑评论","Drag to select a region to comment":"拖拽框选区域以添加批注","Environments":"运行环境","Environment":"运行环境","Select Environment":"选择运行环境","Host Environment":"宿主机环境","More cloud environments":"更多云端环境","No environments found":"未找到运行环境","Default Workspace VCS":"默认工作区版本控制 (VCS)","VCS used when creating a new workspace, including workspaces generated based off your initial prompt.":"创建新工作区（包括根据初始提示词自动生成的工作区）时默认使用的版本控制系统。","Sync JJ Worktrees to Head":"将 JJ Worktree 同步至最新提交 (HEAD)","Sync newly created JJ worktrees to head when starting a conversation.":"开始新对话时将新建的 JJ Worktree 自动同步至最新提交 (HEAD)。","Use full VCS clones for Best of N":"为多路择优 (Best-of-N) 使用完整 VCS 克隆","Use full Git clones for Best of N":"为多路择优 (Best-of-N) 使用完整 Git 克隆","Agent never asks for review. This maximizes the autonomy of the Agent, but also has the highest risk of the Agent operating over unsafe or injected Artifact content.":"智能体从不请求人工审阅。这能最大化智能体的自主性，但也存在处理不安全或被注入的交付工件内容的最高风险。","When enabled, the agent will include default customizations, including default skills.":"启用后，Agent 将自动加载内置默认扩展配置（包括官方内置技能）。","Google One Referral":"Google One 邀请推荐","Share your referral link with friends":"与好友分享您的推荐链接","Insufficient AI Credits":"AI 点数不足","Your AI credits balance is too low to continue.":"您的 AI 点数余额不足，无法继续调用。","AI Credits are used when you've exceeded your model quota. Keep track of your current AI Credits in the":"当模型配额耗尽后将消耗 AI 点数。您可前往以下页面查看当前 AI 点数余额：","Accounts tab":"账户标签页","Models Tab":"模型标签页","Pay As You Go":"按量付费","Billing model":"计费模式","Select Billing Model":"选择计费模式","Manage Permissions":"管理权限","Notification Preferences":"通知偏好设置","Enable Notifications":"开启通知","Link Settings":"链接打开设置","Project Settings":"项目设置","Open project settings":"打开项目设置","Open settings menu":"打开设置菜单","Open Preferences":"打开偏好设置","Settings Unavailable":"设置暂不可用","Failed to parse settings. Fix and restart.":"解析设置失败，请修复后重启。","Telemetry":"遥测诊断","Conversation Telemetry":"对话遥测","Console Telemetry":"控制台遥测输出","Print telemetry to the console":"在控制台输出遥测日志","Telemetry is disabled in Settings":"已在设置中关闭遥测","Manage and delete your data anytime":"随时管理与删除您的数据","Delete All Remote Agents Data?":"删除所有远程智能体数据？","Couldn't delete your data. Try again.":"无法删除您的数据，请重试。","No pinned conversations":"暂无置顶对话","1 archived conversation":"1 个已归档对话","View archived in the sidebar":"在侧边栏查看已归档内容","View archived in the sidebar (Display options menu).":"可在侧边栏（显示选项菜单）中查看已归档内容。","Archive Workspace":"归档工作区","Archive project":"归档项目","Rename Conversation":"重命名对话","Rename Group":"重命名分组","Conversation Name":"对话名称","Copy as Markdown":"复制为 Markdown","Conversation copied as Markdown to clipboard":"已将对话复制为 Markdown 到剪贴板","New Project":"新建项目","Project Name":"项目名称","Project location":"项目位置","Enter project name...":"输入项目名称...","A project with this name already exists.":"同名项目已存在。","A group with this name already exists.":"同名分组已存在。","Could not create project":"无法创建项目","No project selected":"未选择项目","No projects created":"尚未创建任何项目","No workspaces open.":"当前未打开任何工作区。","New Side Question":"新建旁路提问","Resize side question panel":"调整旁路提问面板宽度","Are you sure you want to delete this conversation? This action cannot be undone.":"确定要删除此对话吗？此操作无法撤销。","Are you sure you want to delete this side question? This action cannot be undone.":"确定要删除此旁路提问吗？此操作无法撤销。","Open in full conversation":"在完整对话视图中打开","Open in Tab":"在新标签页中打开","Open side-by-side view":"以左右分栏视图打开","Remove from Split":"移出分屏","Show in Sidebar":"在侧边栏中显示","Close Sidebar":"关闭侧边栏","Back to home":"返回首页","Context usage":"上下文占用","Session Summary":"会话摘要","Code Change Summary":"代码变更摘要","Stop All Subagents":"停止所有子智能体","No subagents":"暂无子智能体","Loading conversations...":"正在加载对话列表...","Loading trajectory...":"正在加载执行轨迹...","Trajectory Stats":"轨迹统计","Trajectory Debug View":"轨迹调试视图","Open Trajectory Debug View":"打开轨迹调试视图","Waiting for user input":"正在等待您的输入","User cancelled agent execution.":"用户已取消 Agent 执行。","Agent terminated due to error":"Agent 因错误而终止运行","You can prompt the model to try again or start a new conversation if the error persists.":"您可以提示模型重试；若错误持续出现，建议开启新对话。","Creates a local automation that runs on this computer":"创建在本机运行的本地自动化任务","Runs on this computer":"在本机运行","Run a prompt on a schedule, like a morning summary of yesterday's changes. Runs show up here.":"按计划定时运行提示词（例如每天早晨汇总昨日变更），运行记录将显示在此处。","For example: Morning bug summary":"例如：每日晨间问题汇总","Prompt to run when triggered...":"触发时要执行的提示词...","When should it run?":"何时运行？","Where should it run?":"在哪里运行？","What should it do?":"执行什么操作？","What should the agent do on each run?":"每次运行时 Agent 应执行什么任务？","When it runs":"运行时间","When something happens":"事件触发时","Repeat every":"重复周期","Every hour":"每小时","Every day":"每天","Every weekday":"每个工作日","Every week":"每周","Hourly":"每小时","Daily":"每日","Weekly":"每周","Scheduled":"已排期","Not scheduled":"未排期","Run Now":"立即运行","All runs":"全部运行记录","Last run":"上次运行","Next run":"下次运行","No runs yet":"暂无运行记录","Still running":"仍在运行中","Triggered":"已触发","Automation saved":"自动化任务已保存","Automation credentials expired":"自动化凭证已过期","Automation credentials expiring soon":"自动化凭证即将过期","Refresh all credentials":"刷新全部凭证","Refreshed credentials for all automations.":"已刷新全部自动化任务的凭证。","Coordinators":"协调器","New Coordinator":"新建协调器","Create Coordinator":"创建协调器","Coordinator settings":"协调器设置","Coordinator name":"协调器名称","Coordinator goal":"协调器目标","No coordinators":"暂无协调器","What should this coordinator accomplish?":"希望该协调器完成什么目标？","Couldn't create the coordinator. Try again.":"无法创建协调器，请重试。","Couldn't start the coordinator:":"无法启动协调器：","Swarm":"蜂群协作","Swarm views":"蜂群视图","No swarm in this conversation":"当前对话暂无蜂群协作","Swarms started in this conversation appear here automatically, with their board, members and @mention graph.":"在此对话中启动的蜂群会自动显示在这里，包含协作看板、成员状态与 @提及关系图。","Watching for a swarm":"正在等待蜂群启动","Looking for this conversation's swarm…":"正在查找当前对话的蜂群状态…","Untitled swarm":"未命名蜂群","Updates automatically":"自动实时刷新","Live":"实时","Reconnecting":"正在重连","Board":"看板","Members":"成员","Graph":"关系图","Raw":"原始数据","Search posts":"搜索看板消息","Filters":"筛选","Filters (active)":"筛选（已启用）","Filter by poster":"按发言成员筛选","Show posts by one member":"仅显示指定成员的发言","From anyone":"来自任意成员","Filter by recipient":"按提及对象筛选","Show posts that call on one member":"仅显示提及指定成员的发言","To anyone":"发给任意成员","To no one":"未提及特定成员","To @all":"广播给全体 (@all)","Filter by channel":"按频道筛选","Show posts in one channel":"仅显示指定频道的消息","All channels":"全部频道","Channels":"频道","Keep the newest post in view":"自动滚动跟随最新消息","Follow":"跟随最新","Show or hide each member's posts":"显示或隐藏各成员发言","Hidden from the board; click to show":"已在看板隐藏；点击恢复显示","Click to hide from the board":"点击在看板中隐藏","Not on the roster":"不在当前花名册中","Latest":"最新消息","Jump to start":"跳至开头","Previous post":"上一条消息","Previous post (←)":"上一条消息 (←)","Next post":"下一条消息","Next post (→)":"下一条消息 (→)","Play replay":"播放回放","Pause replay":"暂停回放","Play / pause replay (space)":"播放 / 暂停回放 (空格)","Replay position":"回放进度","Scrub through board posts":"拖动浏览历史看板消息","Show everything and follow live":"显示全部并切回实时跟随","Hide inactive":"隐藏非活跃成员","Hide killed and inactive members from the graph":"在关系图中隐藏已结束和未发言的成员","Expand @all":"展开 @all 广播连线","Draw @all as an edge to every member":"将 @all 绘制为指向每位成员的连线","Replay pacing":"回放节奏","Even pacing":"匀速回放","Real-time gaps":"真实时间间隔","Replay speed":"回放倍速","Who @mentions whom":"成员 @提及关系图","Open coordinator chat":"打开协调器对话","Want this view different? Tell the coordinator.":"想调整此概览视图？请直接告诉协调器。","No narrator in this swarm. Ask the coordinator to add one.":"当前蜂群未配置纪要员，可让协调器添加。","Copy to clipboard":"复制到剪贴板","Copy failed":"复制失败","Show more":"展开更多","Browse the Marketplace":"浏览插件市场","Explore the plugin marketplace":"探索插件市场","Find plugins - bundles of skills, agents, MCP servers, UI extensions and more, and install them in one click.":"查找并一键安装插件——打包集成技能、智能体、MCP 服务与界面扩展。","Install this plugin to see the commands it adds, along with its skills, agents and MCP servers.":"安装此插件后即可查看其提供的命令、技能、智能体与 MCP 服务。","Services this plugin connects to on your behalf. Credentials stay on this machine and are only sent to the domains listed.":"此插件代您连接的外部服务。凭证仅保存在本机，且只会发送至所列域名。","Create plugin":"创建插件","Plugin details":"插件详情","Plugin metadata":"插件元数据","Plugin update required":"插件需要更新","Currently installed":"当前已安装","Managed by plugin":"由插件托管","Loading available plugins...":"正在加载可用插件...","Loading installed plugins...":"正在加载已安装插件...","No matching plugins found.":"未找到匹配的插件。","Suggested plugin:":"推荐插件：","Enable the plugin to sign in.":"请先启用该插件再登录。","Enable this plugin to manage its accounts.":"请先启用该插件以管理其关联账号。","Sign in to finish setting up this plugin.":"请登录以完成此插件的配置。","Disabled. Open Details to finish setup or enable.":"已禁用。打开“详情”以完成设置或启用。","Disabled. Open the plugin page to finish setup.":"已禁用。打开插件页面以完成设置。","Encountered an error while running the plugin.":"运行插件时遇到错误。","UI Extensions":"界面扩展","No extensions available":"暂无可用扩展","Show or Hide Extensions":"显示或隐藏扩展","Side Pane UI Available":"可用侧栏扩展面板","Browse Connectors":"浏览连接器","Search connectors":"搜索连接器","Connected":"已连接","Not connected":"未连接","Disconnect":"断开连接","Authenticate":"身份验证","Authentication Required":"需要身份验证","Authentication expired":"身份验证已过期","Sign in needed":"需要登录","Sign in required":"需要登录","Sign-in required":"需要登录","No sign-in needed":"无需登录","Needs re-auth":"需重新授权","Needs reconnect":"需重新连接","Account connection was not completed.":"账号连接未完成。","Finish signing in in your browser.":"请在浏览器中完成登录。","Paste the code shown after you sign in.":"请粘贴登录后显示的授权码。","Authorization code":"授权码","Enter authorization code...":"输入授权码...","Paste authorization code":"粘贴授权码","Submit code":"提交授权码","Restart sign-in":"重新开始登录","Skills & Rules":"技能与规则","No skills available":"暂无可用技能","Delete Skill":"删除技能","New Agent Script":"新建 Agent 脚本","Add MCP":"添加 MCP","Open MCP Config":"打开 MCP 配置文件","Delete MCP Server":"删除 MCP 服务","Configured servers":"已配置的服务","Search for MCP servers to add to your configuration":"搜索要添加到配置中的 MCP 服务","Ask the agent to diagnose and fix this server":"让 Agent 诊断并修复此服务","Agent Hooks Configuration":"Agent 钩子 (Hooks) 配置","Add Hook Card":"添加钩子卡片","Add Handler":"添加处理器","Delete Handler":"删除处理器","New hook name":"新钩子名称","Loading hooks...":"正在加载钩子配置...","All tools (*)":"全部工具 (*)","Hook will trigger if any tool is executed.":"执行任意工具时均会触发此钩子。","Browser tools (browser_.*)":"浏览器工具 (browser_.*)","Hook will only trigger if the tool name starts with browser_.":"仅当工具名称以 browser_ 开头时触发此钩子。","Antigravity would like to use the browser.":"Antigravity 请求使用内置浏览器。","Launching the browser...":"正在启动浏览器...","Browser actions":"浏览器操作","Browser downloads":"浏览器下载","Close downloads":"关闭下载面板","No recent downloads":"暂无近期下载","Clear cookies and site data":"清除 Cookie 与网站数据","Cookies and site data":"Cookie 与网站数据","Site Allowlist":"网站白名单","Allowed Domains":"允许的域名","Denied Sites":"拒绝访问的网站","Open allowlist":"打开白名单","The Agent attempted to interact with some sites that are not allowlisted":"Agent 尝试操作未列入白名单的网站","The agent was prevented from accessing some sites":"已阻止 Agent 访问部分网站","Add them to allow future interactions":"将其加入白名单以允许后续交互","Open the page in system browser":"在系统默认浏览器中打开此页","Copy full URL to clipboard":"复制完整链接到剪贴板","Click to copy URL":"点击复制链接","Embedded web preview":"内嵌网页预览","Loading Browser recording...":"正在加载浏览器操作录像...","Error loading Browser recording":"加载浏览器操作录像失败","Open Antigravity IDE":"打开 Antigravity IDE","Open in Antigravity IDE":"在 Antigravity IDE 中打开","Switch IDE Workspace":"切换 IDE 工作区","Open Folder (Interactive)":"打开文件夹（交互式）","Open Terminal":"打开终端","Add Terminal":"新建终端","Delete Terminal":"关闭终端","Standalone Terminals":"独立终端","Connecting to terminal...":"正在连接终端...","Creating terminal...":"正在创建终端...","Resize terminal panes":"调整终端分屏大小","Insert in Terminal":"插入到终端","Unsandboxed commands":"非沙盒命令","Confirm the command is safe to run outside of the sandbox with full network and disk access.":"请确认该命令在沙盒外以完整网络与磁盘权限运行是安全的。","Confirmation required to execute this step":"执行此步骤需要您的确认","Action required":"需要您的操作","File Explorer":"文件资源管理器","Empty directory":"空目录","No files or folders found":"未找到文件或文件夹","No matching files":"无匹配文件","Filter files":"筛选文件","Filter files...":"筛选文件...","Clear file filter":"清除文件筛选","Copy File Name":"复制文件名","Copy File Path":"复制文件路径","Copy Config File Path":"复制配置文件路径","Copy Command":"复制命令","Copy Content":"复制内容","Copy Link":"复制链接","Copy debug info":"复制调试信息","Open Diff":"打开差异对比","Toggle file diff":"切换文件差异视图","No file changes":"无文件变更","Stage change":"暂存变更","Unstage change":"取消暂存变更","Discard unstaged changes":"丢弃未暂存的变更","Include unstaged changes":"包含未暂存的变更","Staged index changes and working tree changes":"已暂存变更与工作区变更","Commit succeeded":"提交成功","Push succeeded":"推送成功","Merge Conflict":"合并冲突","Uncommitted":"未提交","Untracked":"未跟踪","Zoom in (+)":"放大 (+)","Zoom out (-)":"缩小 (-)","Reset zoom (0)":"重置缩放 (0)","Zoom Level":"缩放比例","Fit Mode":"自适应视图","Toggle Thumbnails":"切换缩略图","Thumbnails":"缩略图","Previous Page":"上一页","Next Page":"下一页","Download PDF":"下载 PDF","Media actions":"媒体操作","Image preview not available":"图片预览不可用","Failed to load image":"图片加载失败","Match Case (Aa)":"区分大小写 (Aa)","Match Whole Word (ab)":"全字匹配 (ab)","Use Regular Expression (.*)":"使用正则表达式 (.*)","Previous Match (Shift+Enter)":"上一个匹配项 (Shift+Enter)","Next Match (Enter)":"下一个匹配项 (Enter)","No keyboard shortcuts found matching your filter.":"未找到符合筛选条件的快捷键。","Press keys...":"请按下快捷键...","Connecting to language server...":"正在连接语言服务...","App update required":"应用需要更新","Update Available":"发现可用更新","Reload app":"重新加载应用","Got it":"知道了","Try Again":"重试","Close (Esc)":"关闭 (Esc)","Close (Escape)":"关闭 (Escape)","Close Logs Modal":"关闭日志窗口","View Logs":"查看日志","Task Logs":"任务日志","Upload Debug Bundle":"上传调试诊断包","Send Feedback":"发送反馈","Fast":"快速","Notice":"提示","Limited time":"限时开放","Not PII/NTK":"禁敏感数据","Do not use for PII/NTK data.":"请勿用于包含个人隐私 (PII) 或需知密级 (NTK) 的数据。","Carbon that may offload routine steps to Hydrogen. Same Carbon-level quality, fewer tokens used.":"可将常规步骤分流至 Hydrogen 执行的 Carbon 编排模型。保持 Carbon 同等质量，消耗更少 Token。","Argon that may offload routine steps to Hydrogen. Same Argon-level quality, fewer tokens used.":"可将常规步骤分流至 Hydrogen 执行的 Argon 编排模型。保持 Argon 同等质量，消耗更少 Token。","GPT-OSS will be removed from Antigravity on November 18, 2026.":"GPT-OSS 将于 2026 年 11 月 18 日从 Antigravity 下线。","Custom models are only supported on Linux machines.":"自定义模型仅支持在 Linux 设备上使用。","Gemini 4 Carbon Weekly Limit":"Gemini 4 Carbon 每周限额","Gemini 4 Hydrogen Weekly Limit":"Gemini 4 Hydrogen 每周限额","To continue using this model now, enable AI Credit overages.":"若需立即继续使用该模型，请开启 AI 点数超额抵扣。","Model":"模型","Actual Size":"实际大小","Connect to WSL":"连接到 WSL","Connect to WSL...":"连接到 WSL…","Disconnect from WSL":"断开 WSL 连接","Reopen Locally":"在本地重新打开","Reopen Folder in WSL":"在 WSL 中重新打开文件夹","New WSL Window":"新建 WSL 窗口","No agents running":"暂无运行中的 Agent","Docs":"文档","Swarms started in this conversation appear here automatically, with their board, members and @mention graph. Start one with":"当前对话中启动的蜂群会自动显示在此处，包含消息看板、成员列表与 @提及关系图。使用以下命令启动：","Open this pane from a conversation to see its swarm. Swarms started there appear here automatically; start one with":"请从具体对话中打开此面板以查看其蜂群。该对话中启动的蜂群会自动显示在此处；使用以下命令启动：","overview · from the narrator's notes":"概览 · 来自纪要员记录","Narrator's page":"纪要员页面","Retry narrator's page":"重试纪要员页面","narrator's page · AI-generated":"纪要员页面 · AI 生成","Narrator view (AI-generated)":"纪要员视图（AI 生成）","The narrator hasn't published an overview yet.":"纪要员尚未发布概览视图。","The narrator is updating the overview":"纪要员正在更新概览视图","The narrator is waiting for new board posts":"纪要员正在等待新的看板发言","The narrator's view.json is over 64 KB, so it isn't shown.":"纪要员的 view.json 超过 64 KB，暂不展示。","The narrator's view.json isn't valid JSON yet.":"纪要员的 view.json 暂不是有效的 JSON。","loading the narrator view":"正在加载纪要员视图","Click a link in the view to open it.":"点击视图中的链接即可打开。","Opening files needs the app.":"需要在主应用中打开文件。","That link isn't allowed here.":"此处不允许打开该链接。","Search":"搜索","Search members":"搜索成员","System alerts":"系统提醒","Replay":"回放","@mention, width = count":"@提及（线宽代表频次）","via @all":"经由 @all 广播","posted with no mention":"未提及特定成员的发言","@all posts, drawn by Expand @all":"@all 广播发言（开启“展开 @all 广播连线”后绘制）","The team":"团队成员","Planned next":"后续计划","Compare with now":"与当前对比","Hide compare":"隐藏对比","Open full timeline":"打开完整时间线","Nothing blocked":"暂无受阻项","Nothing running":"暂无运行项","Nothing planned":"暂无计划项","Needs you":"需要您处理","Not started":"尚未开始","Standing by":"待命中","All workers":"全部协作者","Filter by worker":"按协作者筛选","No tasks completed yet.":"暂无已完成的任务。","Waiting for the first post.":"正在等待首条发言。","Posts in every channel":"所有频道中的发言","main: the whole swarm reads it":"main：全体蜂群成员可见","Lost contact with the swarm sidecar; retrying":"与蜂群侧车服务失去连接，正在重试","Active: mid-turn (thinking, running a tool, or waiting on the model)":"活跃：正在执行当前轮次（思考、调用工具或等待模型响应）","Waiting: turn ended, asleep on the board until a post wakes it":"等待中：当前轮次已结束，在看板休眠等待新消息唤醒","Killed: removed from the swarm":"已终止：已从蜂群中移除","Stopped: unloaded, revived when a post names it":"已停止：已卸载休眠，被新消息点名时自动唤醒","Reveal in Finder":"在访达中显示","Show in File Explorer":"在文件资源管理器中显示","Show in File Manager":"在文件管理器中显示","Mark Read":"标为已读","Mark Unread":"标为未读","Sort Projects":"项目排序","Sort Workspaces":"工作区排序","Copy code":"复制代码","Copy error messages":"复制错误信息","Copied":"已复制","Thinking...":"正在思考...","Thinking…":"正在思考…","Thought Process":"思考过程","Filter":"筛选","Display":"显示","Stop":"停止","View Debug":"查看调试信息","Pre Tool Use":"工具调用前 (Pre Tool Use)","Post Tool Use":"工具调用后 (Post Tool Use)","Pre Invocation":"调用开始前 (Pre Invocation)","Post Invocation":"调用结束后 (Post Invocation)","Local Checkout":"本地","New Fig Workspace":"新建 Fig 工作区","Unknown Environment":"未知运行环境","Worktree Branches":"Worktree 分支","Configure Branches":"配置分支","Loading worktrees…":"正在加载 Worktree…","Announcements and tips":"公告与使用技巧","Previous card":"上一张卡片","Next card":"下一张卡片","Hey there, what should we build today?":"嗨，今天想做点什么？","Welcome back. Where should we pick up?":"欢迎回来，我们从哪里继续？","Good to see you. What's next?":"很高兴见到你，接下来做什么？","Worktrees are available for Git repositories":"Worktree 仅适用于 Git 仓库","Worktrees are not available for this project":"当前项目不支持 Worktree","Worktrees are a git feature. This folder is shared as is.":"Worktree 是 Git 功能，当前目录将直接按原样共享。","Search past worktrees...":"搜索历史 Worktree...","Search past workspaces...":"搜索历史工作区...","Unknown Worktree":"未知 Worktree","Base branch for new worktree":"新 Worktree 的基准分支","Worktree branch":"Worktree 分支","Remote branch":"远程分支","Jump to Previous Prompt":"跳至上一条提问","Jump to Next Prompt":"跳至下一条提问","Submit Prompt (Alternate to Enter)":"提交提问（备用发送键）","Code Search":"代码搜索","Switch to This Computer":"切换到本机","Connect to SSH Host…":"连接到 SSH 主机…","Stop SSH Server…":"停止 SSH 服务…","Blocked: file type not allowed":"已拦截：不允许的文件类型","Canceled":"已取消","Interrupted":"已中断","Refresh":"刷新","Trouble signing in? Enter authorization code":"登录遇到问题？手动输入授权码","Sign in in your browser, then paste the authorization code shown on the callback page.":"请在浏览器中完成登录，然后粘贴回调页面显示的授权码。","Copy sign-in link":"复制登录链接","Copied!":"已复制！","Authorization code was rejected. Paste a fresh code and try again.":"授权码被拒绝，请粘贴新的授权码后重试。","Other sign-in options":"其他登录方式","Use Business Account":"使用企业账号","Business Account Sign In":"企业账号登录","Last Used":"上次使用","Terminal sandbox is not supported in this environment":"当前环境不支持终端沙盒","Checking availability…":"正在检查可用性…","Disabled by organization policy":"已被组织策略禁用","1 MCP server failed to start":"1 个 MCP 服务器启动失败","Setup required":"需要配置","Starting":"正在启动","Started":"已启动","Only GitHub repos are included in Remote":"远程模式仅包含 GitHub 仓库","Checking for a local clone":"正在检查本地克隆","Not cloned locally":"尚未克隆到本地","Cloning locally…":"正在克隆到本地…","Cloning in progress…":"克隆进行中…","Clone to a local folder":"克隆到本地目录","Failed to clone project locally":"克隆项目到本地失败","Failed to unarchive local project":"取消归档本地项目失败","Tool arguments":"工具参数","Tool Output":"工具输出","Full output written to":"完整输出已写入","Pause this agent; it keeps its place and streams. Resume to continue.":"暂停此 Agent（保留当前进度与流式连接，恢复后继续执行）。","Resume this agent where it paused":"从暂停处恢复此 Agent","Stop this agent":"停止此 Agent","Failed to stop agent":"停止 Agent 失败","Resume comment draft":"恢复评论草稿","Resume 1 comment draft":"恢复 1 条评论草稿","Discard comment draft":"放弃评论草稿","Scrollable table":"可滚动表格","Maximize Width":"最大化宽度","Minimize Width":"收起至常规宽度","Side question answered.":"旁路提问已回答。","Side Question:":"旁路提问：","Enter a side question after /btw":"在 /btw 后输入旁路提问","Failed to delete side question":"删除旁路提问失败","Cannot promote a subagent's side question":"无法提升子智能体的旁路提问","Cannot promote while side question is running":"旁路提问运行中，无法提升为主对话","Failed to upload HTML artifact to Drive":"上传 HTML 交付工件到云端硬盘失败","Antigravity Interactive HTML":"Antigravity 交互式 HTML","Inline Widget":"内联组件","Remove from history (Shift+Delete)":"从历史记录中移除 (Shift+Delete)","Drag to resize, double-click to reset":"拖动调整大小，双击重置","Filter rows":"筛选行","Filter rows...":"筛选行...","Clear row filter":"清除行筛选","Filter resources...":"筛选资源...","Enter tool name or server...":"输入工具或服务器名称...","Target text in PDF...":"定位 PDF 中的文本...","Previous match":"上一个匹配项","Next match":"下一个匹配项","Paste auth code":"粘贴授权码","Paste code":"粘贴代码","MCP Configuration Error:":"MCP 配置错误：","MCP Install Error:":"MCP 安装错误：","MCP Authentication Error:":"MCP 认证错误：","MCP Restart Error:":"MCP 重启错误：","MCP server error":"MCP 服务器错误","Plugin Operation Error:":"插件操作错误：","Custom Agent Error:":"自定义 Agent 错误：","Error Loading Models":"加载模型失败","Failed to refresh credentials":"刷新凭据失败","Failed to create terminal":"创建终端失败","Failed to create remote project":"创建远程项目失败","Failed to Generate Commit Message":"生成提交说明失败","Failed to Commit":"提交失败","Failed to Amend":"修正提交失败","Failed to Push":"推送失败","Couldn't load Google Drive link title":"无法加载 Google Drive 链接标题","New models have been enabled for you!":"已为您启用新模型！","Dismiss service announcement":"关闭服务公告","Open on another device":"在其他设备上打开","Verification required":"需要验证","Organization Allowed Domains (Read-Only)":"组织允许的域名（只读）","GitHub Personal Access Token":"GitHub 个人访问令牌","GitHub Policies":"GitHub 策略","GitHub Permissions":"GitHub 权限","Import AI Studio Project":"导入 AI Studio 项目","Continue with Google":"使用 Google 账号继续","Continue with Google Cloud":"使用 Google Cloud 继续","Scrub through progress":"拖动查看进度回放","Waiting on @coordinator":"等待 @coordinator","Nothing waiting":"暂无等待项","Nothing stuck":"暂无卡住项","Nothing needs you":"暂无待您处理项","Coordinator · Working":"协调器 · 工作中","seen just now":"刚刚在线","Waiting for your reply in chat":"正在对话中等待您的回复","The coordinator is waiting for your reply":"协调器正在等待您的回复","Answer it in the coordinator chat.":"请在协调器对话中回复。","Your swarm is starting":"您的蜂群正在启动","One goal":"同一目标","The coordinator splits it into tasks.":"由协调器拆分为多项任务。","Many workers":"多协作者并行","Each takes a task, and they run in parallel.":"各协作者认领任务并并行执行。","One board":"统一看板","Updates land here. You step in only when asked.":"进展实时汇总于此，仅在需要时请您介入。","Waiting for the first update":"正在等待首条进展","No posts match":"没有匹配的发言","Try a different search or member filter.":"请尝试更换搜索词或成员筛选条件。","Clear filters":"清除筛选","No posts yet":"暂无发言","Posts to the swarm board will appear here as members talk.":"成员在看板中的交流发言将实时显示于此。","The narrator was killed; the overview no longer updates":"纪要员已终止，概览不再更新","Showing the last good view.json; the current file is over 64 KB.":"当前文件超过 64 KB，正在展示上一版有效 view.json。","Showing the last good view.json; the current file is not valid JSON.":"当前文件不是有效 JSON，正在展示上一版有效 view.json。","view.html is over 64 KB":"view.html 超过 64 KB","no view.html yet":"尚无 view.html","Windows Subsystem for Linux":"适用于 Linux 的 Windows 子系统","Run the app against a Linux environment. Connecting relaunches the app into the selected WSL distro.":"在 Linux 环境中运行应用。连接后将重启应用并进入所选的 WSL 发行版。","Local Windows environment":"本地 Windows 环境","The app is currently connected to a WSL distro. Reopening locally relaunches it directly on Windows.":"应用当前已连接至 WSL 发行版。在本地重新打开将直接在 Windows 上重启应用。","Connect":"连接","Connecting…":"正在连接…","Connecting...":"正在连接...","Reconnect":"重新连接","Refreshing credentials...":"正在刷新凭证...","Connect an account so the agent can use this app.":"连接账号以便 Agent 使用此应用。","Switch To":"切换到","Waiting for the SSH connection to finish":"正在等待 SSH 连接完成","Relaunches the app":"将重启应用","Default needs the terminal sandbox, which isn't available on this host.":"“默认”预设需要终端沙盒支持，当前主机暂不可用。","Default and Auto need the terminal sandbox, which isn't available on this host.":"“默认”与“自动判断”预设需要终端沙盒支持，当前主机暂不可用。","Workspace File Explorer":"工作区文件资源管理器","Your Plan":"当前套餐","You are subscribed to the best Google AI plan.":"您已订阅最高等级的 Google AI 套餐。","Authenticated via Enterprise Gateway":"已通过企业网关认证","Managed by Enterprise Gateway":"由企业网关托管","Invite a Friend":"邀请好友","Select your license":"选择您的许可证","Your quota for this model is running low.":"该模型的可用配额即将耗尽。","Validation timed out.":"校验超时。","Pin / Unpin Conversation":"置顶 / 取消置顶对话","No conversations found":"未找到相关对话","Toggle Word Wrap":"切换自动换行","Enter always submits. This adds a second shortcut.":"Enter 键始终直接发送，此项用于添加第二个发送快捷键。","Ask a quick question without interrupting the main conversation.":"在不打断主对话的前提下快速发起旁路提问。","Install or enable the Google Drive plugin in Customizations to search files with @drive: or paste Drive links":"请在「自定义扩展」中安装或启用 Google Drive 插件，即可使用 @drive: 搜索文件或粘贴云端硬盘链接","Enter the configuration values this MCP server needs. Saving restarts the server with them.":"请输入此 MCP 服务器所需的配置参数，保存后将使用新配置重启该服务器。","Set up authentication":"配置身份验证","Go to Accounts":"前往账号设置","View MCP servers":"查看 MCP 服务器","Search Google Drive":"搜索 Google Drive","Upload Files":"上传文件","Last 7 days":"最近 7 天","Show Details":"查看详情","Remove from Recent":"从最近记录中移除","Open on phone":"在手机上打开","Pick up this remote conversation on your phone or in any browser. Scan the QR code or open the link below.":"在手机或任意浏览器中接续此远程对话。请扫描二维码或打开下方链接。","Runs remotely":"远程运行","Current workspace":"当前工作区","Run in your current workspace":"在当前工作区中运行","Resume it to open a new terminal. Anything that was running in this one has stopped.":"恢复会话以打开新终端，原终端中运行的进程已停止。","Resume it to load this file.":"恢复会话以加载此文件。","See more results":"查看更多结果","Loading apps...":"正在加载应用...","Getting scripts...":"正在获取脚本...","Switch Roles":"切换角色","Main Agent":"主 Agent","Complete verification":"完成验证","Log back in":"重新登录","Why are you opting out of auto-triggered Best-of-N?":"您为何选择关闭自动触发的 Best of N？","Too many surveys":"调研提示过多","The current trigger rate is too high.":"当前触发频率过高。","Prompt too simple":"提问较为简单","This prompt is straightforward and does not need alternative comparisons.":"此提问简单明确，无需多方案对比。","In a rush":"赶时间","I prefer an immediate single response to prioritize productivity right now.":"当前希望立即获得单一回复以优先保证效率。","(Optional) Tell us more or type your reason...":"（可选）补充更多说明或输入您的原因...","Don't show this for 2 days":"2 天内不再显示","Please list the steps to reproduce the issue":"请列出复现该问题的具体步骤","Send feedback as":"反馈发送身份","Type absolute path or navigate folders...":"输入绝对路径或浏览文件夹...","What should the agent do on each run? For example: summarize new bugs assigned to me and anything that changed overnight.":"每次运行时需要 Agent 执行什么任务？例如：汇总新指派给我的问题及夜间变更内容。","System UI":"系统默认","Appears larger on mobile":"在移动端显示字号更大","Did restarting the desktop app help?":"重启桌面客户端是否解决了问题？","Browser is currently being operated by this conversation in another Hub window":"内置浏览器当前正由本对话在另一个主窗口中操控","Choose what to clear from the built-in browser. It can't be undone.":"选择要从内置浏览器清除的数据。此操作无法撤销。","Couldn't clear browsing data. Try again.":"无法清除浏览数据，请重试。","No sites have cookies in the built-in browser.":"内置浏览器中暂无任何站点的 Cookie。","Error: Artifacts from remote conversations are not available here.":"错误：此处无法访问远程对话中的交付工件。","Add bundle":"添加组合包","Remove bundle":"移除组合包","Loading bundles...":"正在加载组合包...","No bundles available.":"暂无可用组合包。","Review bundle before adding":"添加前审阅组合包","Review contents":"审阅内容","Curated sets of plugins for common workflows and roles.":"面向常见工作流与角色的精选插件组合。","Disabling or removing this bundle doesn't affect it.":"禁用或移除此组合包不会对其产生影响。","Installed separately":"已单独安装","Add anyway":"仍然添加","Browsing Data":"浏览数据","Visited URLs and autocomplete suggestions.":"访问过的网址与自动补全建议。","Cookies and other site data":"Cookie 及其他站点数据","Cookies by Site":"按站点管理 Cookie","Sites with cookies":"包含 Cookie 的站点","Search sites":"搜索站点","Search sites...":"搜索站点...","Cleared built-in browser data":"已清除内置浏览器数据","Cleared built-in browser history":"已清除内置浏览器历史记录","Couldn't load cookies.":"无法加载 Cookie。","Enable Browser Agent":"启用浏览器 Agent","Browser screenshot":"浏览器截图","Open browser screenshot":"打开浏览器截图","No browser steps recorded":"未记录浏览器步骤","Keybinding Scheme":"快捷键方案","Customize Shortcuts":"自定义快捷键","Antigravity (AGY) Style":"Antigravity (AGY) 风格","VS Code Default":"VS Code 默认","VS Code Keyboard Shortcuts":"VS Code 键盘快捷键","Manage your keybinding scheme and customize shortcuts in VS Code.":"管理快捷键方案，或在 VS Code 中自定义快捷键。","Managed by application menu":"由应用菜单管理","Insert into main conversation":"插入主对话","Side Question Selection":"旁路提问选区","Unarchive the main conversation to insert":"取消归档主对话后方可插入","The main conversation's input isn't available right now.":"主对话输入框当前不可用。","This side question isn't available in this conversation.":"此旁路提问在当前对话中不可用。","Interrupt Agent":"中断 Agent","Waiting for subagent":"正在等待子智能体","Response actions":"回复操作","Open in settings":"在设置中打开","Always open":"始终打开","System default app":"系统默认应用","Access restricted":"访问受限","Checking access...":"正在检查访问权限...","Stop transcription":"停止语音转写","Voice dictation unavailable":"语音听写不可用","Microphone problem":"麦克风异常","Microphone silent":"未检测到麦克风声音","Microphone capture failed.":"麦克风采集失败。","Microphone capture ended unexpectedly.":"麦克风采集意外中断。","Microphone capture is not supported in this environment.":"当前环境不支持麦克风采集。","Microphone is already in use by another recording session.":"麦克风正被另一个录音会话占用。","Toggle Virtual Machine":"切换虚拟机","Setup Script":"初始化脚本","Saved setup routine":"已保存初始化流程","Saving setup routine":"正在保存初始化流程","Deleted setup routine":"已删除初始化流程","Deleting setup routine":"正在删除初始化流程","Canceled saving setup routine":"已取消保存初始化流程","Canceled deletion of setup routine":"已取消删除初始化流程","Compare then and now":"前后对比","In review":"审阅中","Orchestrator Settings":"Orchestrator 设置","Choose the models Orchestrator uses. A larger, smarter orchestrator model with a faster, cheaper executor gives high quality for fewer tokens.":"选择 Orchestrator 使用的模型。使用更强的主控模型搭配更快、更经济的执行模型，能以更少的 Token 获得高质量结果。","Orchestrator Model":"Orchestrator 模型","Plans the work, makes design decisions, and reviews the result. Pick a top-tier model. You can also pick one per conversation from the Orchestrator row in the model menu.":"负责任务规划、设计决策与结果审查，建议选择顶级模型。也可以在模型菜单的 Orchestrator 一行按对话单独选择。","Executor Model":"执行模型","Carries out the plan: searches, edits, builds, and tests. Pick a faster, cheaper model.":"负责执行计划：检索、编辑、构建与测试。建议选择更快、更经济的模型。","Clear history, cookies and site data from the built-in browser, or manage cookies for each site.":"清除内置浏览器的历史记录、Cookie 和站点数据，或按站点分别管理 Cookie。","Choose between non-colliding VS Code defaults or standalone Antigravity chords.":"在不冲突的 VS Code 默认快捷键与独立的 Antigravity 组合键之间选择。","All active Antigravity shortcuts and user keybinding overrides are managed directly by VS Code.":"所有已启用的 Antigravity 快捷键及用户自定义键位均由 VS Code 直接管理。","Enable fine-grained GitHub permissions and define the org, repository, and resource-level access the agent is allowed to use.":"启用精细化 GitHub 权限控制，配置智能体可访问的组织、仓库与资源级权限。","+ Add Organization policy":"+ 添加组织策略","Idle Conversations":"空闲对话","Only applies when grouped by status":"仅在按状态分组时生效","Show Automation Conversations":"显示自动化对话","Show Plugin Conversations":"显示插件对话","Try out early-stage features before they ship. These may be changed or removed at any time. These features are experimental, and we make no guarantees about performance or functionality.":"抢先体验尚未正式发布的早期功能。这些功能随时可能变更或移除，尚处实验阶段，不保证性能与稳定性。","Promote to Conversation":"提升为独立会话","Stop Side Question":"停止旁路提问","Cannot promote during Battle Mode — end the battle first":"对战模式下无法提升，请先结束对战","Opens the New Conversation screen for this project":"打开此项目的新建对话界面","Edits the conversation title":"编辑对话标题","Started from the main conversation":"发起自主对话","Started from the subagent conversation":"发起自子智能体对话","Started during the main conversation":"发起于主对话期间","Started during the subagent conversation":"发起于子智能体对话期间","Started from":"发起自","Started during":"发起于","Too many requests, please try again in a bit!":"请求过于频繁，请稍后再试！","Resource exhausted":"配额已耗尽","Quota exhausted":"配额已耗尽","Model quota exhausted":"模型配额已耗尽","Input Box":"输入框","Choose which key sends a message in the chat composer.":"选择在聊天输入框中发送消息的快捷键。","Terminal: Select All":"终端：全选","Select Sidebar Item 1":"选择侧边栏第 1 项","Select Sidebar Item 2":"选择侧边栏第 2 项","Select Sidebar Item 3":"选择侧边栏第 3 项","Select Sidebar Item 4":"选择侧边栏第 4 项","Select Sidebar Item 5":"选择侧边栏第 5 项","Select Sidebar Item 6":"选择侧边栏第 6 项","Select Sidebar Item 7":"选择侧边栏第 7 项","Select Sidebar Item 8":"选择侧边栏第 8 项","Select Sidebar Item 9":"选择侧边栏第 9 项","Quote":"引用","Paste":"粘贴","Search shortcuts...":"搜索快捷键...","Describe the bug you encountered...":"描述您遇到的问题...","Model cannot be changed while the agent is running":"智能体运行期间无法切换模型","Permissions cannot be changed while the agent is running":"智能体运行期间无法更改权限","New automation":"新建自动化任务","Failed to create automation.":"创建自动化任务失败。","Failed to send queued message":"发送排队消息失败","Plugin permissions":"插件权限","Terminal window":"终端窗口","Model selection":"模型选择","Auto (detected)":"自动（检测）","Search by name or username":"按名称或用户名搜索","Ignore events triggered by the automation owner to avoid self-trigger loops.":"忽略由自动化任务所有者触发的事件，以避免自触发循环。","Matches this automation's active identity.":"匹配此自动化任务的当前身份。","No plugin loads from this folder.":"该文件夹下未加载任何插件。","Pin Entire Project":"置顶整个项目","Pin Entire Workspace":"置顶整个工作区","Unpin Project":"取消置顶项目","Unpin Workspace":"取消置顶工作区","Workspace Name":"工作区名称","Worktree Name":"Worktree 名称","Fork in Current Workspace":"在当前工作区中分叉","Shares this repository, with a working copy of its own. Uncommitted changes stay behind.":"共享当前代码仓库并创建独立工作副本，未提交的改动保留在原处。","A copy of the workspace snapshot recorded at this step.":"复制此步骤记录的工作区快照。","A full copy of this workspace, uncommitted changes included.":"完整复制当前工作区（包含未提交的改动）。","Rewinds the conversation only. Files in this workspace stay as they are now.":"仅回退对话内容，当前工作区中的文件保持不变。","Keeps working in this workspace. Nothing is copied.":"继续在当前工作区中工作，不复制任何文件。","Move to Project":"移至项目","Move to Workspace":"移至工作区","New Project...":"新建项目...","New Workspace...":"新建工作区...","Remove from Project":"从项目移除","Remove from Workspace":"从工作区移除","Create Group":"创建分组","Return to Inbox":"移回收件箱","Resolve":"标为已解决","Resolved":"已解决","Inbox":"收件箱","Share":"分享","SSH Host…":"SSH 远程主机…","SSH Host...":"SSH 远程主机...","Create a project on a machine you reach over SSH. It opens in that host's own window.":"在通过 SSH 连接的远程主机上创建项目，并在该主机独立窗口中打开。","Search Projects":"搜索项目","Standalone":"独立会话","Manual Order":"手动排序","Open In":"打开方式","Side Panel (Default)":"右侧边栏（默认）","Built-in Browser (Default)":"内置浏览器（默认）","External Browser (Default)":"系统外部浏览器（默认）","Default Browser":"系统默认浏览器","Default Browser (Default)":"系统默认浏览器（默认）","System Browser":"系统浏览器","System Browser (Default)":"系统浏览器（默认）","Cut":"剪切","Comment":"添加评论","Forward":"前进","Download image":"下载图片","Download video":"下载视频","Fullscreen (f)":"全屏 (f)","Exit fullscreen (f)":"退出全屏 (f)","Play (k)":"播放 (k)","Pause (k)":"暂停 (k)","Mute (m)":"静音 (m)","Unmute (m)":"取消静音 (m)","Connection info…":"连接安全信息…","Pin Tab":"固定标签页","Unpin Tab":"取消固定标签页","Hide":"隐藏","Find References":"查找引用","Reveal in File Explorer":"在文件资源管理器中显示","Reveal in Explorer":"在资源管理器中显示","Open Containing Folder":"打开所在文件夹","Copy Relative Path":"复制相对路径","Reply":"回复","Queue Message":"加入消息队列","Discard":"放弃","Amend":"修正提交 (Amend)","Commit":"提交","Push":"推送","Needs Input":"等待输入","Unread":"未读","Stalled":"已停滞","Stopped":"已停止","Updating":"正在更新","Provisioning":"正在配置环境","Ready":"就绪","Active":"进行中","Online":"在线","Offline":"离线","Unauthenticated":"未认证","No longer available":"已不可用","No matching flags":"无匹配项","No agents":"暂无运行中的智能体","See more in Plugins":"展开更多插件","See less in Plugins":"收起插件列表","UI Plugins":"界面插件","Context Providers":"上下文提供器","Manifest Changes":"清单变更","Read files":"读取文件","Write files":"写入文件","Operating system":"操作系统","User type":"用户类型","Any time":"不限时间","Never":"从不","None":"无","Other":"其他","Recent":"最近","Pin Project":"置顶项目","Pin Workspace":"置顶工作区","Copy Project Name":"复制项目名称","Copy Workspace Name":"复制工作区名称","Pin Worktree":"置顶 Worktree","Unpin Worktree":"取消置顶 Worktree","Copy Worktree Name":"复制 Worktree 名称","Worktree Settings":"Worktree 设置","Archive Worktree":"归档 Worktree","Delete Worktree":"删除 Worktree","Save Image":"保存图片","Save Video":"保存视频","Back 5s (←)":"快退 5 秒 (←)","Forward 5s (→)":"快进 5 秒 (→)","Previous (←)":"上一个 (←)","Next (→)":"下一个 (→)","Previous":"上一个","Next":"下一个","Unsent draft":"未发送草稿","Pinned":"已置顶","Last Activity":"最近活跃","Alphabetical":"按字母排序","Customize Sidebar":"自定义侧边栏","Inbox Mode":"收件箱模式","Continue as a new conversation":"作为新对话继续","Group name":"分组名称","Search Hosts…":"搜索主机…","Search Repositories…":"搜索仓库…","Search filters…":"搜索筛选条件…","Search triggers…":"搜索触发器…","Search flags":"搜索标志","Find":"查找","Type your own answer":"输入您自己的回答","Search languages to add (e.g. English, Spanish, 中文, yue)...":"搜索要添加的语言（例如 English、Spanish、中文、yue）...","Clear Browsing Data?":"清除浏览数据？","SSH Host":"SSH 远程主机","Clone from Remote":"从远程克隆","Clone from This Computer":"从本机克隆","Open search in external browser":"在外部浏览器中打开搜索","Add files":"添加文件","Dismiss error":"关闭错误提示","Dismiss suggestion":"忽略建议","Dismiss Tip":"关闭提示","Match case":"区分大小写","Match whole word":"全字匹配","Show Automations":"显示自动化任务","Show Plugins":"显示插件","Show or Hide Plugins":"显示或隐藏插件","Filter agents":"筛选智能体","Filter plugins":"筛选插件","Reply to /help":"回复 /help","Auto-Resolve":"自动解决","Preview unavailable":"无法预览","Loading...":"正在加载...","Creating...":"正在创建...","Loading events...":"正在加载事件...","Timeout:":"超时：","Command:":"命令：","Matcher:":"匹配器：","Create a project first.":"请先创建一个项目。","Something went wrong":"出了点问题","View could not be opened":"无法打开该视图","This chat's environment is paused":"此对话的运行环境已暂停","Your connection is not private":"您的连接不是私密连接","Back to safety":"返回安全页面","Having trouble signing in?":"登录遇到问题？","Terms of Service & Data Use":"服务条款与数据使用","Google Privacy Policy":"Google 隐私权政策","Choose Region":"选择区域","Unknown Notebook":"未知笔记本","For Turn":"针对此轮","Runs as":"运行身份","Reading Browser Page in Browser":"正在浏览器中读取网页","Reading page":"正在读取页面","Searching older messages":"正在搜索更早的消息","Narrator’s page":"纪要员页面","overview · from the narrator’s notes":"概览 · 来自纪要员记录","Goal":"目标","Threads":"话题","Tasks done":"已完成任务","Coordinator":"协调器","All":"全部","Moving":"进行中","Now":"当前","Retired":"已退役","Waiting":"等待中","Waiting on":"正在等待","Hive":"蜂巢","Graph view":"关系图视图","Export GIF":"导出 GIF","Export graph replay as an animated GIF":"将关系图回放导出为 GIF 动图","Exporting…":"正在导出…","Close preview":"关闭预览","Fit the whole swarm":"适配整个蜂群","Show or hide each member":"显示或隐藏各成员","Threads as cells, with each worker where it works":"以蜂房呈现各话题，展示每位协作者所在位置","Where each worker is, by thread":"按话题查看每位协作者所在位置","Swarm stalled — no agents working":"蜂群已停滞 — 当前无智能体工作","No loaded posts match":"已加载发言中无匹配项","No one is on this thread yet.":"此话题中暂无成员。","Retry loading earlier posts":"重试加载更早发言","Right-click image to save, or open in a new tab.":"右键点击图片即可保存，或在新标签页中打开。","Message just sent":"消息已发送","Applies to /btw and messages sent after this turn":"适用于 /btw 及本轮之后发送的消息","Applies to messages sent after this turn":"适用于本轮之后发送的消息","Hide from Sidebar":"从侧边栏隐藏","Reply in Thread":"在话题中回复","Let the agent open URLs, read web pages, and interact with browser content. This gives the agent access to important (and often critical) knowledge and methods of validation, but any browser integration does increase exposure to external malicious parties for security exploits.":"允许智能体打开网址、阅读网页并与浏览器内容交互。这能让智能体获取关键知识与验证手段，但任何浏览器集成都会增加暴露于外部恶意安全攻击的风险。","Default Cog repository":"默认 Cog 仓库","Git-on-Borg repository used when creating a new Cog workspace from your initial prompt (e.g., chromium/chromium/src or android/platform/superproject).":"从初始提示词创建新的 Cog 工作区时使用的 Git-on-Borg 仓库（例如 chromium/chromium/src 或 android/platform/superproject）。","e.g., chromium/chromium/src":"例如：chromium/chromium/src","Default Cog branch / ref":"默认 Cog 分支 / 引用","Optional branch or ref used when creating a new Cog workspace (defaults to main if unset).":"创建新的 Cog 工作区时使用的可选分支或引用（未设置时默认为 main）。","e.g., main or refs/heads/main":"例如：main 或 refs/heads/main","Give each Best of N fork a full clone of your workspace, including its local commit history. Choosing a winner then gives your workspace that fork's state, so the commits it made are kept. Forks take longer to create than the default CitC clone.":"为每个多方案择优 (Best of N) 分支提供工作区的完整克隆（含本地提交历史）。选定胜出方案后，工作区将直接采用该分支状态并保留其提交。相比默认 CitC 克隆，创建分支耗时更长。","Give each Best of N fork its own clone of your Git repository instead of a copy-on-write overlay. Each fork is then a real repository, so commits it makes are kept when you choose it as the winner. Forks take longer to create, and the wait grows with the size of your repository.":"为每个多方案择优 (Best of N) 分支创建独立的 Git 仓库克隆，而非写时复制叠层。每个分支都是真实仓库，选定为胜出方案后其提交将被保留。分支创建耗时更长，且等待时间会随仓库体积增大而增加。","Sign In":"登录","No connectors available in this project":"此项目中没有可用的连接器","Loading connectors…":"正在加载连接器…","Loading connectors...":"正在加载连接器...","Turned off by your admin":"已被管理员停用","Needs sign-in":"需要登录","Not responding":"无响应","Starting…":"正在启动…","Starting...":"正在启动...","Paste a code instead":"改为粘贴授权码","on for this conversation":"个已在此对话启用","Create with Prompt":"用提示词创建","Set up remote automation in chat":"在对话中设置远程自动化","Set up or change a remote automation in chat":"在对话中设置或修改远程自动化","Describe what should run and when — the agent will ask any follow-up questions and configure the schedule for you.":"描述需要执行的任务与时间，智能体会补充询问细节并为您配置计划任务。","Set up in chat":"在对话中设置","Edit in chat":"在对话中编辑","Copy thread link":"复制话题链接","Copied thread link":"已复制话题链接","Thread link copied":"话题链接已复制","Quoted message":"引用的消息","Accept all":"全部接受","Reject all":"全部拒绝","Context Window":"上下文窗口","Instructions and tools":"指令与工具","Compacted since the last response; counts update after the next one.":"上次回复后已执行压缩；计数将在下一次回复后更新。","Thinking effort":"思考强度","Controls how much time and quota the model spends reasoning before responding. Higher effort improves accuracy on hard problems, at the cost of slower responses and higher quota use.":"控制模型在回复前用于推理的时间与额度。更高的强度可提升难题准确度，但响应更慢且消耗更多额度。","Using your Gemini API key":"正在使用您的 Gemini API 密钥","Manage API Key":"管理 API 密钥","Upgrade for highest rate limits":"升级以获得最高速率限额","Banked Resets":"储存重置次数","Refill your Gemini limits to 100%. The soonest-expiring reset is used first.":"将您的 Gemini 额度恢复至 100%。优先消耗最早过期的重置次数。","Covered by Banked Resets":"支持使用储存重置","Use reset":"使用重置","Use 1 banked reset?":"使用 1 次储存重置？","Reset Gemini usage":"重置 Gemini 额度","Resetting...":"正在重置…","You still have at least 20% quota remaining. Unused quota won't carry over.":"您当前仍有至少 20% 剩余额度，未使用的额度不会结转。","Gemini quota restored to 100%!":"Gemini 额度已恢复至 100%！","Your banked reset was applied. You can continue your conversation immediately.":"已应用储存重置，您现在可以立即继续对话。","You have a banked reset":"您有可用的储存重置","— use it now to restore 100%.":"——立即使用即可恢复 100% 额度。","API Keys":"API 密钥","Gemini API Key":"Gemini API 密钥","Saved Gemini API key":"已保存的 Gemini API 密钥","Delete key":"删除密钥","Hide name and email":"隐藏姓名和邮箱","Hide your name, email, and profile photo from the greeting, settings, and feedback screens.":"在欢迎页、设置页和反馈界面隐藏您的姓名、邮箱与头像。","Browser File Downloads":"浏览器文件下载","Approved Sites":"已批准网站","Site Access":"网站访问权限","Back to Cookies by Site":"返回按网站查看 Cookie","Import from Chrome":"从 Chrome 导入","Import selected":"导入所选","Import cookies from Chrome (":"从 Chrome 导入 Cookie (","Chrome profile":"Chrome 配置文件","Select Chrome profile":"选择 Chrome 配置文件","Checking Chrome profiles...":"正在检查 Chrome 配置文件…","Could not check Chrome profiles.":"无法检查 Chrome 配置文件。","No local Chrome profile available. Managed and work profiles are excluded.":"没有可用的本地 Chrome 配置文件。受托管与工作配置文件已排除。","Sign in directly on Google.":"请直接通过 Google 登录。","Chrome blocked cookie access while running. Open":"Chrome 运行期间阻止了 Cookie 访问。请在 Chrome 中打开","in Chrome, turn on remote debugging, then try again.":"，开启远程调试后重试。","Copy Chrome remote debugging link":"复制 Chrome 远程调试链接","Copied Chrome remote debugging link":"已复制 Chrome 远程调试链接","Seasonal touches":"节日装饰效果","Small holiday details through Jan 1":"截至 1 月 1 日的节日小装饰","Hide Seasonal Touches":"隐藏节日装饰","Hide snow":"隐藏雪花","Send after the current tool call.":"在当前工具调用结束后发送。","Press Enter to send, Shift+Enter for a new line.":"按 Enter 发送，Shift+Enter 换行。","This project is in Restricted Mode":"此项目处于受限模式","This project is in Restricted Mode because it contains an untrusted folder. Customizations from this project (MCP servers, hooks, agents, plugins, environment variables) are blocked until all of its folders are trusted.":"此项目包含不受信任的文件夹，因此处于受限模式。在信任其全部文件夹之前，项目内的自定义配置（MCP 服务器、钩子、智能体、插件、环境变量）将被阻止。","Trusting a folder also allows customizations in its parent folders, up to the root of its repository.":"信任文件夹后，也会允许其上级目录（直至所属仓库根目录）中的自定义配置生效。","Trusting applies from your next message.":"信任设置将从下一条消息起生效。","Untrusted folders":"不受信任的文件夹","Stay restricted":"保持受限","Trusted (inherited)":"已信任（继承）","Not trusted":"未信任","Couldn't trust this folder.":"无法信任此文件夹。","Couldn't untrust this folder.":"无法取消信任此文件夹。","Couldn't trust this project. Try again.":"无法信任此项目，请重试。","Stored and mounted in your cloud environment":"存储并挂载在您的云端环境中","Uploaded project files and in-chat attachments are stored on Google servers and mounted into your cloud sandbox so your agent can read and work with them.":"上传的项目文件和对话附件会存储在 Google 服务器上，并挂载到您的云端沙盒中，以便智能体读取和处理。","Connected Google Drive and GitHub resources":"已关联的 Google Drive 与 GitHub 资源","Files, folders, and repositories you connect are accessible to your agent in this project, including during background or scheduled runs.":"您关联的文件、文件夹和仓库在此项目中均可供智能体访问，包括后台运行或计划任务期间。","Remove individual uploaded files or connected resources in Project Settings, or delete a project or conversation to remove its stored files.":"可在项目设置中单独移除已上传的文件或已关联的资源，或删除项目/对话以清理其存储文件。","Computer use: app permissions":"桌面操控：应用权限","Computer app access":"桌面应用访问权限","Apps set to Always can be used in the background without asking; the agent still asks before deleting or sending. Terminals, code editors, password managers and system settings are always blocked.":"设为「始终允许」的应用可在后台无需询问直接操作；但在执行删除或发送前，智能体仍会先征得确认。终端、代码编辑器、密码管理器与系统设置始终被禁止。","Revoke all Always":"撤销全部「始终允许」","App permissions were reset: every app asks again.":"应用权限已重置：所有应用将重新询问确认。","App permissions are unavailable right now.":"当前无法获取应用权限。","No apps are set to Always or Never. Choose one when the agent asks to control an app.":"暂无设为「始终允许」或「永不允许」的应用。可在智能体请求操控应用时进行选择。","Sensitive action confirmation":"敏感操作确认","A sensitive action is waiting.":"有一项敏感操作正在等待确认。","Confirm before the agent continues":"继续前请确认","You're in control — the agent has stopped. Finish in":"已由您接管——智能体已暂停。请在",", then message the agent if you want it to continue.":"中完成操作，如需继续请再发消息给智能体。","Loading what the agent wants to do…":"正在加载智能体即将执行的操作…","This request is no longer available.":"此请求已失效。","Agent's description (not verified)":"智能体描述（未经核验）","Take over myself":"由我接管","Deny & Stop":"拒绝并停止","Text to type":"待输入文本","Text to send":"待发送文本","Continue Task →":"继续任务 →","Relaunch ↻":"重新启动 ↻","Live browser":"实时浏览器","You’re in control":"当前由您控制","Starting the browser…":"正在启动浏览器…","Take control":"接管控制","The page shows here once the agent opens one.":"智能体打开网页后将在此处显示。","The browser was restarted. Pages that were open, text typed into them and sign-ins from before are gone.":"浏览器已重启。此前打开的页面、输入的文本和登录状态均已清除。","Replace Skill":"替换技能","Add Skill":"添加技能","Available Locally":"本地可用","Available in Remote":"远端可用","Available in new conversations":"将在新对话中生效","Could not load plugin panels":"无法加载插件面板","Uploading...":"正在上传…","New conversation each run":"每次运行新建对话","Same conversation each run":"每次运行沿用同一对话","Change conversation":"更换对话","Runs in":"运行于","Each run continues this automation’s latest unarchived conversation, or starts one if there is none.":"每次运行都会继续此自动化最近一次未归档的对话；如果没有，则会新建一个。","No instructions.":"暂无说明。","No command.":"暂无命令。","Environment Variable":"环境变量","Paste a single KEY=VALUE line or fill fields below":"粘贴单行 KEY=VALUE，或在下方填写字段","Code in the environment can read this value directly. Use Network Secrets for API keys instead.":"环境中的代码可直接读取此值。API 密钥建议改用「网络密钥」。","Never exposed inside your environment. The proxy injects this secret only on requests to allowed hosts.":"永远不会暴露在您的运行环境中。代理仅会在发往允许主机的请求中注入此密钥。","Paste .env":"粘贴 .env","If your server requires an OAuth redirect URI, register:":"如果您的服务器需要 OAuth 回调地址，请注册：","Your sign-in page was opened in a new browser tab. If your browser blocked the popup, open it directly below.":"登录页面已在新的浏览器标签页中打开。如果浏览器拦截了弹窗，请直接在下方打开。","Open sign-in page":"打开登录页面","Continue to Sign In":"继续登录","Failed to start sign-in":"无法启动登录","Queued for delivery to the agent":"已排队等待发送给智能体","Delivered to agent":"已送达智能体","Message delivery failed":"消息送达失败","Retrying…":"正在重试…","Finalizing transcription…":"正在整理转写文本…","Finalizing…":"正在整理…","Rate call":"评价本次通话","Good voice call":"通话体验良好","Thanks for the feedback":"感谢您的反馈","Natural voice":"语音自然","Clear answers":"回答清晰","Fast replies":"响应迅速","Got it done":"完成了任务","Understood me":"理解准确","Cut me off":"频繁打断","Misheard me":"语音识别有误","Too slow":"响应太慢","Too wordy":"回答太啰嗦","Made things up":"存在编造内容","Didn't do it":"未完成任务","Call dropped":"通话中断","Update required":"需要更新","Messages now send immediately. Configure in":"消息现已改为立即发送，可在以下位置调整：","For most deep reasoning and complex problems":"适用于大多数深度推理与复杂任务","For your hardest, long-horizon tasks":"适用于最具挑战性的长周期任务","For speed and efficiency in execution tasks":"兼顾执行速度与效率的任务","Neon that may offload routine steps to Hydrogen. Same Neon-level quality, fewer tokens used.":"可将常规步骤分流至 Hydrogen 执行的 Neon 编排模型。保持 Neon 同等质量，消耗更少 Token。","Offloads routine steps to a faster executor. Same quality, fewer tokens used.":"将常规步骤分流至更快的执行模型。保持同等质量，消耗更少 Token。","Cloud Agents Data":"云端智能体数据","Cloud Agents":"云端智能体","Cloud Conversations":"云端对话","Cloud Permissions":"云端权限","Cloud only":"仅限云端","Cloud Project":"云端项目","Delete all Cloud Agents data":"删除所有云端智能体数据","Delete All Cloud Agents Data?":"删除所有云端智能体数据？","Permanently delete your cloud conversations, projects, scheduled tasks, connected plugins and settings. Data in the desktop app and your Google account are not affected.":"永久删除您的云端对话、项目、定时自动化任务、已连接插件及设置。桌面客户端及 Google 账号中的数据不受影响。","This permanently deletes all of your":"这将永久删除您的全部","conversations, projects, scheduled tasks, connected plugins and settings, and stops any running":"对话、项目、定时自动化任务、已连接插件及设置，并停止所有运行中的",". It can't be undone. Data in the desktop app and your Google account are not affected, and you can keep using":"。此操作无法撤销。桌面客户端及 Google 账号中的数据不受影响，之后您仍可继续使用","afterwards.":"。","Search settings":"搜索设置","Configure global network secrets and environment variables for your cloud environments.":"配置云端运行环境的全局网络密钥与环境变量。","Configure global network secrets for your cloud environments.":"配置云端运行环境的全局网络密钥。","Configure global network secrets and environment variables for your remote environments.":"配置远程运行环境的全局网络密钥与环境变量。","Configure global network secrets for your remote environments.":"配置远程运行环境的全局网络密钥。","Configure what the agent can do in local and cloud conversations.":"配置智能体在本地与云端对话中的操作权限。","Network secrets":"网络密钥","Network Secret":"网络密钥","+ Add secret":"+ 添加密钥","Never exposed inside your environment. Injected by the proxy only on requests to allowed hosts.":"永远不会暴露在您的运行环境中。仅在请求允许的主机时由代理自动注入。","No global network secrets saved yet.":"尚未保存全局网络密钥。","No network secrets saved for this project yet.":"此项目尚未保存网络密钥。","Environment variables":"环境变量","+ Add variable":"+ 添加变量","Available directly inside your environment. Code running in the environment can read these values.":"直接在运行环境内可用，环境中运行的代码可以读取这些值。","No global environment variables saved yet.":"尚未保存全局环境变量。","No environment variables saved for this project yet.":"此项目尚未保存环境变量。","Environment error":"运行环境错误","Failed to save credential.":"保存凭据失败。","Failed to delete credential.":"删除凭据失败。","Saved securely. Secret values are hidden after saving.":"已安全保存，保存后将隐藏密钥值。","Add Network Secret":"添加网络密钥","Add Environment Variable":"添加环境变量","Delete Network Secret":"删除网络密钥","Delete Environment Variable":"删除环境变量","Are you sure you want to delete":"确定要删除","Deleted environment variables cannot be recovered.":"环境变量删除后无法恢复。","Deleted secrets cannot be recovered.":"密钥删除后无法恢复。","Deleting...":"正在删除…","Parse .env":"解析 .env","Paste .env entries":"粘贴 .env 条目","New value":"新值","Enter value (hidden after saving; multiline supported)":"输入变量值（保存后隐藏，支持多行）","New secret value":"新密钥值","Secret value":"密钥值","Paste secret key (hidden after saving)":"粘贴密钥（保存后隐藏）","Allowed hosts":"允许的主机","At least one host is required (comma-separated). Leaving this empty does not allow all hosts.":"至少填写一个主机（英文逗号分隔）。留空并不代表允许所有主机。","Auth format":"认证格式","Custom Header":"自定义请求头","Query param":"查询参数","Cookie name":"Cookie 名称","Header name":"请求头名称","Header prefix (optional)":"请求头前缀（可选）","Username (optional)":"用户名（可选）","Placeholder env var":"占位环境变量名","Your environment gets a fake placeholder value under this name. The proxy swaps in the real secret only on requests to allowed hosts.":"运行环境会以该变量名获得一个占位值；代理仅会在发往允许主机的请求中替换为真实密钥。","Global (all projects)":"全局（所有项目）","No KEY=VALUE entries found in .env text.":"在 .env 文本中未找到 KEY=VALUE 条目。","Key is required.":"请填写键名。","Value is required.":"请填写值。","e.g. App Environment":"例如：App Environment","e.g. Service API Key":"例如：Service API Key","One list for all websites the agent can visit or read. Accessible from both General → Permissions and Browser.":"统一管理智能体可访问或读取的网站列表，可从「常规设置 → 权限」与「内置浏览器」进入。","Default uses server-managed routing and Orchestrator quota. Custom pins specific models for orchestration and execution.":"默认模式使用服务端路由与 Orchestrator 额度；自定义模式可固定指定编排模型与执行模型。","Configure the websites the agent can visit or read.":"配置智能体可以访问或读取的网站。","Changes plugins can make without asking.":"插件无需询问即可执行的更改。","Select or enter a workspace URI":"选择或输入工作区 URI","For example: every morning, summarize new bugs assigned to me and anything that changed overnight.":"例如：每天早上汇总分配给我的新 Bug 以及昨晚的所有变更。","Cloud":"云端","Controls permissions for cloud conversations.":"控制智能体在云端对话中的操作权限。","Your Cloud setting":"当前为您的云端默认设置","Clone from Cloud":"从云端克隆","Open in Cloud":"在云端打开","Open in Remote":"在远程打开","Search Cloud…":"搜索云端…","Search Remote…":"搜索远程…","The cloud workspace is not running":"云端工作区未运行","The remote workspace is not running":"远程工作区未运行","Messaging subagents isn't supported in cloud conversations yet.":"云端对话暂不支持直接向子智能体发送消息。","Messaging subagents isn't supported in remote conversations yet.":"远程对话暂不支持直接向子智能体发送消息。","Cloud agents are busy":"云端智能体繁忙","Only GitHub repos are included in Cloud":"云端模式仅包含 GitHub 仓库","Failed to create cloud project":"创建云端项目失败","Pick up this cloud conversation on your phone or in any browser. Scan the QR code or open the link below.":"在手机或任意浏览器中接续此云端对话。请扫描二维码或打开下方链接。","Error: Artifacts from cloud conversations are not available here.":"错误：此处无法访问云端对话中的交付工件。","Available in Cloud":"云端可用","Uses your local files and tools. Schedules only.":"使用您的本地文件与工具，仅支持定时计划。","Runs even when your computer is off. Schedules and events.":"即使电脑关机也能运行，支持定时计划与事件触发。","Runs even when your computer is off. Schedules only.":"即使电脑关机也能运行，仅支持定时计划。","Fork in Current Folder":"在当前文件夹中分叉","Fork in New Git Worktree":"在新建 Git Worktree 中分叉","Creates a git worktree of this repository, with a working copy of its own.":"为此仓库创建一个 Git Worktree，并提供独立的工作副本。","Creating git worktree for the forked conversation...":"正在为分叉对话创建 Git Worktree...","Creating worktree for the forked conversation...":"正在为分叉对话创建 Worktree...","Creating workspace for the forked conversation...":"正在为分叉对话创建工作区...","Creating the forked conversation...":"正在创建分叉对话...","Creating Fork...":"正在创建分叉...","The server returned no conversation to fork into.":"服务端未返回可供分叉的目标对话。","Run in a new git worktree":"在新建 Git Worktree 中运行","Continue in Current Workspace":"在当前工作区中继续","Continue in Shared Workspace":"在共享工作区中继续","Continue in New Workspace":"在新工作区中继续","Cannot continue as a new conversation during Battle Mode — end the battle first":"对战模式下无法继续为新对话——请先结束对战","Cannot continue a subagent's side question as a new conversation":"无法将子智能体的旁路提问继续为新对话","Cannot continue as a new conversation while side question is running":"旁路提问运行期间无法继续为新对话","Subtitle":"副标题","Automatically pin conversations when you send a message. Unpin as needed to keep your Pinned list focused.":"发送消息时自动置顶对话。可按需取消置顶，保持置顶列表精简聚焦。","Keep running conversations in a separate Working section instead of in the Inbox.":"将运行中的对话单独归入「正在工作」分组，而不放在收件箱中。","Move idle Inbox conversations to Resolved automatically after the selected time.":"在选定时间后自动将空闲的收件箱对话移至「已解决」。","Working Section":"「正在工作」分组","Locked while grouped by Status":"按状态分组时已锁定","Workspace + Worktree":"工作区 + Worktree","Project + Worktree":"项目 + Worktree","Agent Access":"智能体访问","Guided model selection":"引导式模型选择","Search settings...":"搜索设置...","Allow or block sites from saving files to your computer through the built-in browser.":"允许或阻止网站通过内置浏览器向您的电脑保存文件。","Add site":"添加站点","Computer Use":"桌面操控","Control which apps the agent can use without asking. Terminals, code editors, password managers, and System Settings are always blocked.":"控制智能体无需询问即可使用的应用。终端、代码编辑器、密码管理器与系统设置始终处于阻止状态。","Agent emotes":"智能体表情动画","Play hover and status emotes on agent avatars":"在智能体头像上播放悬停与状态表情动画","Server URL":"服务器 URL","Authentication":"身份验证","Sign in with OAuth":"使用 OAuth 登录","Adding...":"正在添加...","Relaunch":"重新启动","Relaunching...":"正在重启...","Add your Google AI Studio key to use Gemini models at API pricing for chats on this computer.":"添加您的 Google AI Studio 密钥，即可在本机对话中按 API 定价使用 Gemini 模型。","Snooze":"稍后提醒","Snoozed":"已推迟","In 1 hour":"1 小时后","In 3 hours":"3 小时后","Next week":"下周","Wake now":"立即唤醒","Waking in 1 hour.":"将在 1 小时后唤醒。","Waking in 3 hours.":"将在 3 小时后唤醒。","Forked conversation":"分叉对话","· Offline":"· 离线","Deleted conversation":"已删除的对话","Original conversation":"原始对话","Copy message link":"复制消息链接","Message link copied":"消息链接已复制","Copy text":"复制文本","Quote in reply":"引用回复","No active computer session":"当前无活跃的桌面操控会话","Starting computer view…":"正在启动桌面视图…","Screen is locked":"屏幕已锁定","Computer is working":"桌面操控运行中","Live preview unavailable":"实时预览不可用","Window hidden for privacy":"窗口已因隐私保护隐藏","Remote Control link":"远程控制链接","Remote Control Instances":"远程控制实例","Remote Control channel closed":"远程控制通道已关闭","Remote Control isn't active on this instance. Enable it in":"当前实例未启用远程控制。请在",", then reopen this dialog.":"中启用，然后重新打开此对话框。","Scan the code to open this device in Remote Control, or":"扫码在远程控制中打开此设备，或","Loading Remote Control QR code…":"正在加载远程控制二维码…","Resolving link…":"正在解析链接…","Remote instance is unreachable":"远程实例无法访问","Remote browser control grant required":"需要授予远程浏览器控制权限","Remote skill deletion is not available.":"暂不支持删除远程技能。","Remote only":"仅远程","Cloud Conversation":"云端对话","Cloud automation":"云端自动化","Cloud trigger":"云端触发器","Use enterprise SSO":"使用企业 SSO","Workforce Identity Federation URL":"Workforce Identity Federation 网址","Other plan options":"其他方案选项","Pay only for the tokens you use, billed through Gemini platform API.":"仅按实际使用的 Token 付费，通过 Gemini platform API 计费。","Signing Out...":"正在退出登录...","Creating projects for your conversations":"正在为您的对话创建项目","This may take a few minutes":"这可能需要几分钟","Send to:":"发送至：","Untitled thread":"未命名话题","Create new now":"立即新建","Cancel routing check":"取消路由检查","Get more access":"获取更多权限","Voice mode":"语音模式","Copy path":"复制路径","Select branch":"选择分支","Select branch...":"选择分支...","No project":"未关联项目","Needs attention":"需要处理","Open folder":"打开目录","Promote to conversation":"提升为独立会话","Stop side question":"停止旁路提问","Clear search":"清除搜索","Good response":"回答不错","Bad response":"回答欠佳","New":"新建","No automations yet":"暂无自动化任务","Add automation":"添加自动化任务","Breadcrumb":"路径导航","Maximize Pane":"最大化面板","Restore Pane":"还原面板","Search for files in the project...":"在项目中搜索文件...","Open Project Picker":"打开项目选择器","Sort and filter conversations":"排序与筛选对话","Please describe the issue in detail. The more actionable your feedback, the quicker our team can address your request. Some helpful information includes:":"请详细描述问题。反馈越具体、越可操作，我们的团队就能越快处理。以下信息会很有帮助：","Whatever the voice-engine-addr flag serves you.":"使用 voice-engine-addr 参数所指定的语音服务。","Default (Mendel)":"默认 (Mendel)","Press Cmd+Enter to send, Enter for a new line.":"按 Cmd+Enter 发送，按 Enter 换行。","System":"跟随系统","Light":"浅色","Dark":"深色","Background color picker":"背景色选择器","Foreground color picker":"前景色选择器","Accent color picker":"强调色选择器","Terminal header":"终端标题栏","Use regular expression":"使用正则表达式","Unavailable":"不可用","Unlock the power of agent swarms.":"解锁智能体蜂群协作能力。","Remove resource":"移除资源","Toggle Swarm":"切换蜂群协作","Plugins Options":"插件选项","Coordinators Options":"协调器选项","3 days":"3 天","7 days":"7 天","14 days":"14 天","21 days":"21 天","Only Automations":"仅自动化任务","Drop to add to group":"拖放至此处以加入分组","New agent":"新建智能体","For Me":"仅自己使用","Personal agent running as you":"以你的身份运行的个人智能体","For My Team":"团队共享","Shared agent for your team":"供团队使用的共享智能体","Create Agent":"创建智能体","Agent options":"智能体选项","All agents":"全部智能体","Stop all agents":"停止全部智能体","No agent is working right now.":"当前没有正在工作的智能体。","Orchestrator model selection":"Orchestrator 模型选择","Default (Gemini Pro)":"默认 (Gemini Pro)","Select a model in the model selector":"请在模型选择器中选择模型","Pick a model to change it.":"选择模型以更改。","No model specified for Battle Mode, falling back to use current selected model":"对战模式未指定模型，已回退至当前选中的模型","Tip: Complex tasks get better results with multiple responses.":"提示：复杂任务可通过多路回复获得更佳效果。","Enable Best-of-2":"启用二选一模式 (Best-of-2)","Reason for opting out":"选择退出的原因","Manage fine-grained permissions for GitHub.":"管理 GitHub 的精细化权限。","Validated with GitHub and stored in":"已通过 GitHub 验证并存储于",". It is not visible in the agent's sandbox and is shared across all your projects.":"。该令牌在智能体沙盒中不可见，并在所有项目中共享。","Create a token":"创建令牌","Authenticated as":"已认证身份：","GitHub: not signed in":"GitHub：未登录","Agent can":"允许智能体","Agent can run":"允许智能体运行","Remove policy":"移除策略","Workflow files":"工作流文件","Workflow refs":"工作流引用","at ref":"分支/引用","Delete repository policy":"删除仓库策略","Delete organization policy":"删除组织策略","A comma-separated list like repo-a, repo-b, or * for all.":"逗号分隔的列表（如 repo-a, repo-b），或使用 * 表示全部。","A comma-separated list like org-a, org-b, or * for all.":"逗号分隔的列表（如 org-a, org-b），或使用 * 表示全部。","Contents":"仓库内容","Read access to code, refs, commits, and other repository contents.":"读取代码、引用、提交及其他仓库内容的权限。","Issues":"议题 (Issues)","Grant the selected actions on the listed issue numbers — a comma-separated list like 1, 2, 3, or * for all.":"针对所列 Issue 编号授予选定操作权限（逗号分隔如 1, 2, 3，或使用 * 表示全部）。","+ Add issue policy":"+ 添加 Issue 策略","Pull request creation":"创建拉取请求 (PR)","Grant the selected actions on the listed pull request numbers — a comma-separated list like 1, 2, 3, or * for all.":"针对所列 PR 编号授予选定操作权限（逗号分隔如 1, 2, 3，或使用 * 表示全部）。","+ Add pull request policy":"+ 添加 PR 策略","Grant the selected actions on the listed branch names — a comma-separated list like main, dev, prod (glob patterns like fix-* allowed), or * for all.":"针对所列分支名称授予选定操作权限（逗号分隔如 main, dev, prod，支持 fix-* 等通配符，或使用 * 表示全部）。","+ Add branch policy":"+ 添加分支策略","Grant read access to workflow runs and allow dispatching workflows on specific files and refs.":"授予工作流运行记录的读取权限，并允许在指定文件和分支上触发工作流。","Allow reading workflow runs (list, view, watch) across the whole repository.":"允许读取整个仓库的工作流运行记录（列出、查看、监控）。","Each rule lets the agent run the listed workflow files on the listed refs — each a comma-separated list like ci.yml, deploy.yml and main, dev (glob patterns like fix-* allowed), or * for all. Both fields must be set for a rule to grant anything.":"每条规则允许智能体在指定分支/引用上运行指定工作流文件（均支持逗号分隔、通配符如 fix-* 或 * 表示全部）。两个字段都必须填写才会生效。","+ Add workflow run policy":"+ 添加工作流运行策略","+ Add Repository policy":"+ 添加仓库策略","e.g. ci.yml,deploy.yml or *":"例如 ci.yml,deploy.yml 或 *","e.g. main,dev or *":"例如 main,dev 或 *","e.g. jetski or *":"例如 jetski 或 *","e.g. google or *":"例如 google 或 *","Grant repository access":"授予仓库访问权限","Copy gh auth login command":"复制 gh auth login 命令","Missing a repository? Configure on GitHub":"找不到仓库？前往 GitHub 配置","Allowed by you":"你已允许","Nothing is always allowed. You'll be asked before this plugin makes changes.":"暂无始终允许的项。此插件在执行变更前会先向你询问。","Included with plugin":"插件内置权限","These come with the plugin and can't be revoked.":"这些权限随插件附带，无法撤销。","Revoke all":"全部撤销","Next: Review Permissions":"下一步：审查权限","Resolving permissions...":"正在解析权限...","Resolving...":"正在解析...","Confirm & Save":"确认并保存","Please fill out all required values to continue.":"请填写所有必填项以继续。","This extension has no declared permissions requiring user input.":"此扩展没有需要用户输入的声明权限。","No folder selected":"未选择文件夹","Browse":"浏览","Replacing removes the currently installed plugin and installs the new one in its place.":"替换操作会移除当前已安装的插件，并在原位置安装新插件。","Replace with":"替换为","Replacing...":"正在替换...","Replace":"替换","Couldn't load the suggested plugin.":"无法加载推荐的插件。","The suggested plugin isn't in the marketplace.":"推荐的插件不在插件市场中。","No plugins match your search.":"没有匹配搜索条件的插件。","No plugins available in the marketplace.":"插件市场中暂无可用插件。","Removed from the marketplace. Stays installed until you uninstall it.":"已从插件市场移除。在手动卸载前仍保持已安装状态。","Marketplace notice":"插件市场提示","Customizations views":"自定义视图","Apps connected to your account":"已关联至你账号的应用","Sign in to an app once and your agent can use it on any device. Open an app to see the account it uses or to disconnect it.":"登录一次应用后，智能体即可在任意设备上使用。打开应用可查看当前使用的账号或断开连接。","Services this plugin connects to on your behalf.":"此插件代表你连接的服务。","If you add multiple accounts, MCP servers use the one marked Default.":"如果添加了多个账号，MCP 服务器将使用标记为「默认」的账号。","Waiting for you to finish signing in…":"正在等待你完成登录…","Sign-in failed:":"登录失败：","Sign in":"登录","Signing out…":"正在退出登录…","Make default":"设为默认","Add label":"添加标签","Add account":"添加账号","Get API key":"获取 API 密钥","Signed in as":"当前登录身份：","Couldn't switch accounts:":"无法切换账号：","Fix with Agent":"使用智能体修复","This server needs you to sign in before the agent can use its tools.":"智能体使用此服务器的工具前需要你先登录。","These servers need you to sign in before the agent can use their tools.":"智能体使用这些服务器的工具前需要你先登录。","MCP error":"MCP 错误","Unnamed MCP Server":"未命名 MCP 服务器","This plugin was force disabled.":"此插件已被强制禁用。","Blocked by organization policy":"已被组织策略拦截","Your administrator has disabled MCP servers for this workspace.":"管理员已为此工作区禁用 MCP 服务器。","Use Add MCP to browse the store, or add a custom server via the MCP config.":"点击「添加 MCP」浏览商店，或通过 MCP 配置添加自定义服务器。","Use Add MCP to browse the store.":"点击「添加 MCP」浏览商店。","Organization MCP Allowlist (Read-Only)":"组织 MCP 允许列表（只读）","These MCP allowlist rules are enforced by your organization's administrator.":"这些 MCP 允许列表规则由你的组织管理员强制生效。","This skill came from the marketplace, so you can add it again whenever you need it.":"此技能来自插件市场，需要时可随时重新添加。","Copy the folder elsewhere first if you might want it back.":"如果之后可能还需要，请先将该文件夹复制到其他位置。","This cannot be undone.":"此操作无法撤销。","No description available.":"暂无描述。","Local only":"仅本地","Loading skills…":"正在加载技能…","Loading resources...":"正在加载资源...","No matching resources found.":"未找到匹配的资源。","Connect your account to browse":"连接账号以浏览","Manager Error":"管理器错误","Process Error":"进程错误","Process exited with an error":"进程因错误退出","Host Endpoint":"主机端点","Recent Events":"最近事件","Full Logs":"完整日志","Loading logs...":"正在加载日志...","No logs available.":"暂无可用日志。","No events recorded":"暂无事件记录","Events and stdout streams will appear here as they occur.":"事件与标准输出流将在发生时显示于此。","This automation is currently stopped. Events and stdout streams will appear here once started.":"此自动化任务当前已停止，启动后事件与标准输出流将显示于此。","This plugin is currently stopped. Events and stdout streams will appear here once started.":"此插件当前已停止，启动后事件与标准输出流将显示于此。","Start Automation":"启动自动化任务","Start Plugin":"启动插件","Sidecar feature is not available.":"Sidecar 功能暂不可用。","This sidecar failed to start.":"此 Sidecar 启动失败。","Sidecar error":"Sidecar 错误","Untrusted sidecar":"不受信任的 Sidecar","Backoff":"退避重试中","Sent Message":"已发送消息","Stream and control":"实时查看与控制","directly in the side pane.":"（直接在侧边栏中）。","by Google":"由 Google 提供","from a plugin":"来自插件","e.g. work":"例如 work","e.g. Release helper":"例如 发布助手","Create automation":"创建自动化任务","Add schedule":"添加定时计划","Add trigger":"添加触发器","Remove trigger":"移除触发器","Execution Identity":"执行身份","Connect an account so the agent can run automations.":"连接账号以便智能体运行自动化任务。","Where it runs":"运行位置","Time Zone":"时区","How often":"重复频率","Day of the week":"星期几","Number of hours":"小时数","Repeat unit":"重复单位","Day of the month":"每月几日","No upcoming run.":"暂无即将执行的计划。","Paused. Resume it to schedule the next run.":"已暂停，恢复后将排期下次运行。","Instructions":"执行指令","Loading runs…":"正在加载运行记录…","Search identities":"搜索身份","No matching identities":"未找到匹配的身份","Edit task title":"编辑任务标题","Runs a command":"运行命令",", always on.":"，持续运行。","Could not start.":"无法启动。","Match Condition (CEL)":"匹配条件 (CEL)","Valid CEL":"CEL 语法有效","Optional boolean filter":"可选布尔过滤条件","CEL Expression Reference":"CEL 表达式参考","CEL Reference":"CEL 参考","Available CEL field tokens and helpers":"可用的 CEL 字段标记与辅助函数","Available CEL helper functions":"可用的 CEL 辅助函数","Indexed CEL helper functions":"已索引的 CEL 辅助函数","Self-watch target presets":"个人监控目标预设","Set at least one scope filter":"请至少设置一个范围过滤器","✓ Target set":"✓ 已设置目标","Add target":"添加目标","Add filter":"添加过滤器","Boolean AND, OR, and negation":"布尔与、或、非运算","Equality and list membership (e.g.":"相等性与列表成员判断（例如","Substring or list check (e.g.":"子串或列表包含检查（例如","Ignore events emitted by automated review or robot accounts (groupagent-*).":"忽略由自动审查或机器人账号（groupagent-*）发出的事件。","Match when the principal belongs to the specified MDB group.":"当主体属于指定的 MDB 组时匹配。","Match when the principal equals any listed username or belongs to any listed mdb/ group.":"当主体等于所列任一用户名或属于任一 mdb/ 组时匹配。","Match when any modified file path starts with the given depot prefix.":"当任一修改文件路径以指定仓库前缀开头时匹配。","Match when push_def equals or is a child of the given PushDef prefix.":"当 push_def 等于或属于指定 PushDef 前缀的子项时匹配。","Match when the issue component equals or is under the given Buganizer component ID.":"当问题所属组件等于或位于指定 Buganizer 组件 ID 下时匹配。","Command execution":"命令执行","Run command step not found":"未找到运行命令步骤","Task not found":"未找到任务","Dictation languages":"语音听写语言","Constrain voice dictation to selected languages in priority order. Leave empty to auto-detect.":"按优先级将语音听写限制为所选语言；留空则自动检测。","Reset to auto":"重置为自动","Auto-detect (browser defaults)":"自动检测（浏览器默认）","Selected dictation languages":"已选听写语言","Available dictation languages":"可选听写语言","Dictation language options":"听写语言选项","Toggle language list":"展开/收起语言列表","#1 Primary":"#1 首选","Click items to multi-select · Drag or ‹/› pills to reorder":"点击条目多选 · 拖拽或点击 ‹/› 按钮调整顺序","Powered by Gemini Live ·":"由 Gemini Live 驱动 ·","Summarizing call…":"正在总结通话…","Nothing said yet":"暂无对话内容","Copy transcript":"复制文字实录","Transcribing audio…":"正在转录音频…","Dismiss microphone warning":"关闭麦克风警告","Voice engine address":"语音引擎地址","Chief of Staff voice mode is active":"幕僚长语音模式已开启","ELMO Composite":"ELMO 复合音色","Run Jetski Live on the ELMO composite voice actor.":"使用 ELMO 复合音色运行 Jetski Live。","Type a voice variant name, such as rev27.":"输入音色变体名称，例如 rev27。","Cookies, site storage and cache. Signs you out of all sites in the built-in browser and reloads its open tabs.":"包含 Cookie、站点存储与缓存。将退出内置浏览器中所有站点的登录状态，并重新加载已打开的标签页。","An agent is using the built-in browser. Clearing its data signs the agent out of sites and may interrupt its task.":"有智能体正在使用内置浏览器。清除数据将使其退出站点登录，并可能中断当前任务。","Loading cookies…":"正在加载 Cookie…","Couldn't delete cookies for":"无法删除以下站点的 Cookie：","Cookies the built-in browser stores for each site. Deleting a site's cookies usually signs you out of it. Other site data (local storage, IndexedDB, cache) is cleared only by Browsing data → Clear.":"内置浏览器为各站点存储的 Cookie。删除某站点的 Cookie 通常会退出该站点登录；其他站点数据（本地存储、IndexedDB、缓存）需通过「浏览数据 → 清除」清理。","These allowed domain rules are set by your organization's administrator and cannot be removed.":"这些允许的域名规则由组织管理员配置，无法移除。","Certificate details":"证书详情","Issued to":"颁发给","Issued by":"颁发者","Valid until":"有效期至","Clearing cookies and site data for":"清除以下站点的 Cookie 与站点数据：","may sign you out of this site.":"可能会导致你退出该站点登录。","Site data cleared for":"已清除以下站点的站点数据：","Could not clear site data for":"无法清除以下站点的站点数据：","Attackers might be trying to steal your information from":"攻击者可能正试图窃取你在以下站点的信息：","(for example, passwords, messages, or credit cards).":"（例如密码、消息或信用卡信息）。","Hide advanced":"隐藏高级信息","normally uses encryption to protect your information. When the browser tried to connect to":"通常会使用加密保护你的信息。本次浏览器尝试连接","this time, the website sent back unusual and incorrect credentials.":"时，该网站发回了异常且不正确的凭据。","You should not enter any sensitive information on this site (for example, passwords or credit cards), because it could be stolen by attackers.":"请勿在此站点输入任何敏感信息（例如密码或信用卡号），攻击者可能会窃取这些信息。","Attackers might be able to see the images you're looking at on this site and trick you by modifying them.":"攻击者可能能够看到你在此站点浏览的图片，并通过篡改图片进行欺骗。","Your information (for example, passwords or credit card numbers) is private when it is sent to this site.":"你发送至此站点的信息（例如密码或信用卡号）处于私密加密保护之下。","This page is blocked in the built-in browser by your organization's Context-Aware Access policy.":"根据你所在组织的上下文感知访问策略，内置浏览器已拦截此页面。","About embedding":"关于内嵌预览","Embedding Limitations":"内嵌预览限制","Intended primarily for previewing local development servers (e.g.,":"主要用于预览本地开发服务器（例如","Many external websites (such as Google Search, GitHub, or Wikipedia) restrict iframe embedding via":"许多外部网站（如 Google 搜索、GitHub 或维基百科）会通过以下机制限制 iframe 嵌入：","Quick Start":"快速开始","Taking longer than usual to load":"加载耗时超出预期","This page is taking longer than expected to load, or it may be blocking embedded views (via X-Frame-Options or CSP).":"此页面加载耗时过长，或可能通过 X-Frame-Options / CSP 禁止了内嵌视图。","We'll keep waiting, or you can open it directly in a new tab.":"我们将继续等待，你也可以直接在新标签页中打开。","No compatible devices found.":"未找到兼容设备。","No browser pages open":"未打开任何浏览器页面","Open System Browser":"在系统浏览器中打开","Open URL":"打开链接","Open link":"打开链接","This link wants to open an app on your device.":"此链接请求打开你设备上的应用程序。","links without asking":"类链接时不再询问","The agent will wait for you to install the browser extension.":"智能体将等待你安装浏览器扩展。","Agent can scroll on browser pages to access more content.":"智能体可滚动浏览器页面以获取更多内容。","Agent can retrieve console logs from the browser and return it for further processing.":"智能体可获取浏览器控制台日志并返回以进一步处理。","When Turbo mode is on, the agent will automatically capture screenshots in the Browser without explicit user input. You can toggle this setting in Antigravity's settings.":"开启全自动放行 (Turbo) 模式后，智能体将无需手动确认即可在浏览器中自动截图。可在 Antigravity 设置中切换。","Image rendering blocked (strict mode enabled)":"已拦截图片渲染（已启用严格模式）","Page contents":"页面内容","Read URL rejected":"已拒绝读取 URL","Captured DOM tree for":"已捕获以下页面的 DOM 树：","Fetched network request for page.":"已获取页面网络请求。","Fetched network requests for page.":"已获取页面网络请求列表。","Fetching network request":"正在获取网络请求","Fetched network request":"已获取网络请求","View network request":"查看网络请求","Fetching network requests":"正在获取网络请求列表","Fetched network requests":"已获取网络请求列表","View network requests":"查看网络请求列表","Extracting DOM elements":"正在提取 DOM 元素","Extracted DOM elements":"已提取 DOM 元素","Open extracted DOM in editor":"在编辑器中打开已提取的 DOM","Rendering playback":"正在渲染回放","Error rendering playback":"渲染回放出错","Playback available":"回放已就绪","2x playback speed":"2 倍速播放","Playback speed (< / >)":"播放速度 (< / >)","Loading media...":"正在加载媒体...","Loading preview…":"正在加载预览…","Preview disabled (experiment off)":"预览已禁用（实验特性未开启）","Unable to resolve audio source URL":"无法解析音频源 URL","Unable to load PDF:":"无法加载 PDF：","Hide earlier steps":"收起更早步骤","Show 1 earlier step":"展开 1 个更早步骤","1 Draft":"1 份草稿","Dev mode: Localhost server automatically detected":"开发模式：已自动检测到本地服务","Chrome on the machine you are controlling is not accepting remote debugging. Complete these steps on that machine, not in this tab:":"你所控制设备上的 Chrome 未允许远程调试。请在该设备上完成以下步骤（而非当前标签页）：","To use browser tools, you need to enable remote debugging:":"要使用浏览器工具，需先开启远程调试：","Open Google Chrome on the machine running Antigravity.":"在运行 Antigravity 的设备上打开 Google Chrome。","\"Allow remote debugging for this browser instance\"":"「允许对此浏览器实例进行远程调试」","Enter [user@]host[:port], or pick a host from your SSH config.":"输入 [user@]host[:port]，或从 SSH 配置中选择主机。","Then create the project in its window.":"随后在对应窗口中创建项目。","SSH host":"SSH 主机","SSH Config":"SSH 配置","SSH config:":"SSH 配置：","~/.ssh/config (default)":"~/.ssh/config（默认）","Choose File…":"选择文件…","Use Default":"使用默认","1 hidden host":"1 个隐藏主机","Hidden hosts":"隐藏的主机","Loading hosts…":"正在加载主机…","Couldn't load your SSH hosts. You can still type one.":"无法加载 SSH 主机列表，你仍可手动输入。","Couldn't load your SSH hosts":"无法加载 SSH 主机列表","Couldn't connect to":"无法连接到","Get started with Remote Control":"开始使用远程控制","Loading instances...":"正在加载实例...","No instances yet.":"暂无实例。","These settings can only be changed on the computer running the app, not from a remote session.":"这些设置只能在运行应用的本机上修改，无法在远程会话中更改。","Files and resources in cloud workspaces":"云端工作区中的文件与资源","Here's how uploaded files, attachments, and connected resources work in your cloud environment":"了解上传文件、附件和已连接资源在云端环境中的工作方式","Uploaded files and connected resources are mounted in your cloud environment.":"已上传的文件与已连接的资源均挂载在你的云端环境中。","macOS Permissions Ready":"macOS 权限已就绪","Enable macOS Permissions":"开启 macOS 权限","1. Accessibility":"1. 辅助功能","2. Screen Recording":"2. 屏幕录制","✓ macOS permissions granted":"✓ macOS 权限已授予","In System Settings, turn on":"在「系统设置」中开启",". If it isn't in the list, drag it in from the small window next to System Settings.":"。若不在列表中，请将其从系统设置旁的小窗口拖入。","In System Settings, click":"在「系统设置」中点击",", then turn it on.":"，然后将其开启。","Already on? Select":"已经开启？请选中","drag it back in from the small window.":"再从小窗口重新拖入。","and add it again.":"然后重新添加。","Screen locked: agents can't use this Mac until you unlock it":"屏幕已锁定：解锁此 Mac 前智能体无法操作","Waiting for the agents’ windows…":"正在等待智能体窗口…","To update:":"更新步骤：","Go to the machine you are controlling and quit Antigravity. It installs pending updates the next time it starts.":"前往你正在控制的设备并退出 Antigravity，下次启动时将自动安装待处理更新。","Start it again.":"重新启动应用。","Computer":"桌面控制","Multi-select":"多选","Expand Questionnaire":"展开问卷","Collapse Questionnaire":"收起问卷","Cancel Questionnaire and Stop the Agent":"取消问卷并停止智能体","In chat":"在对话中","No longer active":"已失效","Expired · Action not taken":"已过期 · 未执行操作","Chosen":"已选择","Commented on:":"评论于：","1 comment":"1 条评论","Empty message":"空消息","Waiting for tool permission approval — click Open in full conversation (↗) to approve":"等待工具权限审批——请点击「在完整对话中打开 (↗)」进行批准","No background tasks":"暂无后台任务","No documents":"暂无文档","No active terminals":"暂无活动终端","No active terminals. Click + to create one.":"暂无活动终端，点击 + 新建。","No uploads":"暂无上传文件","No links":"暂无链接","What counts as a document":"哪些文件算作文档","Artifacts like Google Docs, PDFs, Office documents (Word, Excel, PowerPoint), etc. Everything else the agent creates is under Artifacts.":"如 Google Docs、PDF、Office 文档（Word、Excel、PowerPoint）等交付工件；智能体创建的其他文件归类在「交付工件」中。","No changes to review":"暂无待审查的变更","Failed to load some diffs":"部分差异加载失败","Failed to fetch diffs":"获取差异失败","View Diff":"查看差异","Starting terminal…":"正在启动终端…","Loading messages…":"正在加载消息…","Loading newer messages…":"正在加载更新的消息…","Couldn't load message":"无法加载消息","No message text":"无消息内容","No internet. Agent features may not work.":"无网络连接，智能体功能可能无法使用。","Disk is full. Search will no longer match in conversation bodies until you clear up space and restart.":"磁盘空间已满。在清理空间并重启前，搜索将无法匹配对话正文。","Resuming environment…":"正在恢复运行环境…","Resume environment":"恢复运行环境","File not found":"未找到文件","Failed to read file content":"读取文件内容失败","Couldn't search files":"无法搜索文件","Loading Notebook View...":"正在加载 Notebook 视图...","Open in Notebook View":"在 Notebook 视图中打开","Open Blame in Code Search":"在 Code Search 中查看 Blame","Open in Cider":"在 Cider 中打开","Open in Code Search":"在 Code Search 中打开","Open with":"打开方式","Open Source Code":"打开源代码","Open in Hub":"在 Hub 中打开","Go to Home":"返回首页","Full View":"完整视图","Custom View":"自定义视图","UI view does not exist.":"UI 视图不存在。","Markdown view mode":"Markdown 视图模式","Canvas · written by your Chief of Staff · display only":"画布 · 由幕僚长撰写 · 仅供展示","Canvas page · display only":"画布页面 · 仅供展示","Chief of Staff canvas":"幕僚长画布","Empty table":"空表格","File path breadcrumbs":"文件路径导航","Upload to Agent":"上传至智能体","Drag to move":"拖动以移动","Application Menu":"应用菜单","More toolbar actions":"更多工具栏操作","Text Selection":"文本选择","Current Page":"当前页面","Scroll position":"滚动位置","Dismiss text selection notice":"关闭文本选择提示","Click to Open Docs":"点击打开文档","Set up my environment":"配置我的环境","Migrate with Agent":"使用智能体迁移","Snooze for 24 Hours":"推迟 24 小时","Workspace mismatch actions":"工作区不匹配操作","Starting the conversation…":"正在启动对话…","Importing shared conversation...":"正在导入共享对话...","Failed to load shared conversation":"加载共享对话失败","You have a conversation in progress. Updating will interrupt it, and it will automatically resume once the update completes.":"您有 1 个进行中的会话。更新会将其暂停，更新完成后将自动恢复。","You have a conversation in progress. Updating will cancel it and you'll need to manually restart it.":"您有 1 个进行中的会话。更新会将其取消，之后需要您手动重新启动。","Updating will restart the server and apply the latest changes.":"更新将重启服务并应用最新变更。","Active Tasks & Conversations:":"进行中的任务与会话：","Update Anyway":"仍要更新","· estimated":"· 估算","No rate card for this model; showing comparable rates.":"该模型暂无费率表，当前按相近费率估算。","• Aggregate cost across all subagents":"• 汇总全部子智能体费用","• Includes nested subagent costs":"• 包含嵌套子智能体费用","cumulative total for the conversation up to this point":"截至当前节点的整场对话累计总计","Pricing is based on public API pricing":"计费基于公开 API 定价","Click to view more":"点击查看更多","Edit permission target":"编辑权限目标","Permission decision":"权限决策","Admin escalation":"管理员提权","Step Type":"步骤类型","Count":"次数","Bytes":"字节数","Cleared Count":"已清理次数","(Specific to this client's truncation and pagination)":"（仅针对当前客户端的截断与分页）","Checking command status":"正在检查命令状态","Checked command status":"已检查命令状态","Error while editing":"编辑时出错","Error while viewing":"查看时出错","Error while editing notebook":"编辑 Notebook 时出错","Error while reading notebook":"读取 Notebook 时出错","Agent encountered an internal error.":"智能体遇到内部错误。","Something went wrong!":"出错了！","An error was thrown.":"抛出了一个错误。","Hide Error":"隐藏错误","Show Error":"显示错误","Not Found":"未找到","Not available":"不可用","Model Summarization Failed":"模型摘要失败","Fallback Summary Used":"已使用回退摘要","Knowledge Generation":"知识生成","User Intent":"用户意图","Inspected commit":"已检查提交","Document Answers":"文档回答","Image Answers":"图片回答","Show all resources":"显示全部资源","Show fewer resources":"收起部分资源","No resources available":"暂无可用资源","No content available for this resource":"此资源暂无可用内容","Some non-image binary content was truncated.":"部分非图片二进制内容已被截断。","Page was short enough to be read as a single document.":"页面较短，已作为单篇文档完整读取。","Long pages like this one will be broken down into outlines and read as needed. Read more at our":"此类长页面将先拆分为大纲并按需读取。了解更多请访问","A chunk is a section of the page. Long pages are chunked so that only the sections that are relevant to your query are read.":"分块是页面的一个区段。长页面会被分块，以便仅读取与查询相关的部分。","Web search prioritized results from":"网页搜索优先采用了以下域名的结果：","Found references to":"找到以下内容的引用：","in Browser":"（在浏览器中）","⚠️ Failed to render LaTeX:":"⚠️ LaTeX 渲染失败：","⚠️ Failed to render Mermaid diagram:":"⚠️ Mermaid 图表渲染失败：","Thanks for your feedback!":"感谢你的反馈！","Thanks for helping make Gemini better! This is a critical part of evaluating and improving our models.":"感谢你帮助改进 Gemini！这对评估和提升模型至关重要。","We recommend attaching logs. Attaching logs will help the Antigravity team act on and prioritize your feedback.":"建议附加日志，这将帮助 Antigravity 团队更快定位并处理你的反馈。","Attaching logs requires an email address":"附加日志需要填写电子邮箱","Screenshot must be under 10 MB":"截图大小不能超过 10 MB","Join the Google Chat space":"加入 Google Chat 交流群","Ask questions, report issues, and discuss features":"提问、反馈问题并讨论新功能","Please describe the feature you'd like to see. The more detailed the requirements, the easier it will be for our team to incorporate your ideas. Some helpful information includes:":"请描述你希望新增的功能。需求越详细，团队就越容易采纳你的建议。以下信息会很有帮助：","What is missing in your workflow":"你的工作流中缺少什么功能","What you would like to see to address this gap in your workflow":"你希望通过什么方式来弥补这一缺口","How this feature would help you and other users":"该功能将如何帮助你和其他用户","Please describe your auth or billing issue. More details will help our support team resolve your issue quicker. Some helpful information includes:":"请描述你的认证或计费问题。细节越完整，支持团队就能越快解决。以下信息会很有帮助：","What quota or feature is being incorrectly limited":"哪项配额或功能受到了错误限制","What functionality you expect your account tier to have available that is missing":"你期望当前账号等级具备但目前缺失的功能","Any error messages seen when trying to log in":"尝试登录时看到的任何报错信息","Use this form if you cannot connect to Remote Control. If your instance is already connected and you are experiencing issues in the browser, report directly from the Remote Control web page so that relevant logs are included. Some helpful information includes:":"如无法连接远程控制，请填写此表单。若实例已连接但在浏览器中遇到问题，请直接从远程控制网页提交反馈以便附带相关日志。以下信息会很有帮助：","Whether it never connects or is intermittent/flaky":"是完全无法连接，还是间歇性断连/不稳定","Useful for typical development with an emphasis on security. It prioritizes safety over speed by requiring manual approval for all terminal commands and files outside the project directory.":"适合注重安全性的常规开发。安全优先于速度，所有终端命令及项目目录外的文件操作均需手动批准。","Useful for tasks that require file access across your full machine. The agent has full read and write access to all local files, but all proposed terminal commands require manual review and approval before running.":"适合需要跨全机访问文件的任务。智能体对本地文件拥有完整读写权限，但所有终端命令在运行前仍需手动审查批准。","A high-risk mode that disables all safety barriers. The agent operates with full system access, auto-executes all terminal commands, and reads or writes to all local files without review prompts.":"高风险模式，关闭所有安全限制。智能体拥有完整系统权限，自动执行所有终端命令并无需确认即可读写所有本地文件。","Your agent’s ability to execute commands is also controlled by enterprise security policies.":"智能体执行命令的能力同时受企业安全策略约束。","Untitled project":"未命名项目","Add Workspace":"添加工作区","New Remote Project":"新建远程项目","Loading Repositories…":"正在加载代码仓库…","No matching repositories":"未找到匹配的代码仓库","No repositories found":"未找到代码仓库","Create a new project from one or more folders.":"从一个或多个文件夹创建新项目。","Create a project on this computer or remotely.":"在本机或远程创建项目。","Create New":"新建","Use Existing":"使用现有","View Branches":"查看分支","True changes vs the parent workspace":"相对于父工作区的实际变更","Validating setup script…":"正在校验初始化脚本…","Setup script ran successfully.":"初始化脚本运行成功。","Setup script failed.":"初始化脚本运行失败。","+ Add Hook":"+ 添加钩子","Save Configuration":"保存配置","Hook will only trigger if the tool name matches run_command.":"仅当工具名称匹配 run_command 时触发钩子。","Hook will only trigger if the tool name matches run_command or view_file.":"仅当工具名称匹配 run_command 或 view_file 时触发钩子。","No handlers configured for":"尚未为以下事件配置处理程序：","Add New Handler to":"添加新处理程序至","Nothing is running right now":"当前没有正在运行的任务","Choose a Subscription":"选择订阅方案","Select License":"选择许可证","Manage License":"管理许可证","Other License":"其他许可证","Available licenses":"可用许可证","Loading licenses...":"正在加载许可证...","Submitting...":"正在提交...","Confirm Selection":"确认选择","United States":"美国","Europe":"欧洲","Project required":"需要选择项目","License required":"需要许可证","Provide Google Cloud Project":"提供 Google Cloud 项目","Enter Google Cloud Project Details":"输入 Google Cloud 项目详情","Google Cloud Project ID":"Google Cloud 项目 ID","Use Google Cloud project instead":"改用 Google Cloud 项目","Toggle Google Cloud projects":"展开/收起 Google Cloud 项目","No license available for this project and location":"此项目与区域没有可用的许可证","Contact your administrator to set up Gemini Enterprise for this project":"请联系管理员为此项目配置 Gemini Enterprise","Your Antigravity use will be associated with provided project.":"你的 Antigravity 使用记录将与所提供的项目关联。","Use Advanced SSO Config":"使用高级 SSO 配置","Use this if your admin gave you a WIF config. Paste it below to sign in.":"如果管理员向你提供了 WIF 配置，请粘贴到下方以登录。","WIF Config":"WIF 配置","Sign In with SSO":"使用 SSO 登录","Continue with different account":"改用其他账号继续","Sign in with a different account":"使用其他账号登录","There was an unexpected issue setting up your account.":"设置账号时出现意外问题。","We apologize for the inconvenience. Please try again later.":"对此造成的不便深表歉意，请稍后重试。","Select Theme":"选择主题","Use theme to be imported with settings":"使用随设置导入的主题","Get started":"开始使用","Privacy Notice":"隐私声明","Prohibited Use Policy":"禁止使用政策","Google Antigravity Terms of Service":"Google Antigravity 服务条款","One last thing before getting started…":"开始前的最后一步…","A few things to know, and a couple settings to review.":"了解几项要点，并确认相关设置。","Optimized for you":"为你量身优化","Built to help, not hurt":"安全护航，助你高效","You are in control":"一切尽在掌握","Stay up to date.":"获取最新动态","Telemetry is turned off for your account.":"您的账号已关闭遥测功能。","Here's how you and your agents work together":"您与智能体的协作方式","Build new features":"构建新功能","Hand off a feature and come back to working code.":"将功能需求交给智能体，回来即可收获可用代码。","Debug and fix":"调试与修复","Automatically reproduce bugs, trace causes, test fixes.":"自动复现 Bug、定位根因并验证修复。","Ask about your code or any topic, get clear answers.":"就代码或任何主题提问，获取清晰解答。","Write and edit docs":"撰写与编辑文档","Draft documents, emails, and notes that sound like you.":"起草符合你风格的文档、邮件与笔记。","Let's tailor the experience for you. What best describes your work?":"让我们为你定制体验。以下哪项最符合你的工作？","Custom Flags":"自定义特性开关","Reset overrides":"重置覆盖项","Turn on a flag you don't have":"开启一个未列出的特性开关","Custom flag to turn on":"要开启的自定义特性开关","Feature Environment Override":"特性环境覆盖","Override feature environment":"覆盖特性环境","When enabled, the values below replace the auto-detected OS, host, and user type used for feature gating.":"启用后，下方配置将覆盖用于特性开关判定的自动检测操作系统、宿主与用户类型。","Simulate running on a different OS.":"模拟在其他操作系统上运行。","Simulate a different user cohort (Google, External, Enterprise).":"模拟不同用户群体（Google、外部用户、企业用户）。","Workspace URI Switcher":"工作区 URI 切换器","Workspace URI query parameter":"工作区 URI 查询参数","Workspace URI to switch to":"要切换的工作区 URI","Workspace folder suggestions":"工作区文件夹建议","No matching project folders. Apply to use the custom URI.":"未找到匹配的项目文件夹，点击「应用」将使用自定义 URI。","Developer: Reset Onboarding":"开发者：重置新手引导","Developer: Reset NUX":"开发者：重置新用户体验 (NUX)","Password Prompt Blocked":"已拦截密码输入提示","Allow Next Non-Corp Prompt":"允许下次非企业密码提示","Don't enter corp passwords":"请勿输入企业密码","Typing your corp password here may trigger a Password Alert reset.":"在此输入企业密码可能会触发密码警报重置。","Successfully imported project:":"已成功导入项目：","from AI Studio":"（来自 AI Studio）","This project uses Firebase. Do you want to download the Firebase skill?":"此项目使用了 Firebase，是否下载 Firebase 技能？","Failed to download Firebase skill.":"下载 Firebase 技能失败。","Error occurred during import.":"导入过程中发生错误。","Check again":"重新检查","Frames":"帧序列","Zoom":"缩放","Confirm":"确认","Accept":"接受","Approve":"批准","Decline":"拒绝","Continue":"继续","Enable":"启用","Disable":"禁用","Install":"安装","Restart":"重启","Update":"更新","Manage":"管理","Configure":"配置","Apply":"应用","Reset":"重置","Remove":"移除","Add":"添加","Create":"创建","Skip":"跳过","Validate":"校验","Expand":"展开","Pause":"暂停","Resume":"恢复","Start":"启动","Send":"发送","More":"更多","Help":"帮助","Setup":"配置","Select":"选择","Select...":"请选择...","Custom…":"自定义…","Untitled":"未命名","Pending":"等待中","Error":"错误","Enabled":"已启用","Skipped":"已跳过","Applied":"已应用","Added":"已添加","Saved":"已保存","Unknown":"未知","Recording":"录音中","Processing":"处理中","Loading…":"正在加载…","Loading":"正在加载","Saving...":"正在保存...","Saving…":"正在保存…","Downloading...":"正在下载...","Enabling...":"正在启用...","Installing...":"正在安装...","Installing":"正在安装","Creating…":"正在创建…","Stopping…":"正在停止…","Updating…":"正在更新…","Checking...":"正在检查...","Checking…":"正在检查…","Searching…":"正在搜索…","Skipping...":"正在跳过...","Weekdays":"工作日","Conflict":"冲突","Security":"安全","Protocol":"协议","Uptime":"运行时长","Generations":"生成次数","Sources":"来源","Permission":"权限","Layout":"布局","Details":"详情","Required":"必填","Optional":"可选","Trigger":"触发器","Events":"事件","Scope":"范围","Target":"目标","Conditions":"条件","Variables":"变量","Fields":"字段","Helpers":"辅助函数","Resources":"资源","Category":"分类","Status":"状态","Owner":"所有者","Author":"作者","Website":"网站","Repository":"代码仓库","Logs":"日志","Errors":"错误","Output":"输出","Before":"之前","After":"之后","Agent":"智能体","Agents":"智能体","Skill":"技能","Prompt":"提示词","Name":"名称","Icon":"图标","Color":"颜色","Source":"来源","Days":"天数","Time":"时间","Task":"任务","Where":"位置","When":"时机","Command":"命令","File":"文件","Error:":"错误：","Source:":"来源：","Title:":"标题：","License:":"许可证：","Location:":"位置：","Project ID:":"项目 ID：","Plugin:":"插件：","Domains:":"域名：","Scopes:":"权限范围：","Used for:":"用于：","Working Directory:":"工作目录：","Error Details:":"错误详情：","Error ID:":"错误 ID：","Page title:":"页面标题：","Section header:":"章节标题：","Read resource:":"读取资源：","List resources:":"列出资源：","Files to edit:":"待编辑文件：","Input:":"输入：","Output:":"输出：","Cache:":"缓存：","Trajectory ID:":"轨迹 ID：","Agent ID:":"智能体 ID：","Payload:":"载荷：","Event:":"事件：","Target Tools:":"目标工具：","Definition:":"定义：","Alt text:":"替代文本：","Image URL:":"图片 URL：","Help:":"帮助：","Agent:":"智能体：","Tip:":"提示：","Not available on your plan":"当前方案不可用","Upgrade for access":"升级以获取使用权限","Starter Quota":"入门配额","Higher limits on AI Pro":"升级 AI Pro 获取更高配额","Start paid Pro for Argon & Neon":"升级付费 Pro 方案以使用 Argon 与 Neon","Higher limits on AI Ultra":"升级 AI Ultra 获取更高配额","Upgrade to AI Ultra":"升级至 AI Ultra","(opens in your browser)":"（将在浏览器中打开）",", not available, opens in your browser":"，当前方案不可用，将在浏览器中打开","The Orchestrator's own planner":"Orchestrator 内置规划器","Select a model using the model selector in the input box":"请在输入框的模型选择器中选择一个模型","No models are available for your current project or account. Please check your project settings and IAM permissions.":"当前项目或账号下无可用模型，请检查项目设置与 IAM 权限。","Your quota for this model has been reached.":"该模型的配额已用尽。","You have exhausted your capacity on this model.":"此模型的可用容量已耗尽。","You have exhausted your quota on this model.":"此模型的配额已耗尽。","Our servers are experiencing high traffic right now, please try again in a minute.":"当前服务器访问量较高，请稍后重试。","Organization prepaid wallet is empty":"组织预付费钱包余额不足","Your organization has run out of Antigravity funds. Prompt generation is paused until your administrator adds funds.":"您所在组织的 Antigravity 额度已用尽，管理员充值前将暂停回复生成。","For Antigravity Business consumption options, see":"如需了解 Antigravity Business 用量方案，请参阅","Conversation input":"对话输入框","Canceling":"正在取消","Compacting":"正在压缩","Unread message":"未读消息","Subagent needs approval":"子智能体需要审批","Question waiting":"等待回答问题","Drop to attach":"拖放至此处以添加附件","Collapse queued messages":"收起排队消息","Expand queued messages":"展开排队消息","Message queued.":"消息已加入队列。","Queued message deleted":"已删除排队消息","Queued message loaded into editor":"已将排队消息载入输入框","Queued message sent":"排队消息已发送","It was already sent or couldn't be removed from the queue.":"该消息已发送或无法从队列中移除。","Sends after background work finishes.":"待后台任务完成后发送。","Agent finished. Queued messages send after background work finishes.":"智能体已完成。排队消息将在后台任务结束后发送。","Instead of queueing, try asking the agent to do something after the current task.":"除了排队发送，您也可以直接让智能体在当前任务完成后接着处理。","1 subagent":"1 个子智能体","1 background task":"1 个后台任务","Message subagent, @ to mention":"向子智能体发消息，输入 @ 提及引用","Message subagent, @ to mention, / for actions":"向子智能体发消息，输入 @ 提及引用，/ 触发快捷指令","Mention suggestions":"提及建议","Waiting for attachments to finish uploading…":"正在等待附件上传完成…","Remove attachments before sending":"发送前请先移除附件","Remove or retry failed attachments before sending":"发送前请移除或重试上传失败的附件","Type a message to send":"输入消息以发送","Type a message or attach an image to send":"输入消息或添加图片以发送","Attachments are currently disabled":"当前已禁用附件上传","Attach image":"添加图片","Folders cannot be attached":"无法附加文件夹","Upload failed":"上传失败","Failed to send":"发送失败","Couldn’t send. Try again.":"发送失败，请重试。","Request timed out":"请求超时","Maximum number of attachments reached":"已达到附件数量上限","PDF file size exceeds 10MB limit":"PDF 文件大小超过 10 MB 上限","Document file size exceeds 10MB limit":"文档文件大小超过 10 MB 上限","Zip file size exceeds 20MB limit":"压缩包大小超过 20 MB 上限","Text file size exceeds 1MB limit":"文本文件大小超过 1 MB 上限","Audio file size exceeds 20MB limit":"音频文件大小超过 20 MB 上限","File size exceeds 20MB limit":"文件大小超过 20 MB 上限","Failed to attach file":"附加文件失败","Failed to process image":"处理图片失败","Media upload failed after 3 attempts.":"媒体文件在尝试 3 次后仍上传失败。","Failed to load media":"加载媒体文件失败","TAR.GZ file uploads are not currently supported in remote mode":"远程模式暂不支持上传 TAR.GZ 文件","This file type is not currently supported in remote mode":"远程模式暂不支持此文件类型","1 image attachment":"1 个图片附件","1 video attachment":"1 个视频附件","1 audio attachment":"1 个音频附件","Image attachment":"图片附件","Video attachment":"视频附件","PDF attachment":"PDF 附件","Text attachment":"文本附件","CSV spreadsheet attachment":"CSV 表格附件","JSON attachment":"JSON 附件","Markdown attachment":"Markdown 附件","Audio attachment":"音频附件","Document attachment":"文档附件","Zip attachment":"压缩包附件","File attachment":"文件附件","Audio clip":"音频片段","Code snippet":"代码片段","Docs, Sheets, Slides, and folders":"文档、表格、演示文稿与文件夹","Browse MCP resources":"浏览 MCP 资源","Browse rules":"浏览规则","Attach terminal output":"附加终端输出","Search workspace files":"搜索工作区文件","Search workspace folders":"搜索工作区文件夹","Recently opened":"最近打开","Waiting for response... (Esc to minimize)":"正在等待回复...（按 Esc 最小化）","Reply to /help... (Esc to minimize)":"回复 /help...（按 Esc 最小化）","Press Ctrl+Enter to send, Enter for a new line.":"按 Ctrl+Enter 发送，按 Enter 换行。","Cmd+click to open":"按住 Cmd 并点击打开","Ctrl+click to open":"按住 Ctrl 并点击打开","(opens in external browser)":"（将在外部浏览器中打开）","(opens in a new tab)":"（将在新标签页中打开）","Live chat":"实时语音对话","Start Live Chat":"开启实时语音对话","End Live chat":"结束实时语音对话","End Voice mode":"结束语音模式","Live chat in progress":"实时语音对话进行中","Voice mode in progress":"语音模式进行中","Write a message":"输入消息","Close message":"收起消息输入","Back to chat":"返回对话","Mute mic":"静音麦克风","Unmute mic":"取消麦克风静音","Stop Recording and Send":"停止录音并发送","Finalizing...":"正在完成...","Live transcript":"实时语音转写","Voice transcript":"语音转写记录","Copied transcript":"已复制转写内容","Previous voice":"上一个音色","Next voice":"下一个音色","Clear and friendly":"清晰亲切","Confident and clear":"自信清晰","Warm and engaging":"温暖富有感染力","Warm and approachable":"温和亲和","Deep and velvety":"低沉醇厚","Light and precise":"轻盈精准","Still connecting…":"仍在连接中…","No mic audio detected":"未检测到麦克风音频输入","Using system default microphone":"正在使用系统默认麦克风","Voice recording is unavailable while the Chief of Staff mic is on":"幕僚长麦克风开启期间无法使用语音录音","Audio streaming transcription not available":"流式音频转写不可用","Speech recognition service is failing, and the current model doesn't support direct audio file input.":"语音识别服务异常，且当前模型不支持直接输入音频文件。","Check that the microphone is unmuted and the right input device is selected.":"请检查麦克风是否已取消静音，并确认已选择正确的输入设备。","Microphone access is blocked by your operating system. Grant microphone permission in System Settings and try again.":"操作系统已阻止访问麦克风，请在「系统设置」中授予麦克风权限后重试。","No microphone was found on this machine. Connect or enable an input device and try again.":"此设备未检测到麦克风，请连接或启用音频输入设备后重试。","Microphone blocked in browser site settings.":"浏览器站点设置已阻止访问麦克风。","Allow microphone access to start Voice":"允许访问麦克风以开启语音模式","Microphone off in System Settings > Privacy & Security > Microphone.":"麦克风权限在「系统设置 > 隐私与安全性 > 麦克风」中处于关闭状态。","Microphone off in Settings > Privacy & security > Microphone.":"麦克风权限在「设置 > 隐私和安全性 > 麦克风」中处于关闭状态。","Microphone blocked in system settings.":"系统设置已阻止访问麦克风。","No microphone found. Connect one.":"未检测到麦克风，请先连接设备。","Microphone is in use or unavailable.":"麦克风正被占用或暂不可用。","Microphone didn't respond.":"麦克风无响应。","Your sign-in needs an update.":"您的登录状态需要更新。","to use Voice.":"以使用语音模式。","Microphone blocked. Allow in":"麦克风已被阻止，请开启权限：","Microphone blocked. Allow in System Settings.":"麦克风已被阻止，请在「系统设置」中允许访问。","Microphone blocked. Allow in Privacy Settings.":"麦克风已被阻止，请在「隐私设置」中允许访问。","Privacy Settings":"隐私设置","System Settings":"系统设置","Filter feed":"筛选动态","You're all caught up":"所有动态均已处理","All caught up":"已全部处理","Nothing in this view":"当前视图暂无内容","Nothing needs your attention right now. New deliverables, docs, and agent updates will appear here.":"目前没有需要处理的事项，新的交付物、文档与智能体动态将显示在此处。","Everything here is handled. Switch back to All to see the rest of your stream.":"此处内容均已处理，切换回「全部」可查看其余动态。","Collapse panel":"收起面板","Expand panel":"展开面板","Back to split view":"恢复分栏视图","Expand full view":"展开全屏视图","Resize details panel":"调整详情面板宽度","Deliverable":"交付物","Screenshot":"截图","Latest screenshot":"最新截图","Run error":"运行错误","Subagent worker":"子智能体工作节点","Open parent":"打开父对话","Open parent conversation":"打开父对话","Parent Conversation":"父对话","Parent thread":"父线程","View plan":"查看计划","Comment on plan":"评论计划","Open doc":"打开文档","Inspect":"检查","Mark done":"标为已完成","Marked done":"已标为完成","Doc reviewed":"文档已审阅","Run cleared":"已清除运行记录","Subagent cleared":"已清除子智能体动态","Approve & run":"批准并运行","Approve & proceed":"批准并继续","Approved — continuing":"已批准 — 正在继续","Skipped command":"已跳过命令","Review details":"查看详情","Respond":"回复","Looks good":"没问题","Pick →":"选择 →","Open linked conversation":"打开关联对话","Reply, or approve with changes…":"回复，或附带修改意见批准…","Steer while it works…":"在运行期间随时引导调整…","Ask for a follow-up…":"继续追问…","Pick this back up…":"继续此对话…","Waiting on you":"等待您的处理","Ready to review":"待您审查","Ready for your review.":"已就绪，请审阅。","Ready for your review and sign-off.":"已就绪，请审阅并确认。","Document created and ready to review.":"文档已生成，可进行审阅。","Published site ready to view.":"网站已发布，可供查看。","Deliverable ready to review.":"交付物已就绪，可供审阅。","Needs permission to continue.":"需要您的权限批准以继续执行。","Scheduled run is waiting for your input.":"定时任务运行中，等待您的输入。","Scheduled automation is running now.":"定时自动化任务正在运行。","Scheduled run finished.":"定时任务运行已完成。","Cloud automation credentials expired — re-authorize to resume scheduled runs.":"云端自动化凭证已过期 — 请重新授权以恢复定时运行。","Cloud automation credentials expire soon — renew to keep runs going.":"云端自动化凭证即将过期 — 请及时续期以保持运行。","Subagent is blocked and needs your decision.":"子智能体已阻塞，等待您的决策。","Subagent stopped with an error before finishing.":"子智能体在完成前因错误停止。","Scheduled automation":"定时自动化","Scheduled run":"定时运行","New Personal Agent":"新建个人智能体","New Team Agent":"新建团队智能体","Non-admin":"非管理员","Search by name or identity…":"按名称或身份搜索…","Filter agents…":"筛选智能体…","Agents Options":"智能体选项","Agent name":"智能体名称","Agent goal":"智能体目标","What should this agent accomplish?":"希望此智能体完成什么目标？","Subagent":"子智能体","Subagent Conversation":"子智能体对话","Agent Script":"智能体脚本","Loading subagent...":"正在加载子智能体...","Subagent ended":"子智能体已结束","Collapse subagents":"收起子智能体","Expand subagents":"展开子智能体","Killed":"已终止","Working...":"正在工作中...","This subagent was killed and can no longer be messaged.":"此子智能体已终止，无法继续发送消息。","Background Task":"后台任务","Stop Task":"停止任务","Not running":"未运行","Failed to list custom agents":"获取自定义智能体列表失败","Agent data is not available":"智能体数据不可用","You can follow the workers in the Dashboard, and I'll post an update when something finishes or needs you.":"您可以在面板中关注各工作节点进度，任务完成或需要您介入时我会第一时间同步。","Latest action":"最新动态","The coordinator asked. Answer it in its chat.":"协调器发起了提问，请在对应对话中回复。","Could not load earlier posts":"无法加载更早的消息","Could not export GIF.":"无法导出 GIF。","Could not download GIF from embedded pane.":"无法从内嵌面板下载 GIF。","Nothing to export yet.":"暂无可导出的内容。","Resolve conversation":"标为已解决","Moved to Resolved.":"已移至「已解决」。","Returned conversation to Inbox":"已将对话移回收件箱","Conversation resolved":"对话已解决","Recent Conversations":"最近对话","No matching conversations":"未找到匹配的对话","No archived conversations":"暂无已归档对话","Other conversation":"其他对话","No conversation":"无对话","Outside of Project":"项目外对话","New Conversation in Workspace":"在工作区中新建对话","Edit Conversation Title":"编辑对话标题","Edit title":"编辑标题","Marked 1 conversation as read":"已将 1 条对话标为已读","This conversation is not on disk. Delete it to remove it from your sidebar.":"此对话已不在磁盘上，请删除以将其从侧边栏移除。","The conversation could not be loaded because its data was not found.":"找不到对话数据，无法加载此对话。","This conversation is also open in another app. Sending messages from both may cause conflicts.":"此对话同时在另一个应用中打开，两边同时发送消息可能会引发冲突。","Dismiss conversation open elsewhere warning":"关闭多处打开警告","This conversation is in a different workspace.":"此对话位于另一个工作区。","This project is associated with a different workspace.":"此项目关联了另一个工作区。","Workspaces are not available for this project":"此项目暂不支持工作区","A folder in this project could not be loaded because its location is invalid.":"由于路径无效，此项目中的一个文件夹无法加载。","Create a Project":"创建项目","Set Project Name":"设置项目名称","Project already exists":"项目已存在","Unknown Project":"未知项目","1 active conversation":"1 条活动对话","Group Actions":"分组操作","Open Tabs":"已打开的标签页","Sidecar View":"Sidecar 视图","Sidecar disabled":"Sidecar 已禁用","Search files...":"搜索文件...","Search conversations, commands, and code...":"搜索对话、命令和代码...","Select category to search...":"选择要搜索的分类...","Type to search file contents":"输入关键词以搜索文件内容","Search Projects…":"搜索项目…","Search Workspaces…":"搜索工作区…","Search Recent Workspaces":"搜索最近的工作区","Search...":"搜索...","Searching...":"正在搜索...","No results found":"未找到结果","No matching items":"未找到匹配项","Select an option":"选择一个选项","Select an option...":"请选择一个选项...","Select Resource(s)":"选择资源","Select Folder(s)":"选择文件夹","Add Resource":"添加资源","Failed to create folder. Please try again.":"创建文件夹失败，请重试。","Folder doesn't exist":"文件夹不存在","Cannot parse folder URI.":"无法解析文件夹 URI。","Failed to create new workspace":"创建新工作区失败","Clone locally":"克隆到本地","Side Question Conversation Log":"旁路提问会话日志","Loading messages":"正在加载消息","Loading newer messages":"正在加载更新的消息","Loading older messages…":"正在加载更早的消息…","Searching older messages…":"正在搜索更早的消息…","Loaded older messages":"已加载更早的消息","Couldn't load older messages — retry":"无法加载更早的消息 — 点击重试","Couldn't load older messages, retry":"无法加载更早的消息，重试","Couldn't load older messages. Try again.":"无法加载更早的消息，请重试。","Scroll turns up":"向上滚动对话轮次","Scroll turns down":"向下滚动对话轮次","Expand message":"展开消息","View archived in the sidebar (Customize Sidebar).":"可在侧边栏查看已归档对话（通过「自定义侧边栏」开启）。","Not now":"暂不","Review permissions":"审查权限","Open Remote Control":"打开远程控制","Invite now":"立即邀请","Customization":"自定义项","A customization failed to load":"有 1 个自定义项加载失败","Failed to load your customizations. Please try again.":"加载自定义项失败，请重试。","Find skills, agents, and more in the Marketplace.":"前往插件市场发现更多技能、智能体与扩展。","Featured":"精选推荐","See more":"查看更多","Active Skills":"已启用技能","Most popular matches first":"按最热门匹配优先排序","Most popular first":"按最热门优先排序","Clear category":"清除分类筛选","Open skill page":"打开技能详情页","Open plugin page":"打开插件详情页","No MCP servers available.":"暂无可用的 MCP 服务器。","No MCP servers yet. Use Add to browse the store.":"尚未配置 MCP 服务器，点击「添加」浏览插件商店。","No skills or rules yet.":"暂无技能或规则。","No skills or rules match this filter.":"没有符合当前筛选条件的技能或规则。","No custom agents yet.":"暂无自定义智能体。","No apps available.":"暂无可用应用。","No apps connected yet. Connect one from Marketplace.":"尚未连接任何应用，可前往插件市场添加连接。","Plugin disabled":"插件已禁用","Plugins are disabled by your organization.":"您的组织已禁用插件功能。","The plugin marketplace is disabled by your organization.":"您的组织已禁用插件市场。","Plugins are unavailable until your organization's policy loads.":"在组织策略加载完成前，插件暂不可用。","Disabled by your organization":"已被您的组织禁用","Org required":"组织必选","Org recommended":"组织推荐","Required by your organization":"您的组织要求启用","managed by your organization":"由您的组织托管","Stopping...":"正在停止...","Uninstalling...":"正在卸载...","Removing...":"正在移除...","Add & apply":"添加并应用","Enable & apply":"启用并应用","Bundled With the App":"应用内置","Listed in Your Config":"列于您的配置中","Found in This Workspace":"发现于当前工作区","Connected account":"已连接账号","Reconnect account":"重新连接账号","Disconnect account":"断开账号连接","Account connected.":"账号已连接。","No sign-in required. This app is ready to use.":"无需登录，此应用已可直接使用。","This plugin requires authentication before the agent can use its tools.":"使用此插件工具前，需要先完成身份认证。","Sign-in is currently unavailable.":"当前无法进行登录。","Sign-in didn't finish. Try again.":"登录未完成，请重试。","Copied sign-in link to clipboard":"已将登录链接复制到剪贴板","Switched to authorization code sign-in":"已切换为授权码登录方式","Authorization code sign-in is unavailable in this version.":"当前版本不支持授权码登录。","Couldn't load plugin configuration.":"无法加载插件配置。","Configuration saved.":"配置已保存。","Add your API key or configuration to use this plugin.":"请添加您的 API 密钥或相关配置以使用此插件。","Credentials stay on this machine and are only sent to the domains listed.":"凭证仅保存在本机，且只会发送至所列域名。","Other credentials stay on this machine.":"其余凭证仅保存在本机。","Credentials are only sent to the domains listed.":"凭证仅会发送至所列域名。","API key":"API 密钥","Basic auth":"基础认证 (Basic Auth)","Paste key":"粘贴密钥","Paste new key":"粘贴新密钥","Configure MCP Server":"配置 MCP 服务器","Enter the required configuration values to install this MCP server.":"请输入所需配置项以安装此 MCP 服务器。","Configuration parameters are required before this server can be started":"启动此服务器前需先填写配置参数","MCP server":"MCP 服务器","Unknown Server":"未知服务器","MCP App":"MCP 应用","UI Plugin (SidePanel)":"界面插件（侧边栏）","Scheduled Task":"定时任务","Sign out of this server?":"确定要退出此服务器的登录状态吗？","Could not determine MCP config file path":"无法确定 MCP 配置文件路径","No method available to open MCP config file":"没有可用的方式打开 MCP 配置文件","Failed to open MCP config file":"打开 MCP 配置文件失败","Could not determine MCP config file path. Please check your home directory settings.":"无法确定 MCP 配置文件路径，请检查您的主目录设置。","Could not read MCP config file":"无法读取 MCP 配置文件","Error starting sign-in: this host can't start it":"启动登录失败：当前主机不支持发起登录","Click to disable tool":"点击禁用此工具","Click to enable tool":"点击启用此工具","Plugin operations are not supported in this environment.":"当前环境不支持插件操作。","Failed to load plugins":"加载插件失败","Failed to load plugins. Please try again.":"加载插件列表失败，请重试。","Failed to load plugin. Please try again.":"加载插件详情失败，请重试。","Failed to load more plugins. Please try again.":"加载更多插件失败，请重试。","Failed to load marketplace bundles. Please try again.":"加载插件市场组合包失败，请重试。","Failed to load bundle. Please try again.":"加载插件组合包失败，请重试。","Plugin installation is not available.":"插件安装功能暂不可用。","Failed to add plugin.":"添加插件失败。","Failed to add plugin. Please try again.":"添加插件失败，请重试。","Bundle installation is not available.":"插件组合包安装功能暂不可用。","Failed to add bundle.":"添加组合包失败。","Failed to add bundle. Please try again.":"添加组合包失败，请重试。","Bundle membership updates are not available.":"暂不支持更新组合包成员。","Failed to update the bundle.":"更新组合包失败。","Failed to update the bundle. Please try again.":"更新组合包失败，请重试。","Plugin removal is not available.":"插件移除功能暂不可用。","Failed to delete plugin.":"删除插件失败。","Failed to delete plugin. Please try again.":"删除插件失败，请重试。","Skill deletion is not available.":"技能删除功能暂不可用。","Failed to delete skill.":"删除技能失败。","Failed to delete skill. Please try again.":"删除技能失败，请重试。","Failed to toggle plugin. Please try again.":"切换插件状态失败，请重试。","Failed to load resources":"加载资源失败","Unnamed rule":"未命名规则","Name unavailable":"名称不可用","System Prompt":"系统提示词","Fires before a tool step executes.":"在工具步骤执行前触发。","Fires after a tool step completes.":"在工具步骤完成后触发。","Fires before the model is called.":"在调用模型前触发。","Fires after tool calls finish.":"在工具调用结束后触发。","Fires when the execution loop terminates.":"在执行循环终止时触发。","Command is required":"请填写命令","Must be positive":"必须为正数","Hook with this name already exists":"已存在同名的钩子","Are you sure you want to delete this handler?":"确定要删除此处理程序吗？","Are you sure you want to delete this hook card?":"确定要删除此钩子卡片吗？","Workflows are changing on October 19th—stay tuned for updates. You can use the agent to migrate your workflows.":"工作流将于 10 月 19 日迎来变更，敬请关注更新。您可使用智能体协助迁移现有工作流。","Kept outside your environment and sent only on requests to allowed hosts.":"保存在运行环境外部，仅在请求所允许的主机时附带发送。","Enter value":"输入值","Env var (optional)":"环境变量名（可选）","Add env secret":"添加环境密钥","Add secret":"添加密钥","Replace Variable":"替换变量","Replace Secret":"替换密钥","Save Variable":"保存变量","Save Secret":"保存密钥","Name is required.":"名称为必填项。","Secret value is required.":"密钥值为必填项。","At least one allowed host is required.":"请至少指定一个允许的主机。","Cookie name is required.":"Cookie 名称为必填项。","Query param is required.":"查询参数名称为必填项。","Key can only use letters, numbers, and underscores, and cannot start with a number or $.":"键名只能包含字母、数字和下划线，且不能以数字或 $ 开头。","Environment variable name can only use letters, numbers, and underscores, and cannot start with a number or $.":"环境变量名只能包含字母、数字和下划线，且不能以数字或 $ 开头。","Approximate; may start a few minutes later":"此为大致时间，实际可能延后几分钟启动","Your changes were not saved. Please try again.":"您的更改尚未保存，请重试。","Failed to save changes.":"保存更改失败。","Credentials for one or more automations have expired.":"一个或多个自动化任务的凭证已过期。","Credentials for one or more automations expire in less than a week.":"一个或多个自动化任务的凭证将在一周内过期。","Credentials expiring soon. Refresh credentials to keep this automation running":"凭证即将过期，请及时刷新以保持自动化任务正常运行","Credentials expired. This automation will not run until credentials are refreshed":"凭证已过期，刷新凭证前此自动化任务将暂停运行","Custom schedule":"自定义定时计划","Always on":"常驻运行","Schedule type":"定时类型","Event type":"事件类型","Enter a prompt for the agent to run...":"输入要让智能体执行的提示词...","Runs in a cloud environment":"在云端环境中运行",", read-only":"，只读","on this computer.":"（在本机运行）。","Needs Target":"需要指定目标","Invalid CEL":"CEL 表达式无效","Incompatible event type":"事件类型不兼容","Missing required field":"缺少必填字段","One or more, comma-separated":"可填写一项或多项，使用逗号分隔","A bash script run in your cloud environment after cloning repositories (or configure interactively in chat with /env-setup).":"克隆代码仓库后在云端环境中执行的 Bash 脚本（也可在对话中输入 /env-setup 交互式配置）。","Settings search results":"设置搜索结果","Agent Settings":"智能体设置","Project General":"项目常规设置","Project Folders":"项目文件夹","Project Agent":"项目智能体","From settings":"来自设置","This setting is turned off for your account.":"您的账号已关闭此设置。","Always allowed":"始终允许","Any resource":"任意资源","Allowed in this conversation":"仅限当前对话允许","Always allowed in this project":"在此项目中始终允许","Needs your approval":"需要您的批准","Requires manual confirmation.":"需要手动确认。","Terminal commands automatically proceed inside the sandbox. A command that needs to leave the sandbox proceeds only if an agent judges it reversible, and otherwise requests review.":"终端命令在沙盒内会自动放行；需要离开沙盒的命令仅在智能体判断可逆时自动执行，否则请求审阅。","The agent always asks for confirmation before executing terminal commands (except those in the Allow list).":"智能体在执行终端命令前始终请求确认（白名单中的命令除外）。","Terminal command automatically proceeds if the command runs inside the sandbox. Otherwise, it requests review.":"终端命令在沙盒内运行时会自动放行，否则请求审阅。","Administrator access (UAC)":"管理员权限 (UAC)","Grant one-time administrator access":"授予一次性管理员权限","Grant permission":"授予权限","Input required":"需要您的输入","Waiting for your input":"正在等待您的输入","Requesting a one-time administrator (UAC) elevation":"正在请求一次性管理员 (UAC) 提权","Waiting for approval to grant administrator access":"正在等待批准授予管理员权限","Run (unsandboxed)":"在沙盒外运行","Yes, allow":"是，允许","Yes, allow this time":"是，仅本次允许","Yes, allow for this task":"是，在此任务中允许","Yes, allow in this conversation":"是，在此对话中允许","Yes, allow for this conversation":"是，在此对话中允许","Yes, always allow in this project":"是，在此项目中始终允许","Yes, always allow":"是，始终允许","Yes, and always allow":"是，并始终允许","Yes, and always allow in this conversation":"是，并在此对话中始终允许","Yes, allow this download":"是，允许此次下载","Allow the browser agent to download a file?":"是否允许浏览器智能体下载文件？","Send command input?":"是否发送命令输入？","Failed to send command input":"发送命令输入失败","Save & Continue":"保存并继续","Failed to resolve permissions. Please try again.":"解析权限失败，请重试。","Please fill out all required argument values before continuing.":"继续前请填写所有必填参数。","Failed to update permissions. Please try again.":"更新权限失败，请重试。","Allowed ✓":"已允许 ✓","Waiting…":"等待中…","Needs relaunch":"需要重启","Open System Settings ↗":"打开系统设置 ↗","Open ↗":"打开 ↗","Reopen ↗":"重新打开 ↗","Settings ↗":"设置 ↗","Copy output":"复制输出","Enter target...":"输入目标...","This shortcut is reserved by browser tabs and may not trigger in Web mode. It works in the Desktop Hub or installed PWA.":"此快捷键已被浏览器标签页占用，在网页模式下可能无法触发，可在桌面端 Hub 或已安装的 PWA 应用中正常使用。","Authenticating...":"正在验证身份...","Authentication failed":"身份验证失败","Continue with SSO":"使用 SSO 继续","Submit Appeal":"提交申诉","Your session has expired. Please log back in to continue.":"登录会话已过期，请重新登录以继续。","There was an error with your authentication. To log in, click":"身份验证出错，请点击","To use the agent, please login":"如需使用智能体，请点击","Log in to use the agent":"请登录以使用智能体","Please sign in using the Antigravity sidebar panel to view this page.":"请先在 Antigravity 侧边栏面板中登录以查看此页面。","You cannot sign out from Remote Control. Please sign out on your local application.":"无法在远程控制中退出登录，请在本地应用中退出。","You are logged in using Application Default Credentials (ADC). To log out, undo any changes to ~/.gemini/config/config.json (or unset AGY_ADC_AUTH if launched from terminal) and restart the application.":"您当前通过应用程序默认凭证 (ADC) 登录。如需退出，请撤销对 ~/.gemini/config/config.json 的修改（若从终端启动请取消设置 AGY_ADC_AUTH），然后重启应用。","You are logged in using environment credentials and cannot sign out from the application.":"您当前通过环境凭证登录，无法在应用内退出登录。","A Google Cloud project is required to use Antigravity.":"使用 Antigravity 需要关联 Google Cloud 项目。","A license or project selection is required to use Antigravity.":"使用 Antigravity 需要先选择许可证或项目。","This Google Cloud project is not supported. Input a different project, or sign in with another account.":"不支持此 Google Cloud 项目，请输入其他项目或切换账号登录。","Use Antigravity through your Gemini subscription.":"通过您的 Gemini 订阅使用 Antigravity。","Pay only for the tokens you use, billed through Gemini platform.":"按实际消耗的 Token 计费，通过 Gemini 平台结算。","Not configured":"未配置","Auto-assignment not configured":"未配置自动分配","Failed to inspect license for this project":"检查此项目的许可证失败","Verify that these licenses were provided by your administrator and that you trust the project ID before proceeding. Account activity and data may be logged by your organization.":"继续前请确认这些许可证由您的管理员提供，且您信任该项目 ID。账号活动与数据可能会被您的组织记录。","Your Antigravity use will be associated with provided project. Make sure you trust the project ID before proceeding. Account activity and data may be logged by your organization.":"您的 Antigravity 使用记录将与所提供的项目关联。继续前请确认您信任该项目 ID，账号活动与数据可能会被您的组织记录。","Thank you! Your feedback has been submitted successfully.":"感谢您的反馈！内容已成功提交。","An error occurred while submitting your feedback. Please try again.":"提交反馈时出错，请重试。","For any feedback that does not fit into the above categories.":"适用于不属于上述分类的其他任何反馈。","Describe the feature you would like to see...":"描述您希望新增的功能...","Describe your auth or billing issue...":"描述您遇到的认证或计费问题...","Describe your Remote Control issue...":"描述您遇到的远程控制问题...","Enter your feedback here...":"在此输入您的反馈...","Please provide a more detailed description (at least 10 characters).":"请提供更详细的描述（至少 10 个字符）。","Please provide more detailed steps to reproduce (at least 5 characters).":"请提供更详细的复现步骤（至少 5 个字符）。","QR code":"二维码","Notification":"通知","Download this site as an app to get notified when the agent needs your attention or completes a task.":"将此站点安装为应用，以便在智能体需要您处理或完成任务时收到通知。","Get notified when the agent needs your attention or completes a task.":"当智能体需要您处理或完成任务时接收通知。","Choose whether to be notified when the agent needs your attention or completes a task.":"选择在智能体需要您处理或完成任务时是否发送通知。","Allow Gemini to notify you when the agent needs your attention or completes a task.":"允许 Gemini 在智能体需要您处理或完成任务时向您发送通知。","Hide token":"隐藏令牌","Show token":"显示令牌","Could not reach GitHub to validate the token. Check your connection.":"无法连接 GitHub 以校验令牌，请检查网络连接。","Invalid GitHub token. Please check the token and try again.":"GitHub 令牌无效，请检查后重试。","Could not determine the GitHub username for this token.":"无法获取此令牌对应的 GitHub 用户名。","Failed to validate the saved GitHub token.":"校验已保存的 GitHub 令牌失败。","Failed to save token to ~/.env":"将令牌保存到 ~/.env 失败","Connect GitHub: Run gh auth login in a terminal":"连接 GitHub：请在终端中运行 gh auth login","Token rejected":"令牌被拒绝","Repository access required":"需要代码仓库访问权限","Rate limited":"触发速率限制","Request failed":"请求失败","No access":"无访问权限","Terms and Privacy:":"服务条款与隐私政策：","(excluding product analytics data)":"（不含产品分析数据）","AI coding agents are known to have certain security risks, including autonomous code execution, data exfiltration, prompt injection and supply chain risks. Ensure that you monitor and verify all actions taken by the agent.":"AI 编程智能体存在一定安全风险，包括自主代码执行、数据外泄、提示词注入及供应链风险。请务必监督并核验智能体执行的所有操作。","Automated safeguards help to protect your conversations from insecure or unsafe content. That being said, users should be aware of potential agentic risks, including data exfiltration.":"自动化防护机制有助于保护您的对话免受不安全内容影响，但仍需留意潜在的智能体风险（包括数据外泄）。","Validation failed. Please verify requirements and try again.":"校验失败，请核对要求后重试。","An error occurred while checking the port. Please try again.":"检查端口时发生错误，请重试。","Disconnected":"已断开连接","Couldn't connect":"无法连接","Reconnecting…":"正在重新连接…","Open SSH Host":"打开 SSH 主机","Connect to SSH Host":"连接到 SSH 主机","Hide from this list":"从此列表中隐藏","Show in the list again":"重新在列表中显示","No matching hosts":"未找到匹配的主机","No hosts in ~/.ssh/config yet":"~/.ssh/config 中暂无主机配置","A host can't contain spaces.":"主机名不能包含空格。","Lost connection to the remote instance. Please wait a minute or refresh the page.":"与远程实例的连接已断开，请稍候片刻或刷新页面。","Lost connection to the language server. Agent features may not work.":"与语言服务器的连接已断开，智能体功能可能无法正常使用。","The Hub sent an unexpected response.":"Hub 返回了意外响应。","Conversation is not open in this Hub window":"此对话未在当前 Hub 窗口中打开","Browser Configuration Required":"需要配置浏览器","Browser control is gated in remote sessions.":"远程会话中浏览器控制受限。","Remote Debugging Required":"需要启用远程调试","DevTools port is still closed. Please make sure Chrome is running with remote debugging enabled.":"DevTools 端口仍处于关闭状态，请确认 Chrome 已启用远程调试并正在运行。","New Preview":"新建预览","New Browser":"新建浏览器","Browser Subagent Viewer":"浏览器子智能体视图","Browser Task":"浏览器任务","Browser: you took over":"浏览器：您已接管控制","Using browser":"正在使用浏览器","Using browser · Thinking…":"正在使用浏览器 · 正在思考…","Loading browser steps…":"正在加载浏览器步骤…","Browser task still running…":"浏览器任务仍在运行…","1 browser step":"1 个浏览器步骤","The browser subagent has been disabled by your administrator. Contact your administrator to enable browser use.":"管理员已禁用浏览器子智能体，请联系管理员开启浏览器功能。","Browser tools are not available in the Antigravity Android desktop app.":"Antigravity Android 桌面应用中暂不支持浏览器工具。","Browser tools are disabled in the Antigravity Android desktop app.":"浏览器工具已在 Antigravity Android 桌面应用中禁用。","Clear visited URLs and autocomplete suggestions from side panel preview.":"清除侧边栏预览中的访问记录与自动补全建议。","Downloads, in progress":"下载进行中","Exit inspect element mode (Esc)":"退出检查元素模式 (Esc)","Failed to capture screenshot":"截取屏幕截图失败","Failed to approve browser interaction":"批准浏览器交互操作失败","Failed to reject browser interaction":"拒绝浏览器交互操作失败","You're viewing a blank page":"您正在查看空白页","You're viewing a local or shared file":"您正在查看本地或共享文件","Your connection to this site is not secure":"您与此网站的连接不安全","Your connection to this site is not fully secure":"您与此网站的连接并非完全安全","Connection is secure":"连接安全","Connection security information is not available for this page":"此页面暂无连接安全信息","Not secure":"不安全","Certificate is valid":"证书有效","Certificate is not valid":"证书无效","The certificate has expired or is not yet valid.":"证书已过期或尚未生效。","The certificate is not issued by a trusted authority.":"证书并非由受信任的机构颁发。","The certificate is not valid for this site.":"证书不适用于此网站。","The certificate has been revoked.":"证书已被吊销。","This site cannot provide a secure connection.":"此网站无法提供安全连接。","This site uses an unsupported TLS protocol or cipher suite.":"此网站使用了不受支持的 TLS 协议或加密套件。","This page says":"此页面显示","An embedded page on this page says":"此页面中的嵌入式页面显示","Server-Sent Events are not supported in sandbox preview":"沙盒预览暂不支持 Server-Sent Events (SSE)","Sandbox is not running":"沙盒未在运行","Invalid loopback URL":"无效的本地回环 URL","Some sites block embedding (via X-Frame-Options or CSP) and will show a fallback message. Blocked-page detection is best-effort (based on a load timeout), so it may occasionally be wrong. Use \"Open in new tab\" if a page doesn't load.":"部分网站通过 X-Frame-Options 或 CSP 禁止嵌入加载并显示回退提示。拦截检测基于加载超时尽力判断，偶有误判。若页面无法加载，请点击「在新标签页中打开」。","Back to all agents":"返回全部智能体","Focus this tile":"聚焦此窗口","Connecting to the live preview…":"正在连接实时预览…","Live preview unavailable · no live view service":"实时预览不可用 · 实时视图服务不可用","Live preview unavailable · not installed":"实时预览不可用 · 未安装","Hidden by policy":"已按策略隐藏","Starting preview…":"正在启动预览…","Stream ended":"画面流已结束","Waiting for video…":"正在等待视频画面…","A password or secure field is on screen.":"屏幕上正显示密码或安全输入框。","This app is not allowed in previews.":"策略不允许预览此应用。","This page is not allowed in previews.":"策略不允许预览此页面。","The window title matches a privacy rule.":"窗口标题命中了隐私保护规则。","Hidden by the preview policy.":"已根据预览策略隐藏。","Paused":"已暂停","typing…":"正在输入…","scroll ↕":"滚动 ↕","no live view service":"实时视图服务不可用","not installed":"未安装","View Stacked Diff":"上下堆叠对比","View Split Diff":"左右分栏对比","Collapse Diffs":"收起差异上下文","Expand Diffs":"展开差异上下文","Show Whitespace Changes":"显示空白字符变更","Hide Whitespace Changes":"隐藏空白字符变更","Viewing Diff":"正在查看差异","View File":"查看文件","Collapse All":"全部收起","Expand All":"全部展开","Review Changes":"审查更改","All changes since the branch point":"自创建分支以来的全部更改","Diff contents are no longer available.":"差异内容已不可用。","Failed to load diff contents.":"加载差异内容失败。","Failed to load diff.":"加载差异对比失败。","Binary file not shown":"不显示二进制文件","Directory not shown":"不显示目录","Environment paused":"运行环境已暂停","Resume it to see its git changes.":"恢复运行环境后即可查看 Git 更改。","Describe your changes, or leave empty to auto-generate":"描述您的更改，或留空以自动生成提交说明","Describe your changes":"描述您的更改","Commit staged changes":"提交已暂存的更改","Stage and commit all changes":"暂存并提交全部更改","Amend staged changes into the current commit":"将已暂存的更改修改合并至当前提交","Stage and amend all changes into the current commit":"暂存并将全部更改修改合并至当前提交","Generating commit message...":"正在生成提交说明...","Timed out waiting for commit message generation":"等待生成提交说明超时","No commit to amend":"没有可修改的提交","No changes to amend":"没有可并入修改提交的更改","Amending...":"正在修改提交...","Resolve conflicts first":"请先解决冲突","No remote configured":"尚未配置远程仓库","No commits to push":"没有可推送的提交","Not on a branch":"当前不在任何分支上","No commits yet":"暂无提交记录","Repo default":"仓库默认分支","No branches":"无分支","Loading branches…":"正在加载分支…","Couldn't load branches":"无法加载分支列表","No branches found":"未找到分支","Created a new branch on GitHub.":"已在 GitHub 上创建新分支。","The branch was pushed to GitLab.":"分支已推送至 GitLab。","Created a new branch on Origin.":"已在 Origin 上创建新分支。","The change was pushed to Gerrit.":"更改已推送至 Gerrit。","The remote shared a link for this push.":"远程仓库为此推送返回了一个链接。","Open a pull request":"创建拉取请求 (PR)","Open a merge request":"创建合并请求 (MR)","Open the change":"查看此更改","Staged":"已暂存","Working copy":"工作副本","Clone current workspace into a new independent workspace":"将当前工作区克隆为新的独立工作区","Creating environment...":"正在创建运行环境...","Issue numbers":"Issue 编号","Issue actions":"Issue 操作","Pull request numbers":"PR 编号","Pull request actions":"PR 操作","Branch names":"分支名称","Branch actions":"分支操作","Artifact":"交付工件","Artifact Viewer":"交付工件视图","Artifact not found":"未找到交付工件","No artifacts generated":"尚未生成交付工件","Export Artifact":"导出交付工件","Upload to Google Drive":"上传到 Google Drive","Uploading to Drive…":"正在上传到 Google Drive…","Saved!":"已保存！","Link copied to clipboard":"链接已复制到剪贴板","Leave a comment":"添加评论","Add Comment":"添加评论","Save Comment":"保存评论","Add a message...":"添加留言...","Add an optional message, ⏎ to submit comments":"添加可选留言，按 ⏎ 提交评论","Proceed with implementation plan":"继续执行实施计划","Failed to submit comment. Please try again.":"提交评论失败，请重试。","Cannot revert messages with file comments":"包含文件评论的消息无法撤回","Requested changes":"已请求修改","Approved":"已批准","Posting...":"正在发布...","Open video preview":"打开视频预览","Open image preview":"打开图片预览","Open Mermaid diagram preview":"打开 Mermaid 图表预览","Enlarged media":"放大媒体预览","Unable to load preview media.":"无法加载预览媒体。","Click to load":"点击加载","Muted":"已静音","Full screen":"全屏","Hide Thumbnail Sidebar":"隐藏缩略图侧边栏","Show Thumbnail Sidebar":"显示缩略图侧边栏","Enter Fullscreen":"进入全屏","Exit Fullscreen":"退出全屏","Comments unavailable at this screen size":"当前窗口尺寸下暂不支持评论视图","Disable Text Selection":"关闭文本选择","Enable Text Selection":"开启文本选择","Switch to Light Mode":"切换为浅色模式","Switch to Dark Mode":"切换为深色模式","Light Mode":"浅色模式","Dark Mode":"深色模式","Fit to Width":"适应宽度","Fit to Page":"适应整页","Text selection is paused for smoother viewing. Search, comments, and annotations still work. Use the toolbar text button when selection is needed.":"为保证浏览流畅已暂停文本选择，搜索、评论与批注仍可正常使用；如需选择文本请点击工具栏中的文本按钮。","Inline PDF preview is not available in this environment.":"当前环境暂不支持内联 PDF 预览。","Preview is not available for this file type.":"暂不支持预览此文件类型。","Initializing...":"正在初始化...","Text viewer":"文本查看器","Image viewer":"图片查看器","Video player":"视频播放器","Audio player":"音频播放器","HTML viewer":"HTML 查看器","Notebook viewer":"Notebook 查看器","PDF viewer":"PDF 查看器","Directory Viewer":"目录视图","Virtual File Viewer":"虚拟文件视图","Virtual File":"虚拟文件","Directory":"目录","Table of contents":"目录","Toggle checkerboard background":"切换棋盘格背景","Switch to default text direction":"切换为默认文字方向","Switch to RTL text direction":"切换为从右到左 (RTL) 文字方向","File exceeds 512 KB table preview limit.":"文件大小超过 512 KB 表格预览上限。","Table exceeds 100 columns.":"表格列数超过 100 列上限。","Invalid notebook JSON.":"无效的 Notebook JSON 格式。","No notebook cells were found.":"未找到任何 Notebook 单元格。","This notebook has no renderable cells.":"此 Notebook 没有可渲染的单元格。","Notebook execution not implemented":"暂未支持执行 Notebook","Unknown execution error":"未知执行错误","A snapshot was saved before running. To restore your previous output:":"运行前已保存快照。如需恢复之前的输出：","Terminal input":"终端输入","Too much output to announce, navigate to rows manually to read":"输出内容过多，请手动切换至对应行查看","Collapse command":"收起命令","Show full command":"展开完整命令","Failed to read file":"读取文件失败","File system provider not available":"文件系统服务暂不可用","Other (write your answer)":"其他（自定义回答）","Something else (optional)":"其他说明（可选）","No answer provided":"未提供回答","Answered in chat":"已在对话中回答","The agent has questions for you:":"智能体有几个问题需要您确认：","The agent has a question for you:":"智能体有一个问题需要您确认：","Click to respond to the questions.":"点击回复这些问题。","Click to respond to the question.":"点击回复此问题。","This field is required":"此字段为必填项","Why did you choose this response?":"您为什么选择这个回答？","Pick at most 2 reasons":"最多选择 2 个原因","You've reached the maximum number of turns for this battle. End battle mode to continue.":"本场对战已达到轮次上限，请结束对战模式以继续。","Parent workspace not found for this battle.":"未找到本场对战对应的父工作区。","Undo restores your entire workspace to its state at this point.":"撤销操作会将整个工作区恢复到此时间点的状态。","The files below were changed by the agent and will be reverted, but other files may also be affected if your workspace changed for other reasons (e.g. a sync) in the meantime.":"以下由智能体修改的文件将被还原；若期间工作区因其他原因（如同步）发生变化，其他文件也可能受到影响。","The agent made no code changes, but other files may still be affected if your workspace changed for other reasons (e.g. a sync) in the meantime.":"智能体未修改代码，但若期间工作区因其他原因（如同步）发生变化，其他文件仍可能受到影响。","Confirming this undo action will make the following changes:":"确认此撤销操作将执行以下变更：","This undo action will not make any code changes.":"此撤销操作不会修改任何代码。","Auto-proceeded with":"已自动执行","Proceeded with":"已执行","Dismissed":"已忽略","Rejected":"已拒绝","Auto-Captured":"自动捕获","Manually Rejected":"手动拒绝","Manually Captured":"手动捕获","(skipped)":"（已跳过）","Response (incl. tool calls)":"回复（含工具调用）","Grand Total":"总计","Cumulative Total":"累计总计","/ 1M tokens":"/ 百万 Token","Click to learn more about sources":"点击了解更多关于来源的说明","Goal Verification":"目标验证","Idle Guard Warning":"空闲保护警告","Fork Environment Notice":"分叉环境提示","System Message":"系统消息","Task Log":"任务日志","Sections":"章节","Generic Tool":"通用工具","Used tool":"已调用工具","Used MCP tool":"已调用 MCP 工具","Searched files":"已搜索文件","Searched for files":"已查找文件","Searched web":"已搜索网页","Opened browser":"已打开浏览器","Read URL":"已读取网址","Read page":"已读取页面","Created outline":"已生成页面大纲","Invoked subagent":"已调用子智能体","Git commit":"Git 提交","Generated image":"已生成图片","Semantic searching":"正在语义搜索","Semantic searched":"已完成语义搜索","Analyzing Task Log":"正在分析任务日志","Analyzed Task Log":"已分析任务日志","Analyzing content":"正在分析内容","Analyzed content":"已分析内容","Simulating Key Press in Browser":"正在浏览器中模拟按键","Simulated Key Press in Browser":"已在浏览器中模拟按键","Moving Mouse in Browser":"正在浏览器中移动鼠标","Moved Mouse in Browser":"已在浏览器中移动鼠标","Typing into Browser":"正在浏览器中输入","Typed into Browser":"已在浏览器中输入","Selecting Option in Browser":"正在浏览器中选择选项","Selected Option in Browser":"已在浏览器中选择选项","Scrolling in Browser":"正在浏览器中滚动","Scrolled in Browser":"已在浏览器中滚动","Scrolling up in Browser":"正在浏览器中向上滚动","Scrolled up in Browser":"已在浏览器中向上滚动","Scrolling down in Browser":"正在浏览器中向下滚动","Scrolled down in Browser":"已在浏览器中向下滚动","Resizing Browser window":"正在调整浏览器窗口大小","Resized Browser window":"已调整浏览器窗口大小","Taking Screenshot":"正在截取屏幕截图","Took Screenshot":"已截取屏幕截图","Clicking in Browser":"正在浏览器中点击","Clicked in Browser":"已在浏览器中点击","Dragging in Browser":"正在浏览器中拖拽","Dragged in Browser":"已在浏览器中拖拽","Opening URL in Browser":"正在浏览器中打开网址","Opened URL in Browser":"已在浏览器中打开网址","Read Browser Page in Browser":"已读取浏览器页面","Retrieving Browser Pages":"正在获取浏览器页面列表","Retrieved Browser Pages":"已获取浏览器页面列表","Retrieving Console Logs from Browser":"正在获取浏览器控制台日志","Retrieved Console Logs from Browser":"已获取浏览器控制台日志","Refreshing Browser page":"正在刷新浏览器页面","Refreshed Browser page":"已刷新浏览器页面","Mouse button pressed":"已按下鼠标按键","Mouse button released":"已松开鼠标按键","Invalid tool call":"无效的工具调用","Error editing file":"编辑文件出错","Error viewing file":"查看文件出错","Error editing notebook":"编辑 Notebook 出错","Error reading notebook":"读取 Notebook 出错","Error while searching":"搜索时出错","Error while searching filesystem":"搜索文件系统时出错","Error while running command":"运行命令时出错","Error while semantic searching":"语义搜索时出错","Error while analyzing directory":"分析目录时出错","Error while searching the web":"搜索网页时出错","Error while running MCP tool":"运行 MCP 工具时出错","Error during tool execution":"工具执行期间出错","Unknown edit":"未知编辑","Unknown file edit":"未知文件编辑","Unnamed resource":"未命名资源","The agent has encountered an internal error.":"智能体遇到内部错误。","Agent execution terminated due to error.":"智能体执行因错误已终止。","Agent execution failed.":"智能体执行失败。","This error is likely temporary. You can prompt the model to try again after some time.":"此错误可能为临时性问题，您可以稍后让模型重试。","Unknown error":"未知错误","An unexpected bug occurred.":"发生了意外的程序错误。","Inspecting documentation, config, or issues...":"正在检查文档、配置或相关问题...","Redirected from":"重定向自","Save to":"保存至","Failed to edit":"编辑失败","Failed to read":"读取失败","Failed to execute notebook":"执行 Notebook 失败","Executing notebook":"正在执行 Notebook","Executed notebook":"已执行 Notebook","Failed to execute notebook cells":"执行 Notebook 单元格失败","Executing notebook cells":"正在执行 Notebook 单元格","Executed notebook cells":"已执行 Notebook 单元格","Canceled edit to":"已取消编辑","Canceled creation of":"已取消创建","Canceled deletion of":"已取消删除","Canceled bookmark of":"已取消添加书签","Bookmarking":"正在添加书签","Bookmarked":"已添加书签","Removing bookmark":"正在移除书签","Removed bookmark":"已移除书签","Canceled removal of bookmark":"已取消移除书签","Add reaction":"添加表情回应","Remove your reaction":"取消您的表情回应","Show link previews":"显示链接预览","Hide link previews":"隐藏链接预览","1 reply":"1 条回复","1 person":"1 人","Open thread":"打开讨论串","Group chat · Thread":"群聊 · 讨论串","DM · Thread":"私信 · 讨论串","Group Chat":"群聊","Sent as a quiet FYI (delivered on next turn without waking agent)":"已作为静默参考发送（将在下一轮附带送达，不会唤醒智能体）","Search messages in this chat":"搜索此对话中的消息","Search messages…":"搜索消息…","Hide matching messages list":"隐藏匹配消息列表","Show matching messages list":"显示匹配消息列表","Previous (older) match (Shift+Enter)":"上一个（更早的）匹配项 (Shift+Enter)","Next (newer) match (Enter)":"下一个（更新的）匹配项 (Enter)","Close search (Esc)":"关闭搜索 (Esc)","Close search":"关闭搜索","Load older":"加载更早消息","No matches":"无匹配项","Search failed":"搜索失败","No matches on this page.":"当前页面无匹配项。","Thread reply":"讨论串回复","In thread":"在讨论串中","Loading more results…":"正在加载更多结果…","Load more results":"加载更多结果","Conversation details unavailable":"无法获取对话详情","Change details unavailable":"无法获取更改详情","PR details unavailable":"无法获取 PR 详情","System instructions":"系统指令","System instructions and tools":"系统指令与工具","Autocompact buffer":"自动压缩缓冲","Auto-compact buffer":"自动压缩缓冲","Reserved buffer":"预留缓冲","Tool definitions":"工具定义","Tool outputs":"工具输出","Tool results":"工具结果","Other Models":"其他模型","Context & Usage":"上下文与用量","Context and usage":"上下文与用量","Context & Quota":"上下文与配额","Context and quota":"上下文与配额","Context window usage":"上下文窗口用量","Context compacted":"上下文已压缩","Compacting context...":"正在压缩上下文...","Compacting context…":"正在压缩上下文…","Compact context":"压缩上下文","Compact conversation":"压缩对话","No context data yet":"暂无上下文数据","No context usage yet":"暂无上下文用量","Paid Pro":"Pro 付费","Banked resets vault":"储存重置金库","Your Gemini usage does not need a reset right now (all covered limits are already at 100%).":"您当前的 Gemini 额度无需重置（涵盖的限额均已为 100%）。","Only your Google One family plan manager can redeem banked resets.":"仅 Google One 家庭方案管理员可兑换储存重置。","Banked resets cannot be used right now.":"当前暂不可使用储存重置。","Could not reset quota right now. Please try again in a moment.":"当前无法重置额度，请稍后重试。","Resetting Gemini usage":"正在重置 Gemini 额度","Gemini limits":"Gemini 额度","Gemini quota reset":"Gemini 额度重置","Choose model":"选择模型","Export artifact":"导出交付工件","Submit comments":"提交评论","Rewind to before":"回退至此之前","Accept an invitation to add the project to your sidebar.":"接受邀请即可将该项目添加到侧边栏。","Close project invitations popover":"关闭项目邀请弹窗","Invited by @":"邀请人：@","Failed to accept invitation.":"接受邀请失败。","Failed to decline invitation.":"拒绝邀请失败。","Declining…":"正在拒绝…","Joining…":"正在加入…","Installed plugins sync across your desktop and remote sessions.":"已安装的插件会在桌面端与远程会话间自动同步。","Shared team agent":"团队共享智能体","Remote Agents":"远程智能体","Remote Conversations":"远程会话","Remote Project":"远程项目","Remote skill storage limit reached.":"远程技能存储空间已达上限。","No active browser session":"暂无活动浏览器会话","Watch live":"实时查看","Open the Swarm UI":"打开 Swarm 界面","Unmute tab":"取消标签页静音","Mute tab":"静音标签页","Artifact image":"交付工件图片","Add a plugin":"添加插件","Add a skill":"添加技能","Plugins views":"插件视图","This environment is unavailable.":"当前运行环境不可用。","Reconnect this machine to view or manage its plugins, skills, and servers.":"重新连接此主机后，即可查看或管理其中的插件、技能与服务器。","You can view or manage plugins, skills, and servers once this machine is connected and available.":"此主机恢复连接并可用后，即可查看或管理插件、技能与服务器。","Back to Customizations":"返回自定义配置","Migrate your stuff?":"迁移您的现有配置？","Bring rules, skills, MCP servers, and recent local chats from other coding apps into Antigravity.":"将其他编程应用中的规则、技能、MCP 服务器及近期本地会话导入 Antigravity。","Scanning for other coding apps…":"正在扫描其他编程应用…","Could not scan local configurations. Try again.":"无法扫描本地配置，请重试。","No local Claude Code, OpenAI Codex, or Cursor configurations were found on this machine.":"本机未找到 Claude Code、OpenAI Codex 或 Cursor 的本地配置。","Scan again":"重新扫描","What to import":"导入内容","Skills & MCP":"技能与 MCP","Local chats":"本地会话","Import to Antigravity":"导入至 Antigravity","Importing…":"正在导入…","Import could not be completed. Review your selection and try again.":"无法完成导入，请检查所选项目后重试。","Import complete":"导入完成","Import more":"继续导入","Too many files to upload":"上传文件数量超出上限","Upload exceeds size limit":"上传内容超出大小限制","Folder is nested too deeply":"文件夹嵌套层级过深","Use Google Drive for large uploads":"大体积上传请使用 Google Drive","Put large folders or batches of files in Google Drive, then set up the Google Drive plugin to reference them directly with @drive.":"请将大型文件夹或批量文件放入 Google Drive，然后配置 Google Drive 插件以通过 @drive 直接引用。","Set up Google Drive":"配置 Google Drive","Put large folders or batches of files in Google Drive, then sign in to your Google Drive account to reference them directly with @drive.":"请将大型文件夹或批量文件放入 Google Drive，然后登录您的 Google Drive 账号以通过 @drive 直接引用。","Sign in to Google Drive":"登录 Google Drive","Upload large folders or batches of files to Google Drive, then reference them directly in your prompt with @drive.":"将大型文件夹或批量文件上传至 Google Drive，即可在提示词中通过 @drive 直接引用。","Use @drive":"使用 @drive","Try attaching fewer files at once or splitting large folders into smaller uploads.":"请尝试减少单次附加的文件数，或将大型文件夹拆分为较小批次上传。","Add a page element to chat":"添加页面元素到对话","Click an element to add it to the chat. Press Esc to cancel.":"点击页面元素将其添加到对话，按 Esc 取消。","Couldn’t read that element. Try again.":"无法读取该元素，请重试。","Pick a page element. Arrow keys move the pointer, Enter adds the element under it to the chat, and Escape cancels.":"选择一个页面元素：方向键移动指针，按 Enter 将所指元素添加到对话，按 Esc 取消。","Exit split":"退出分屏","Exit side-by-side mode and restore layout":"退出并排模式并恢复布局","Expand table":"放大表格","Expanded table":"放大视图表格","Connection lost. Showing the last loaded version while reconnecting…":"连接已断开，正在重连并暂显上次加载的版本…","Refresh plan and quota":"刷新方案与配额","Refresh models":"刷新模型列表","Blocked by Organization Policy":"已被组织策略阻止","Unread mention":"未读提及","No arguments.":"无参数。","Error: No artifact URI provided in URL parameters.":"错误：URL 参数中未提供交付工件 URI。","Floating chat input":"悬浮对话输入框","Show a floating input bar at the bottom when the side panel is maximized.":"最大化右侧边栏时，在底部显示悬浮输入框。","Context window indicator":"上下文窗口指示器","Show how full the context window is next to the send button. Click it for a breakdown.":"在发送按钮旁显示上下文窗口占用情况，点击可查看明细。","Allow, ask, or block websites the agent can visit in the browser or read directly (same list as General → Permissions). Browser subagent runs in the built-in browser, so no separate browser install is needed.":"允许、询问或阻止智能体可在浏览器中访问或直接读取的网站（与「常规设置 → 权限」共用列表）。浏览器子智能体在内置浏览器中运行，无需额外安装独立浏览器。","Allow, ask, or block websites the agent can visit in the browser or read directly (same list as General → Permissions). Browser subagent requires Google Chrome.":"允许、询问或阻止智能体可在浏览器中访问或直接读取的网站（与「常规设置 → 权限」共用列表）。浏览器子智能体需要 Google Chrome。","Configure allowed and denied URLs for the browser subagent (invoked with /browser). Requires Google Chrome.":"配置浏览器子智能体（通过 /browser 调用）允许或拒绝访问的网址。需要 Google Chrome。","Your plan (ADC)":"当前方案 (ADC)"};

  var PROTECTED_MODEL_RE = /\b(?:claude|gemini|gpt|codex|sonnet|opus|haiku|deepseek|qwen|grok|llama|mistral|o1|o3|o4)(?:[-\s.][0-9a-zA-Z]+)*\b/i;
  var DEFAULT_EXCLUDE_I18N =
    'code, pre, kbd, samp, textarea, input, style, script, noscript, [contenteditable="true"], [data-markdown-root], [data-testid="user-message-content"], .agy-user-bubble:not([data-testid="rewind-request-step"] .agy-user-bubble), .monaco-editor, .monaco-diff-editor, .cm-editor, .cm-content, .cm-line, .code-block, .code-line, .line-content, .md-code-block, .diff-line, [class*="language-"], [data-testid="code-gutter-diff"], .xterm, [class*="onyx-key"], .prose, .markdown, [class*="chat-message"], [class*="group/file-title"], [data-testid="conversation-row-sidebar"] a[href^="/c/"], [data-testid="conversation-row-sidebar"] span.truncate, [data-testid="conversation-row-history"] a[href^="/c/"], [data-testid="conversation-row-history"] span.truncate, [data-testid="conversation-navigator-turn"], [data-no-translate], [data-branch-name], [data-project-name], #ag-live-metrics-pill, .ag-live-metrics-pill, #ag-live-metrics-tooltip, #ag-turn-metrics-tooltip, .ag-turn-metrics, #ag-quota, .ag-quota, #ag-quota-popover, .ag-quota-tt, #ag-activity-toggle-btn, #ag-activity-view, #ag-activity-options-menu, #ag-activity-tooltip, .ag-prompt-ghost-overlay, .ag-prompt-ghost-text, .ag-prompt-ghost-kbd, #ag-analytics-nav-btn, #ag-analytics-pane, #ag-settings-nav-wrap, #ag-settings-pane, #ag-settings-model-menu, #ag-settings-effort-menu, #ag-settings-font-menu, #ds-activity-view, [data-dreamskin-control-panel]';
  var SKIP_PARENT_SEL = DEFAULT_EXCLUDE_I18N;

  function loadOverrideDict(input) {
    if (!input) return {};
    if (typeof input === 'string') {
      try {
        var parsed = JSON.parse(input);
        return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
      } catch (e) {
        return {};
      }
    }
    if (typeof input === 'object' && !Array.isArray(input)) return Object.assign({}, input);
    return {};
  }

  function shouldSkipNode(node, extraSkipSelectors) {
    if (!node) return true;
    var parent = node.nodeType === 3 ? (node.parentElement || node.parentNode) : node;
    if (!parent) return true;
    var sel = extraSkipSelectors ? SKIP_PARENT_SEL + ', ' + extraSkipSelectors : SKIP_PARENT_SEL;
    if (typeof parent.closest === 'function') {
      try {
        if (parent.closest(sel)) return true;
      } catch (e) {
        // Fallback if fake DOM only supports simple selectors
        var simpleSel = 'pre, code, kbd, samp, script, style, textarea, [contenteditable="true"], .monaco-editor, .monaco-diff-editor, .md-code-block, .diff-line, [data-no-translate], [data-branch-name], [data-project-name]';
        try {
          if (parent.closest(extraSkipSelectors ? simpleSel + ', ' + extraSkipSelectors : simpleSel)) return true;
        } catch (e2) {}
      }
    }
    var txt = String(node.nodeType === 3 ? node.nodeValue : node.textContent || '').trim();
    if (!txt || txt.length > 2000) return true;
    if (/^[\d\s.,:%+/\\-]+$/.test(txt)) return true;
    if (/^(?:main|master|develop|feat\/|fix\/|chore\/|release\/)/.test(txt)) return true;
    if (PROTECTED_MODEL_RE.test(txt) && !Object.prototype.hasOwnProperty.call(BUILTIN_DICT, txt)) return true;
    return false;
  }

  function createI18nEngine(options) {
    var opts = options || {};
    var doc = opts.document || (typeof document !== 'undefined' ? document : null);
    var win = opts.window || (typeof window !== 'undefined' ? window : null);
    var PATCH_VERSION = String(opts.version || '2.0.0');
    var IS_SWARM_PLUGIN_FRAME = Boolean(
      win && win.top !== win && win.location && win.location.protocol === 'plugin:' && /^swarm--/i.test(win.location.hostname || '')
    );

    var DICT = Object.create(null);
    var LOWER_DICT = Object.create(null);
    var overrideDict = loadOverrideDict(opts.overrideDict || opts.overrideJson);
    var enabled = opts.enabled !== false;
    var origTextMap = new WeakMap();
    var observer = null;
    var disposed = false;
    var dirtyRoots = new Set();
    var pending = false;
    var rafId = null;
    var fallbackTimer = null;

    function rebuildMergedDict() {
      DICT = Object.create(null);
      LOWER_DICT = Object.create(null);
      var k, v, low;
      for (k in BUILTIN_DICT) {
        if (Object.prototype.hasOwnProperty.call(BUILTIN_DICT, k)) {
          DICT[k] = BUILTIN_DICT[k];
        }
      }
      for (k in overrideDict) {
        if (Object.prototype.hasOwnProperty.call(overrideDict, k)) {
          DICT[k] = overrideDict[k];
        }
      }
      for (k in DICT) {
        v = DICT[k];
        if (typeof v !== 'string' || !v || v === k) continue;
        if (!/\s/.test(k)) continue;
        low = k.toLowerCase();
        if (LOWER_DICT[low] === undefined) {
          LOWER_DICT[low] = v;
        }
      }
    }
    rebuildMergedDict();

    var SELECTORS = {
      excludeI18n: opts.skipSelectors ? DEFAULT_EXCLUDE_I18N + ', ' + opts.skipSelectors : DEFAULT_EXCLUDE_I18N
    };

    // ---- Imported true source from antigravity-codex-theme 60-i18n-engine.js ----
    function splitTopLevelSelectors(selStr) {
      const parts = [];
      let cur = '';
      let bracketDepth = 0;
      let parenDepth = 0;
      let quote = '';
      const s = String(selStr || '');
      for (let i = 0; i < s.length; i++) {
        const ch = s[i];
        if (quote) {
          cur += ch;
          if (ch === quote && s[i - 1] !== '\\') quote = '';
          continue;
        }
        if (ch === '"' || ch === "'") {
          quote = ch;
          cur += ch;
        } else if (ch === '[') {
          bracketDepth++;
          cur += ch;
        } else if (ch === ']') {
          if (bracketDepth > 0) bracketDepth--;
          cur += ch;
        } else if (ch === '(') {
          parenDepth++;
          cur += ch;
        } else if (ch === ')') {
          if (parenDepth > 0) parenDepth--;
          cur += ch;
        } else if (ch === ',' && bracketDepth === 0 && parenDepth === 0) {
          if (cur.trim()) parts.push(cur.trim());
          cur = '';
        } else {
          cur += ch;
        }
      }
      if (cur.trim()) parts.push(cur.trim());
      return parts;
    }

    const CONTAINER_IMMUTABLE_EXCLUDE_SELECTOR =
      'code, pre, kbd, samp, style, script, noscript, [data-markdown-root], [data-testid="user-message-content"], .agy-user-bubble:not([data-testid="rewind-request-step"] .agy-user-bubble), .prose, .markdown, [class*="chat-message"], .monaco-editor, .monaco-diff-editor, .cm-editor, .cm-content, .cm-line, .code-block, .code-line, .line-content, [class*="language-"], [data-testid="code-gutter-diff"], .xterm, #ag-live-metrics-pill, .ag-live-metrics-pill, #ag-live-metrics-tooltip, #ag-turn-metrics-tooltip, .ag-turn-metrics, #ag-quota, .ag-quota, #ag-quota-popover, .ag-quota-tt, #ag-activity-toggle-btn, #ag-activity-view, #ag-activity-options-menu, #ag-activity-tooltip, .ag-prompt-ghost-overlay, .ag-prompt-ghost-text, .ag-prompt-ghost-kbd, #ag-analytics-nav-btn, #ag-analytics-pane, #ag-settings-nav-wrap, #ag-settings-pane, #ag-settings-model-menu, #ag-settings-effort-menu, #ag-settings-font-menu, #ds-activity-view, [data-dreamskin-control-panel]';
    const TEXT_IMMUTABLE_EXCLUDE_SELECTOR = 'textarea, input, ' + CONTAINER_IMMUTABLE_EXCLUDE_SELECTOR;

    const mergedExcludeParts = splitTopLevelSelectors(DEFAULT_EXCLUDE_I18N);
    const userExcludeParts = splitTopLevelSelectors(SELECTORS.excludeI18n);
    for (let i = 0; i < userExcludeParts.length; i++) {
      if (!mergedExcludeParts.includes(userExcludeParts[i])) {
        mergedExcludeParts.push(userExcludeParts[i]);
      }
    }
    const EXCLUDE_SELECTOR = mergedExcludeParts.join(', ');
    const FORM_ATTR_EXCLUDE_SELECTOR = mergedExcludeParts
      .filter((tok) => {
        const low = tok.toLowerCase();
        return low !== 'input' && low !== 'textarea';
      })
      .join(', ');

    const immutableTextExclCache = new WeakMap();
    const immutableContainerExclCache = new WeakMap();

    // 预编译模块级正则常量，消除热路径重复编译与二次匹配
    const RE_HAS_CJK = /[\u4e00-\u9fa5]/;
    const RE_PURE_ALPHA = /^\s*[a-zA-Z]+\s*$/;
    const RE_HAS_ALPHA = /[a-zA-Z]/;
    const RE_REL_TIME = /^(\d+)\s*(s|sec|secs|m|min|mins|h|hr|hrs|d|w|mo|y|yr|yrs)\s+ago$/i;
    const REL_UNIT_MAP = {
      s: '秒',
      sec: '秒',
      secs: '秒',
      m: '分钟',
      min: '分钟',
      mins: '分钟',
      h: '小时',
      hr: '小时',
      hrs: '小时',
      d: '天',
      w: '周',
      mo: '个月',
      y: '年',
      yr: '年',
      yrs: '年'
    };
    const UNIT_MAP_SHORT = { s: '秒', m: '分钟', h: '小时', d: '天', w: '周', mo: '个月', y: '年', yr: '年' };
    const NAMED_PERIOD_MAP = { weekly: '每周', daily: '每日', monthly: '每月' };
    const MONTH_SHORT_MAP = {
      jan: 1,
      feb: 2,
      mar: 3,
      apr: 4,
      may: 5,
      jun: 6,
      jul: 7,
      aug: 8,
      sep: 9,
      oct: 10,
      nov: 11,
      dec: 12
    };
    // 客户端 main.js ($Q 权限编辑器) 在 onBlur 中硬编码判断 relatedTarget.getAttribute("aria-label") === "Cancel"
    const SKIP_ARIA_LABEL_VALUES = new Set(['Cancel']);

    const RE_PCT_LEFT = /^(\d+(?:\.\d+)?)%\s*left$/i;
    const RE_WINDOW_LIMIT_COMBINED = /^(\d+)\s*([smhd])\s+limit,\s*resets in\s+(.+)$/i;
    const RE_WINDOW_LIMIT = /^(\d+)\s*([smhd])\s+limit$/i;
    const RE_NAMED_LIMIT_RESETS = /^(Weekly|Daily|Monthly)\s+limit,\s*resets in\s+(.+)$/i;
    const RE_MODEL_NAMED_LIMIT = /^(.+?)\s+(Weekly|Daily|Monthly)\s+limit$/i;
    const RE_RESETS_IN = /^Resets in\s+(.+)$/i;
    const RE_SEARCH_GOOGLE = /^Search Google for "(.+)"$/;
    const RE_UPDATED_AT =
      /^Updated\s+(?:((?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+\d{1,2}|\d{1,2}月\d{1,2}日),\s*)?((?:上午|下午)?\s*\d{1,2}:\d{2}(?:\s*[AP]M)?)$/;

    const RE_FILES_CHANGED = /^(\d+)\s+files?\s+changed$/i;
    const RE_STEPS_CHIP = /^(\d+(?:\/\d+)?)\s+steps?$/i;
    const RE_DAYS_COUNT = /^(\d+)\s+days?$/i;
    const RE_SECONDS_COUNT = /^(\d+)\s+seconds?$/i;
    const RE_MOVE_TO_GROUP_NAMED = /^Move to Group:\s*(.+)$/i;
    const RE_REMOVE_FROM_RECENT = /^Remove\s+(.+?)\s+from\s+Recent$/i;
    const RE_SYSTEM_DEFAULT_APP = /^System default\s*\((.+)\)$/i;
    const RE_DELETE_ENTITY = /^Delete\s+(project|workspace|group|conversation)$/i;
    const RE_TOOLS = /^(\d+)\s+tools?$/i;
    const RE_TOOLS_SIGN_IN = /^(\d+)\s+tools?\s*·\s*sign in for more$/i;
    const RE_NO_CONNECTORS_MATCH = /^No connectors match\s+[“"](.+)[”"]$/i;
    const RE_CONTEXT_WINDOW_FULL = /^Context window\s+(about\s+)?(\d+)%\s+full(,\s+compacted since the last response)?$/i;
    const RE_PCT_CONTEXT_USED = /^(\d+)%\s+of the context window used$/i;
    const RE_UPLOAD_ALL_LOCAL = /^Upload all local\s*\((\d+)\)$/i;
    const RE_SHOW_N_MORE = /^Show\s+([\d,]+)\s+more(?:\s*\(([\d,]+)\s+remaining\))?$/i;
    const RE_USE_BANKED_RESET_LEFT = /^Use banked reset\s*\((\d+)\s+left\)$/i;
    const RE_BANKED_RESET_EXPIRES = /^(?:(.+?)\s+)?·\s*Expires\s+(.+?)\s*\((\d+)\s*(?:d|days?|天|日)\s+left\)$/i;
    const RE_BANKED_REDEEMED = /^Redeemed\s+([^\r\n!]{1,80})!\s*([^\r\n]{1,100}?)\s+(?:are|is)\s+back\s+to\s+100%\.?$/i;
    const RE_BANKED_N_AVAILABLE = /^(\d+)\s+(?:banked\s+resets?\s+)?available$/i;
    const RE_BANKED_N_LEFT = /^(\d+)\s+left$/i;
    const RE_CHOOSE_MODEL_FOR = /^Choose model for\s+([^\r\n]{1,60})$/;
    const RE_MODELS_FOR = /^Models for\s+([^\r\n]{1,60})$/;
    const RE_BACK_TO_MODES = /^Back to modes,\s*choose model for\s+([^\r\n]{1,60})$/i;
    const RE_CHANGE_MODE_MODEL = /^Change\s+([^\r\n]{1,60}?)\s+model,\s*currently\s+([^\r\n]+)$/;
    const RE_THINKING_EFFORT_FOR = /^Thinking effort for\s+([^\r\n]{1,80})$/;
    const RE_REVIEW_N_COMMENTS = /^Review\s+(\d+)\s+comments?$/i;
    const RE_PROCEED_PLAN_COMMENTS = /^Proceed with implementation plan and\s+(\d+)\s+comments?$/i;
    const RE_UPDATE_INTERRUPT_CONVS =
      /^You have\s+(\d+)\s+conversations in progress\.\s*Updating will interrupt them, and they will automatically resume once the update completes\.?$/i;
    const RE_UPDATE_CANCEL_CONVS =
      /^You have\s+(\d+)\s+conversations in progress\.\s*Updating will cancel them and you['’]ll need to manually restart them\.?$/i;
    const RE_N_INVITES_REVIEW = /^(\d+)\s+invites?,\s*review project invitations$/i;
    const RE_N_INVITES = /^(\d+)\s+invites?$/i;
    const RE_N_PROJECT_INVITATIONS = /^(\d+)\s+project invitations?$/i;
    const RE_INVITE_ACTION_TO = /^(Accept|Decline)\s+invitation to\s+([^\r\n]{1,100})$/;
    const RE_DECLINED_INVITE_TO = /^Declined invite to\s+([^\r\n]{1,100})$/;
    const RE_BLOCKED_OR_SLOW_EMBED = /^Blocked or slow to embed\.\s*Open it in\s+([^\r\n]{1,60}?)\s+instead\.?$/i;
    const RE_OPEN_IN_WORKSPACE = /^Open in\s+([^\r\n]{1,60})$/;
    const RE_QUEUED_SHORTCUT_HINT =
      /^((?:⌘|⌥)?[⏎↩]|(?:Ctrl\+|Alt\+)?Enter)\s+(Sends immediately|Queues after the turn|On empty prompt, sends next in queue)$/;
    const QUEUED_SHORTCUT_HINT_MAP = {
      'Sends immediately': '立即发送',
      'Queues after the turn': '当前轮次结束后排队发送',
      'On empty prompt, sends next in queue': '输入框为空时发送队列中的下一条'
    };
    const RE_ATTACH_UP_TO_FILES = /^You can attach up to (\d+) files? per message\.?$/i;
    const RE_FILE_EXCEEDS_UPLOAD = /^This file exceeds the ([^\r\n]{1,32}) upload limit\.?$/i;
    const RE_COMBINED_EXCEEDS = /^Combined attachments can['’]t exceed ([^\r\n]{1,32}) per message\.?$/i;
    const RE_FOLDER_EXCEEDS_FILES = /^The folder "([^\r\n]{1,120})" exceeds the (\d+) file upload limit\.?$/i;
    const RE_FOLDER_EXCEEDS_SIZE = /^The folder "([^\r\n]{1,120})" exceeds the ([^\r\n]{1,32}) upload limit\.?$/i;
    const RE_FOLDER_NESTED_DEEPER = /^The folder "([^\r\n]{1,120})" is nested deeper than (\d+) levels?\.?$/i;
    const RE_DIRECT_UPLOAD_LIMITS =
      /^Direct upload limits:\s*up to (\d+) files? and ([^\r\n]{1,32}) per message, or (\d+) files? per folder\.?$/i;
    const RE_FOUND_ON_COMPUTER = /^Found ([^\r\n]{1,160}) on this computer\.?$/;
    const RE_IMPORT_RULES_COUNT = /^(\d+)\s+rule items? from selected apps$/i;
    const RE_IMPORT_SKILLS_MCP_COUNT =
      /^(\d+)\s+(?:skill, MCP server, or tool|skills, MCP servers, and tools) from selected apps$/i;
    const RE_IMPORT_SESSIONS_COUNT = /^(\d+)\s+recent local sessions? from the last 30 days$/i;
    const RE_ITEMS_SELECTED = /^(\d+)\s+items? selected$/i;
    const RE_IMPORTED_N_ITEMS = /^Imported (\d+) items? into Antigravity\.?$/i;
    const RE_CHATS_ALREADY_IMPORTED =
      /^(\d+)\s+chats? (?:was|were) already imported and (?:was|were) skipped\.?$/i;
    const RE_ROOT_ITEMS_READY_IMPORT = /^([^\r\n]{1,120})\s*·\s*(\d+)\s+items? ready to import$/i;
    const RE_PLUGINS_ENV = /^Plugins environment:\s*([^\r\n]{1,80}?)(?:\s+(\(Offline\)))?$/;
    const RE_ENV_OFFLINE_OR_UNAVAIL = /^([^\r\n]{1,80})\s+is\s+(offline|unavailable)\.?$/i;
    const RE_SWITCH_TO_ENV = /^Switch to\s+([^\r\n]{1,80})$/;
    const RE_TAKE_CONTROL_OF = /^Take control of\s+([^\r\n]{1,100})$/;
    const RE_BLOCKED_BY_ORG_POLICY = /^([^\r\n]{1,100})\s+blocked by organization policy$/i;
    const RE_REORDER_MSG = /^Reorder:\s*([^\r\n]{1,160})$/;
    const RE_HOOK_TOOLS_LIST = /^Tools:\s*([^\r\n]{1,200})$/;
    const RE_PERM_COMMAND = /^Command:\s*([^\r\n]{1,200})$/;
    const RE_SETTINGS_TITLE_BAR = /^Settings\s*-\s*([^\r\n]{1,80})$/;
    const RE_SIGN_IN_FROM_PANEL = /^Sign in from the ([^\r\n]{1,60}) panel\.?$/;
    const RE_SIGN_IN_TO_USE = /^Sign in to use ([^\r\n!]{1,60})!$/;
    const RE_OPEN_NAMED_PANEL = /^Open ([^\r\n]{1,60}) panel$/;
    const RE_RESTART_TO_APPLY = /^Changes take effect after (?:restarting|relaunching)\s+(.+?)\.?$/i;
    const RE_UNTIL_TOMORROW = /^Until Tomorrow,\s*(.+?)\.?$/i;
    const RE_WINDOW_MINIMIZED = /^(.+?)\s+is minimized$/;
    const RE_SAVED_API_KEY_ENDING = /^Saved Gemini API key ending in\s+(.+)$/i;
    const RE_COULD_NOT_IMPORT_COOKIES = /^Could not import cookies for\s+(.+?)\.?$/i;
    const RE_OAUTH_ENTER_FIELD = /^Enter your\s+(.+?)\s+to continue to OAuth sign-in\.?$/i;
    const RE_TRUST_FOLDERS_IN = /^Trust folders in\s+(.+?)\?$/i;
    const RE_TRUSTED_THROUGH = /^Trusted through\s+(.+)$/i;
    const RE_UNTRUST_PATH = /^Untrust\s+(.+)$/i;
    const RE_VERIFIED_BY = /^Verified by\s+(.+)$/i;
    const RE_ALWAYS_ALLOW_APP = /^Always allow\s+(.+?)\s*\(still asks before deleting or sending\)$/i;
    const RE_NEVER_ALLOW_APP = /^Never allow\s+(.+)$/i;
    const RE_MANAGE_APP_SETTINGS = /^Manage\s+(.+?)\s+app settings\.?$/i;
    const RE_RELAUNCH_FOR = /^Relaunch\s+(.+?)\s+for\s+(.+)$/i;
    const RE_REPLACE_CRED_TITLE = /^Replace\s+(secret|environment variable):\s+(.+)$/i;
    const RE_ADD_CRED_TITLE = /^Add\s+(network secret|environment variable):\s+(.+)$/i;
    const RE_PLUGIN_PILL = /^Plugin:\s+(.+)$/;
    const RE_NO_SERVER_PORT = /^No server is listening on port\s+(\d+)\s+inside the\s+(cloud|remote)\s+workspace\. Start it, or ask the agent to, then retry\.?$/i;
    const RE_SURFACE_PROJECT_BRANCH = /^(Cloud|Remote)\s+Project\s*\((.+)\)$/;
    const RE_SIGN_IN_SURFACE = /^Sign in to\s+(.+?)\s*\((Cloud|Remote)\)$/;
    const RE_DEMOTED = /^(\d+)\s+demoted$/i;
    const RE_EXCLUDED = /^(\d+)\s+excluded$/i;
    const RE_TOOLS_EXCLUDED = /^(\d+)\s+tools?\s+excluded$/i;
    const RE_ACTIVE_CONVS = /^(\d+)\s+active\s+conversations$/i;
    const RE_UPDATES_COUNT = /^(\d+)\s+updates?$/i;
    const RE_PROJECTS_COUNT = /^(\d+)\s+projects?$/i;
    const RE_CALLS_MB = /^(\d+)\s+calls?\s*·\s*([\d.]+\s*MB)$/i;
    const RE_SEE_ALL = /^See all\s*\((\d+)\)$/i;
    const RE_SHOW_BREAKDOWNS = /^Show\s+(\d+)\s+breakdowns?$/i;
    const RE_SHOW_MORE_SUBAGENTS = /^Show\s+(\d+)\s+more\s+subagents?$/i;
    const RE_START_SUBAGENTS = /^(Starting|Started)\s+(\d+)\s+subagents?$/i;
    const RE_OPEN_SUBAGENT = /^Open Subagent:\s*([^\r\n]+)$/;
    const RE_ZIPPING_FOLDER = /^Zipping\s+(.+?)(?:…|\.\.\.)$/i;
    const RE_PERM_DELETE = /^Permanently delete\s+(.*)\s+including\s+(\d+)\s+active\s+conversations\.?$/i;
    const RE_WORKED_FOR_UPDATES = /^Worked for\s+([<0-9smhd\s]+?)\s*·\s*(\d+)\s+updates?$/i;
    const RE_WORKED_FOR = /^Worked for\s+([<0-9smhd]+(?:\s+\d+[smhd])*)$/i;
    const RE_THOUGHT_FOR = /^Thought for\s+([<0-9smhd]+(?:\s+\d+[smhd])*)$/i;
    const RE_THINKING_FOR = /^Thinking for\s+([<0-9smhd]+(?:\s+\d+[smhd])*)(…|\.\.\.)?$/i;
    const RE_RUNNING_FOR = /^Running\s+for\s+([<0-9smhd]+(?:\s+\d+[smhd])*)$/i;
    const RE_EPHEMERAL_SUMMARY =
      /^(Explored(?:\s+(?:\d+\s+)?(?:files?|artifacts?)(?:\s+and\s+(?:\d+\s+)?(?:files?|artifacts?))?)?|Ran\s+(?:\d+\s+)?commands?|Edited(?:\s+(?:\d+\s+)?(?:files?|artifacts?)(?:\s+and\s+(?:\d+\s+)?(?:files?|artifacts?))?)?)(?:,\s*(explored(?:\s+(?:\d+\s+)?(?:files?|artifacts?)(?:\s+and\s+(?:\d+\s+)?(?:files?|artifacts?))?)?|ran\s+(?:\d+\s+)?commands?|edited(?:\s+(?:\d+\s+)?(?:files?|artifacts?)(?:\s+and\s+(?:\d+\s+)?(?:files?|artifacts?))?)?))*$/i;
    const EPHEMERAL_CLAUSE_MAP = {
      explored: '已探索',
      'explored file': '已探索文件',
      'explored files': '已探索文件',
      'explored artifact': '已探索交付工件',
      'explored artifacts': '已探索交付工件',
      'explored file and artifact': '已探索文件与交付工件',
      'explored files and artifact': '已探索文件与交付工件',
      'explored file and artifacts': '已探索文件与交付工件',
      'explored files and artifacts': '已探索文件与交付工件',
      'ran command': '已运行命令',
      'ran commands': '已运行命令',
      edited: '已编辑',
      'edited file': '已编辑文件',
      'edited files': '已编辑文件',
      'edited artifact': '已编辑交付工件',
      'edited artifacts': '已编辑交付工件',
      'edited file and artifact': '已编辑文件与交付工件',
      'edited files and artifact': '已编辑文件与交付工件',
      'edited file and artifacts': '已编辑文件与交付工件',
      'edited files and artifacts': '已编辑文件与交付工件'
    };
    const RE_EPHEMERAL_DUAL_OR_COUNT_CLAUSE =
      /^(explored|edited|ran)\s+(?:(\d+)\s+)?(files?|artifacts?|commands?)(?:\s+and\s+(?:(\d+)\s+)?(files?|artifacts?|commands?))?$/i;
    function formatEphemeralObjectZh(count, noun) {
      const lowNoun = noun.toLowerCase();
      if (count) {
        const countedMap = {
          file: '个文件',
          files: '个文件',
          artifact: '个交付工件',
          artifacts: '个交付工件',
          command: '条命令',
          commands: '条命令'
        };
        return count + ' ' + (countedMap[lowNoun] || noun);
      }
      const bareMap = {
        file: '文件',
        files: '文件',
        artifact: '交付工件',
        artifacts: '交付工件',
        command: '命令',
        commands: '命令'
      };
      return bareMap[lowNoun] || noun;
    }
    function translateEphemeralClause(clause) {
      const low = clause.trim().toLowerCase();
      if (EPHEMERAL_CLAUSE_MAP[low]) return EPHEMERAL_CLAUSE_MAP[low];
      const mCount = low.match(RE_EPHEMERAL_DUAL_OR_COUNT_CLAUSE);
      if (mCount) {
        const vMap = { explored: '已探索', edited: '已编辑', ran: '已运行' };
        const verb = vMap[mCount[1]] || mCount[1];
        const firstObj = formatEphemeralObjectZh(mCount[2], mCount[3]);
        const head = mCount[2] ? verb + ' ' + firstObj : verb + firstObj;
        if (!mCount[5]) {
          return head;
        }
        const secondObj = formatEphemeralObjectZh(mCount[4], mCount[5]);
        return head + (mCount[4] ? '和 ' : '与') + secondObj;
      }
      return clause.trim();
    }
    const RE_EPHEMERAL_ACTIVE = /^(Editing|Reading|Listing|Searching)\s+(.+)$/;
    const EPHEMERAL_VERB_MAP = {
      Editing: '正在编辑',
      Reading: '正在读取',
      Listing: '正在列出',
      Searching: '正在搜索'
    };
    const EPHEMERAL_NOUN_MAP = {
      file: '文件',
      files: '文件',
      artifact: '交付工件',
      artifacts: '交付工件',
      'file and artifact': '文件与交付工件',
      'files and artifact': '文件与交付工件',
      'file and artifacts': '文件与交付工件',
      'files and artifacts': '文件与交付工件'
    };
    const RE_EPHEMERAL_PATH_OR_CODE = /[\/\\_`"'~*@#<>[\]{}=+$]|\.\w|\.\*/;
    const RE_EPHEMERAL_SINGLE_IDENT = /^(?:[A-Z0-9_]{2,}|[a-z]+[A-Z][a-zA-Z0-9]*|[a-z0-9]+[-_][a-z0-9_-]+)$/;
    function isEphemeralCodeOrPathTarget(obj) {
      if (!obj) return false;
      if (RE_EPHEMERAL_PATH_OR_CODE.test(obj)) return true;
      if (!/\s/.test(obj) && RE_EPHEMERAL_SINGLE_IDENT.test(obj)) return true;
      return false;
    }
    function translateEphemeralActive(trimmed, contextEl) {
      if (isInHeaderOrBreadcrumb(contextEl)) return null;
      const mActive = trimmed.match(RE_EPHEMERAL_ACTIVE);
      if (!mActive) return null;
      const obj = mActive[2].trim();
      const noun = EPHEMERAL_NOUN_MAP[obj.toLowerCase()];
      if (noun) return EPHEMERAL_VERB_MAP[mActive[1]] + noun;
      if (isEphemeralCodeOrPathTarget(obj)) {
        return EPHEMERAL_VERB_MAP[mActive[1]] + ' ' + obj;
      }
      return null;
    }
    const RE_RUNNING_CMD = /^Running\s+(?!commands?\b|processes\b|for\b|\(Dev\b)(.+)$/;
    const RE_DELETED_RECORDINGS = /^Deleted\s+(\d+)\s+recordings?\s*\(([\d.]+\s*MB)\)$/i;
    const RE_DELETE_RECORDINGS_CONFIRM =
      /^This deletes\s+(\d+)\s+call recordings?\s*\(([\d.]+\s*MB)\)\s+from your machine\.\s*You can't undo this\.$/i;
    const RE_USED_LIMIT = /^You have used (some|all|most) of your (weekly|5-hour|five-hour|daily) limit,?\s*it will fully refresh in (.*)\.?$/i;
    const RE_NOT_USED_LIMIT = /^You have not used any of your (weekly|5-hour|five-hour|daily) limit\.?$/i;
    const RE_QUOTA_RESET_SWITCH =
      /^Your quota for (.+?) will reset on (.+?)\.\s*Switch to another available model to continue\.?$/i;
    const RE_QUOTA_REACHED_SWITCH =
      /^Your quota for (.+?) has been reached\.\s*Switch to another available model to continue\.?$/i;
    const RE_QUOTA_NEED_CREDITS =
      /^You need (?:at least (\d+)|more) AI Credits to send messages\.\s*To continue using (.+?) now, purchase more AI Credits\.?\s*/i;
    const RE_QUOTA_BASELINE_REFRESH =
      /^Your plan['’]s baseline quota will refresh on (.+?)\.(?=\s|$)\s*/i;
    const RE_QUOTA_ENABLE_OVERAGES =
      /^To continue using (.+?) now, enable AI Credit overages\.(?=\s|$)\s*/i;
    const RE_QUOTA_UPGRADE_PLAN =
      /^You can upgrade to a (higher )?Google AI (Ultra|Pro) plan to receive (higher|the highest) rate limits\.?$/i;

    function formatQuotaModelZh(rawModel) {
      const m = String(rawModel || '').trim();
      return !m || /^this model$/i.test(m) ? '该模型' : m;
    }

    function formatQuotaUpgradeZh(mUp) {
      const higherPrefix = mUp[1] ? '更高的 ' : ' ';
      const limitDesc = mUp[3].toLowerCase() === 'the highest' ? '最高速率配额' : '更高的配额速率限制';
      return '您可以升级到' + higherPrefix + 'Google AI ' + mUp[2] + ' 方案以获得' + limitDesc + '。';
    }

    function translateQuotaExhaustedZh(trimmed) {
      if (
        !trimmed ||
        (!trimmed.includes('quota') && !trimmed.includes('AI Credit') && !trimmed.includes('Google AI '))
      ) {
        return null;
      }
      const mUpStandalone = trimmed.match(RE_QUOTA_UPGRADE_PLAN);
      if (mUpStandalone) {
        return formatQuotaUpgradeZh(mUpStandalone);
      }
      const mReset = trimmed.match(RE_QUOTA_RESET_SWITCH);
      if (mReset) {
        const mod = formatQuotaModelZh(mReset[1]);
        return (mod === '该模型' ? '该模型' : mod + ' ') + '的配额将于 ' + mReset[2].trim() + ' 重置。请切换至其他可用模型继续。';
      }
      const mReached = trimmed.match(RE_QUOTA_REACHED_SWITCH);
      if (mReached) {
        const mod = formatQuotaModelZh(mReached[1]);
        return (mod === '该模型' ? '该模型' : mod + ' ') + '的配额已用尽。请切换至其他可用模型继续。';
      }

      let rest = trimmed;
      const parts = [];

      const mCredits = rest.match(RE_QUOTA_NEED_CREDITS);
      if (mCredits) {
        const needPart = mCredits[1] ? '至少 ' + mCredits[1] + ' ' : '更多 ';
        const mod = formatQuotaModelZh(mCredits[2]);
        parts.push(
          '发送消息需要' + needPart + 'AI 点数。如需立即继续使用' + (mod === '该模型' ? '该模型' : ' ' + mod) + '，请购买更多 AI 点数。'
        );
        rest = rest.slice(mCredits[0].length);
      }

      const mRefresh = rest.match(RE_QUOTA_BASELINE_REFRESH);
      if (mRefresh) {
        parts.push('当前方案的基础配额将于 ' + mRefresh[1].trim() + ' 刷新。');
        rest = rest.slice(mRefresh[0].length);
      }

      const mOver = rest.match(RE_QUOTA_ENABLE_OVERAGES);
      if (mOver) {
        const mod = formatQuotaModelZh(mOver[1]);
        parts.push('如需立即继续使用' + (mod === '该模型' ? '该模型' : ' ' + mod) + '，请开启 AI 点数超额抵扣。');
        rest = rest.slice(mOver[0].length);
      }

      if (parts.length === 0) return null;

      rest = rest.trim();
      if (rest) {
        const exactRest = lookupRawDict(rest) ?? (rest.endsWith('.') ? lookupRawDict(rest.slice(0, -1)) : undefined);
        if (typeof exactRest === 'string') {
          parts.push(exactRest.endsWith('。') ? exactRest : exactRest + '。');
        } else {
          const mUp = rest.match(RE_QUOTA_UPGRADE_PLAN);
          if (mUp) {
            parts.push(formatQuotaUpgradeZh(mUp));
          } else {
            parts.push(rest);
          }
        }
      }
      return parts.join('');
    }
    const RE_SWARM_FROM = /^From\s+(@?[a-zA-Z0-9][a-zA-Z0-9._-]{0,31})$/;
    const RE_SWARM_TO = /^To\s+(@?[a-zA-Z0-9][a-zA-Z0-9._-]{0,31})$/;
    const RE_SWARM_OF_TASKS_DONE = /^(\d+)\s+of\s+(\d+)\s+tasks?\s+done$/i;
    const RE_SWARM_OF_DONE = /^(\d+)\s+of\s+(\d+)\s+done$/i;
    const RE_SWARM_THREADS_OPEN = /^(\d+)\s+threads?\s+open$/i;
    const RE_SWARM_WAITING_ON = /^Waiting on\s+(@[a-zA-Z0-9][a-zA-Z0-9._-]{0,31})$/i;
    const RE_SWARM_WORKING_FOR = /^Working for\s+(@[a-zA-Z0-9][a-zA-Z0-9._-]{0,31})$/i;
    const RE_SWARM_UP_NEXT = /^Up next\s*·\s*(.+)$/i;
    const RE_SWARM_EXPORTING_PCT = /^Exporting\s+(\d+(?:\.\d+)?)%$/i;
    const RE_SWARM_RENDERING_FILE = /^Rendering\s+([^\r\n/\\]+\.[a-z0-9]{1,10})(?:…|\.\.\.)$/i;
    const RE_SWARM_DOWNLOAD_FILE = /^Download\s+([^\r\n/\\]+\.[a-z0-9]{1,10})$/i;
    const RE_SWARM_SHOW_EARLIER_POSTS = /^Show\s+(\d+)\s+earlier\s+posts?\s*\((\d+)\s+older\)$/i;
    const RE_SWARM_LOADING_EARLIER_POSTS = /^Loading earlier posts(?:…|\.\.\.)\s*\((\d+)\s+older\)$/i;
    const RE_SWARM_OPEN_HANDLE = /^Open\s+(@[a-zA-Z0-9][a-zA-Z0-9._-]{0,31})$/i;
    const RE_SWARM_GOTO_SEQ = /^Go to #(\d+) on the Board$/i;
    const RE_SUFFIX_DEFAULT = / \(default\)$/i;
    const RE_SUFFIX_EXPERIMENTAL = / \(experimental\)$/i;
    const RE_ARIA_BRANCH = /^Branch, current:\s*(.*)$/i;
    const RE_ARIA_PROJECT = /^Select project(?:, current)?:\s*(.*)$/i;
    const RE_ARIA_LOCATION = /^(?:Where the agent runs, current|Select location(?:, current)?):\s*(.*)$/i;
    const RE_ARIA_VERSION = /^Version\s+([\d.]+(?:\s*·\s*\S+)?)$/i;
    const RE_ARIA_MODEL = /^(?:Select model|Model(?:\s+selector)?)(?:,\s*current)?:\s*(.*)$/i;
    const RE_ARIA_PERM_SEL =
      /^(?:(?:Permission mode|Agent permissions preset)\s+selector(?:,\s*current)?|(?:Permission mode|Agent permissions preset),\s*current):\s*(.*)$/i;
    const RE_ARIA_PERM_FIXED = /^(?:Permission mode|Agent permissions preset):\s*([^,(]+?)(?:\s*(?:,\s*(.+?)|\(([^)]+)\)))?$/i;
    const RE_ARIA_TURN = /^(?:Conversation turn\s+(\d+)\s+by\s+(User|Agent|Assistant)|Turn\s+(\d+)\s+of\s+(\d+))$/i;
    const RE_ARIA_LOAD_OLDER = /^(?:Load\s+(\d+)\s+older\s+turns?.*|Load older messages,\s*showing\s+(\d+)\s+of\s+(\d+))$/i;
    const RE_YOUR_PLAN = /^Your Plan:\s*([^\r\n]{1,80})$/i;
    const RE_AVAILABLE_AI_CREDITS = /^Available AI Credits:\s*([^\r\n]{1,40})$/i;
    const RE_EXITED_CODE_ONLY = /^Exited with code\s+(-?\d+)(\.)?$/i;
    const RE_SUMMARY_EXITED_CODE = /^([^\r\n]{1,220}?)\s*·\s*Exited with code\s+(-?\d+)$/;
    const RE_STARTED_SIDE_QUOTE = /^Started\s+(from|during)\s+[“"](.+)[”"]$/;

    function formatCompactDurationZh(str) {
      const s = String(str || '').trim();
      if (s === '<1m' || s === '< 1m') return '不到 1 分钟';
      return s
        .replace(/(\d+)\s*d\b/gi, '$1 天')
        .replace(/(\d+)\s*h\b/gi, '$1 小时')
        .replace(/(\d+)\s*m\b/gi, '$1 分钟')
        .replace(/(\d+)\s*s\b/gi, '$1 秒')
        .replace(/\s+/g, ' ')
        .trim();
    }

    function formatUpdatedAtZh(datePart, timePart) {
      if (!datePart) return '更新于 ' + timePart.trim();
      const mEnDate = datePart.trim().match(/^([A-Za-z]{3})\s+(\d{1,2})$/);
      if (mEnDate) {
        const mNum = MONTH_SHORT_MAP[mEnDate[1].toLowerCase()];
        if (mNum) {
          return '更新于 ' + mNum + '月' + mEnDate[2] + '日 ' + timePart.trim();
        }
      }
      return '更新于 ' + datePart.trim() + ' ' + timePart.trim();
    }

    function safeClosest(el, sel) {
      if (!el || typeof el.closest !== 'function' || !sel) return null;
      try {
        return el.closest(sel);
      } catch (e) {
        return null;
      }
    }

    function safeMatches(el, sel) {
      if (!el || typeof el.matches !== 'function' || !sel) return false;
      try {
        return el.matches(sel);
      } catch (e) {
        return false;
      }
    }

    function isExcludedElement(el, batchSafeSet) {
      if (!el || el.nodeType !== 1) return true;
      if (immutableTextExclCache.get(el) === true) return true;
      if (batchSafeSet && batchSafeSet.has(el)) return false;
      if (safeClosest(el, TEXT_IMMUTABLE_EXCLUDE_SELECTOR)) {
        if (el.isConnected) immutableTextExclCache.set(el, true);
        return true;
      }
      if (safeClosest(el, EXCLUDE_SELECTOR)) {
        return true;
      }
      if (batchSafeSet) batchSafeSet.add(el);
      return false;
    }

    function canTranslateElementAttrs(el, batchSafeSet) {
      if (!el || el.nodeType !== 1) return false;
      if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
        if (immutableContainerExclCache.get(el) === true) return false;
        if (safeClosest(el, CONTAINER_IMMUTABLE_EXCLUDE_SELECTOR)) {
          if (el.isConnected) immutableContainerExclCache.set(el, true);
          return false;
        }
        return FORM_ATTR_EXCLUDE_SELECTOR ? !safeClosest(el, FORM_ATTR_EXCLUDE_SELECTOR) : true;
      }
      return !isExcludedElement(el, batchSafeSet);
    }

    function isInHeaderOrBreadcrumb(el) {
      return Boolean(safeClosest(el, 'header, [data-testid="breadcrumb-segment"]'));
    }

    const BUILTIN_PROJECT_HEADER_LABELS = new Set(['Standalone', 'Archived']);
    const BUILTIN_BREADCRUMB_LABELS = new Set(['Standalone', 'Archived', 'New Conversation', 'New conversation']);
    const CONTEXTUAL_SUPPRESS_SELECTOR =
      '[data-testid="project-header"]:not([data-project-icon="archived"]), [data-testid="conversation-group-header"], a[data-testid="breadcrumb-segment"][href*="project="], span[data-testid="breadcrumb-segment"], [data-testid="rewind-request-step"]';
    const CONTEXTUAL_EXACT_KEYS = new Set([
      'Plan', 'Pin', 'Unpin', 'Default', 'View', 'Type', 'Actions', 'Machine', 'Blocked',
      'when working', 'in this project', 'in this workspace', 'Manage', 'Agents', 'People',
      'Finish signing in to', 'in your browser.', 'in your browser', '% used', 'of', 'Free',
      'available', 'This will restore your', 'back to 100% using your', 'soonest-expiring banked reset',
      'banked reset', 'You have', 'Add', 'to use Gemini models at API pricing for chats on this computer.',
      'Trust', 'Untrust', 'Trusted', 'Approve', 'Action', 'App', 'Window', 'Element', 'To', 'Site',
      'Verified', 'A personal skill named', 'already exists. Replace it with the selected folder?',
      'Replace', 'Queued', 'Accurate', 'Skip', 'Configure', 'Global', 'Key', 'Value', 'Scope',
      'Repo', 'Status', 'Name', 'Tomorrow', 'Rewind to before', 'Rewind', 'Thinking', 'Update',
      'Before', 'After', 'Admin', 'Member', 'Accept', 'Decline', 'Review', 'comment', 's',
      'Yes', 'Apps', 'Table', 'Reorder', 'Details', 'Arguments', 'Runs', 'Sources'
    ]);

    function resolveContextualDictTranslation(trimmed, contextEl, baseVal, isAttr) {
      if (!contextEl || !contextEl.closest) return baseVal;
      const isTruncatedTooltipMirror =
        Boolean(isAttr) &&
        typeof contextEl.textContent === 'string' &&
        contextEl.textContent.trim() === trimmed;
      const inSuppressScope = Boolean(safeClosest(contextEl, CONTEXTUAL_SUPPRESS_SELECTOR));
      if (inSuppressScope && (!isAttr || isTruncatedTooltipMirror)) {
        if (
          !BUILTIN_PROJECT_HEADER_LABELS.has(trimmed) &&
          safeClosest(contextEl, '[data-testid="project-header"]:not([data-project-icon="archived"])')
        ) {
          return null;
        }
        if (safeClosest(contextEl, '[data-testid="conversation-group-header"]')) {
          return null;
        }
        if (
          !BUILTIN_BREADCRUMB_LABELS.has(trimmed) &&
          safeClosest(contextEl, 'a[data-testid="breadcrumb-segment"][href*="project="], span[data-testid="breadcrumb-segment"]')
        ) {
          return null;
        }
      }
      if (baseVal !== undefined && !/\s/.test(trimmed)) {
        if (
          safeClosest(
            contextEl,
            '[data-testid="branch-pill-trigger"], [data-testid="project-branch-picker"], [data-testid="project-selector-trigger"]'
          )
        ) {
          return null;
        }
      }
      if (!CONTEXTUAL_EXACT_KEYS.has(trimmed)) {
        if (
          baseVal === undefined &&
          trimmed.endsWith(' is minimized') &&
          safeClosest(contextEl, '[data-testid="computer-live-state-minimized"]')
        ) {
          const mMin = trimmed.match(RE_WINDOW_MINIMIZED);
          if (mMin) return mMin[1].trim() + ' 已最小化';
        }
        if (baseVal === undefined) {
          if (
            RE_ENV_OFFLINE_OR_UNAVAIL.test(trimmed) &&
            safeClosest(contextEl, '[data-testid="customizations-loading-state"], [data-testid="customizations-offline-state"]')
          ) {
            const mEnvState = trimmed.match(RE_ENV_OFFLINE_OR_UNAVAIL);
            if (mEnvState) {
              return mEnvState[1].trim() + (mEnvState[2].toLowerCase() === 'offline' ? ' 已离线。' : ' 不可用。');
            }
          }
          if (trimmed.startsWith('Switch to ') && safeClosest(contextEl, '[data-testid="customizations-offline-switch-button"]')) {
            const mSwitchEnv = trimmed.match(RE_SWITCH_TO_ENV);
            if (mSwitchEnv) return '切换到 ' + mSwitchEnv[1].trim();
          }
        }
        if (inSuppressScope && safeClosest(contextEl, '[data-testid="rewind-request-step"]')) {
          if (isAttr && !isTruncatedTooltipMirror && safeClosest(contextEl, 'button')) return baseVal;
          return null;
        }
        return baseVal;
      }
      if (trimmed === 'Plan' && baseVal === '计划' && safeClosest(contextEl, '[role="dialog"]')) {
        return '方案套餐';
      }
      if (trimmed === 'Pin' && safeClosest(contextEl, '[data-testid="conversation-pin-menu-item"]')) {
        return '置顶';
      }
      if (trimmed === 'Unpin' && safeClosest(contextEl, '[data-testid="conversation-pin-menu-item"]')) {
        return '取消置顶';
      }
      if (trimmed === 'Default') {
        if (safeClosest(contextEl, '[data-testid="permissions-default-tag"]')) {
          return '全局默认';
        }
        if (safeClosest(contextEl, '[data-testid="permissions-preset-option-default"], [data-testid="permissions-selector-trigger"]')) {
          return '敏感确认 (Default)';
        }
        const permOpt = safeClosest(contextEl, '[role="option"], [role="menuitem"]');
        const optTxt = permOpt ? permOpt.textContent || '' : '';
        if (optTxt.includes('Ask before sensitive operations') || optTxt.includes('执行敏感操作前进行确认')) {
          return '敏感确认 (Default)';
        }
      }
      if (
        trimmed === 'View' &&
        baseVal === '视图' &&
        safeClosest(contextEl, 'button') &&
        !safeClosest(contextEl, '[aria-haspopup], [role="menuitem"], [role="menu"], header')
      ) {
        return '查看';
      }
      if (trimmed === 'Type' && baseVal === '类型') {
        const pTxt = contextEl.parentElement ? contextEl.parentElement.textContent || '' : '';
        if (/\band select\b|\/plan\b/i.test(pTxt)) return '键入';
      }
      if (trimmed === 'Actions' && baseVal === '操作') {
        const menuContainer = safeClosest(contextEl, '[role="menu"], [data-radix-popper-content-wrapper]');
        if (menuContainer && !safeClosest(contextEl, '[role="dialog"], [cmdk-list]')) {
          const mTxt = menuContainer.textContent || '';
          if (mTxt.includes('Mentions') || mTxt.includes('提及引用') || mTxt.includes('Add Context') || mTxt.includes('添加上下文')) {
            return '快捷指令 (/)';
          }
        }
      }
      if (trimmed === 'Machine' && baseVal === '整机') {
        const rowContainer = safeClosest(contextEl, 'div') && safeClosest(contextEl, 'div').parentElement;
        if (rowContainer && rowContainer.querySelector && rowContainer.querySelector('[data-testid="new-sidecar-cloud-environment"]')) {
          return '运行主机';
        }
      }
      if (trimmed === 'Blocked' && baseVal === '已阻塞' && !safeClosest(contextEl, '[data-testid="conversation-row-sidebar"]')) {
        const aria = contextEl.getAttribute ? contextEl.getAttribute('aria-label') || '' : '';
        if (aria.startsWith('Blocked') || safeClosest(contextEl, '[class*="destructive"]')) {
          return '已受限';
        }
      }
      if (trimmed === 'when working') {
        const pTxt = contextEl.parentElement ? contextEl.parentElement.textContent || '' : '';
        if (pTxt.includes('Global Permissions') || pTxt.includes('全局权限')) return '，适用于';
      }
      if ((trimmed === 'in this project' || trimmed === 'in this workspace') && baseVal === undefined) {
        const pTxt = contextEl.parentElement ? contextEl.parentElement.textContent || '' : '';
        if (pTxt.includes('Global Permissions') || pTxt.includes('全局权限') || pTxt.includes('when working') || pTxt.includes('适用于')) {
          return trimmed === 'in this project' ? '当前项目' : '当前工作区';
        }
      }
      if (
        trimmed === 'Manage' &&
        baseVal === undefined &&
        (safeClosest(
          contextEl,
          '[data-testid="composer-connectors-manage"], [data-testid="computer-stop-all-notice-manage"], [data-testid="browser-site-data-manage-button"]'
        ) ||
          (safeClosest(contextEl, 'button') &&
            safeClosest(contextEl, '[role="dialog"]') &&
            /Your plan|当前套餐|当前方案/i.test(
              (safeClosest(contextEl, 'button').parentElement &&
                safeClosest(contextEl, 'button').parentElement.parentElement &&
                safeClosest(contextEl, 'button').parentElement.parentElement.textContent) ||
                ''
            )))
      ) {
        return '管理';
      }
      if ((trimmed === 'Agents' || trimmed === 'People') && baseVal === undefined && safeClosest(contextEl, '[data-testid="chat-mention-section-header"]')) {
        return trimmed === 'Agents' ? '智能体' : '成员';
      }
      if (
        (trimmed === 'Finish signing in to' || trimmed === 'in your browser.' || trimmed === 'in your browser') &&
        baseVal === undefined &&
        safeClosest(contextEl, '[data-testid="composer-connector-sign-in"]')
      ) {
        return trimmed === 'Finish signing in to' ? '请在浏览器中完成' : '的登录。';
      }
      if (baseVal === undefined && safeClosest(contextEl, '[data-testid="context-usage-panel"]')) {
        if (trimmed === '% used') return '% 已用';
        if (trimmed === 'of') return '/';
        if (trimmed === 'Free') return '可用';
      }
      if (trimmed === 'available' && baseVal === undefined && safeClosest(contextEl, '[data-testid="banked-resets-count"]')) {
        return ' 次可用';
      }
      if (baseVal === undefined && safeClosest(contextEl, '[data-testid="banked-reset-confirm-description"]')) {
        if (trimmed === 'This will restore your') return '这将把您的';
        if (trimmed === 'back to 100% using your') return '恢复至 100%，消耗您';
        if (trimmed === 'soonest-expiring banked reset') return '最早过期的储存重置';
        if (trimmed === 'banked reset') return '的储存重置';
      }
      if (trimmed === 'You have' && baseVal === undefined && safeClosest(contextEl, '[data-testid="banked-reset-offer-hint"]')) {
        return '您有';
      }
      if (baseVal === undefined && safeClosest(contextEl, '[data-testid="api-keys-section"]')) {
        if (trimmed === 'Add') return '添加';
        if (trimmed === 'to use Gemini models at API pricing for chats on this computer.') {
          return '即可在本机对话中按 API 定价使用 Gemini 模型。';
        }
      }
      if (
        (trimmed === 'Trust' || trimmed === 'Untrust' || trimmed === 'Trusted') &&
        baseVal === undefined &&
        safeClosest(contextEl, '[data-testid="folder-trust-control"], [data-testid="workspace-trust-modal"], [data-testid="workspace-trust-restricted-banner"]')
      ) {
        return trimmed === 'Trust' ? '信任' : trimmed === 'Untrust' ? '取消信任' : '已信任';
      }
      if (baseVal === undefined && safeClosest(contextEl, '[data-testid="computer-confirmation-card"]')) {
        if (trimmed === 'Approve') return '批准';
        if (trimmed === 'Action') return '操作';
        if (trimmed === 'App') return '应用';
        if (trimmed === 'Window') return '窗口';
        if (trimmed === 'Element') return '元素';
        if (trimmed === 'To') return '对象';
        if (trimmed === 'Site') return '网站';
        if (trimmed === 'Verified') return '已核验';
      }
      if (baseVal === undefined && safeClosest(contextEl, '[data-testid="replace-skill-modal"]')) {
        if (trimmed === 'A personal skill named') return '名为';
        if (trimmed === 'already exists. Replace it with the selected folder?') {
          return '的个人技能已存在。要用所选文件夹替换它吗？';
        }
        if (trimmed === 'Replace') return '替换';
      }
      if (
        trimmed === 'Queued' &&
        baseVal === undefined &&
        safeClosest(contextEl, '[data-testid="session-delivery-chip"], [data-testid="sidebar-agent-thread-mention-badge"]')
      ) {
        return '排队中';
      }
      if ((trimmed === 'Accurate' || trimmed === 'Skip') && baseVal === undefined && safeClosest(contextEl, '[data-testid="voice-call-feedback"]')) {
        return trimmed === 'Accurate' ? '内容准确' : '跳过';
      }
      if (
        baseVal === undefined &&
        safeClosest(contextEl, '[data-testid="environment-env-vars-section"], [data-testid="environment-network-secrets-section"]')
      ) {
        if (trimmed === 'Replace') return '替换';
        if (trimmed === 'Configure') return '配置';
        if (trimmed === 'Global') return '全局';
      }
      if (baseVal === undefined && safeClosest(contextEl, '[data-testid="credential-modal"]')) {
        if (trimmed === 'Key') return '键名';
        if (trimmed === 'Value') return '值';
        if (trimmed === 'Scope') return '作用域';
      }
      if (
        baseVal === undefined &&
        trimmed === 'Repo' &&
        (safeClosest(contextEl, '[data-testid="customize-group-by"]') ||
          safeClosest(contextEl, '[data-testid="customize-group-by-option-repo"]') ||
          safeClosest(contextEl, '[data-testid="group-by-option-repo"]'))
      ) {
        return '仓库';
      }
      if (
        baseVal === undefined &&
        trimmed === 'Status' &&
        (safeClosest(contextEl, '[data-testid="customize-group-by"]') ||
          safeClosest(contextEl, '[data-testid="customize-group-by-option-status"]') ||
          safeClosest(contextEl, '[data-testid="group-by-option-status"]'))
      ) {
        return '状态';
      }
      if (baseVal === undefined && safeClosest(contextEl, '[data-testid="add-user-mcp-server-form"]')) {
        if (trimmed === 'Name') return '名称';
        if (trimmed === 'Add') return '添加';
      }
      if (
        baseVal === undefined &&
        trimmed === 'Tomorrow' &&
        safeClosest(contextEl, '[data-testid="conversation-snooze-preset-tomorrow"], [data-testid="conversation-snooze-menu-tomorrow"]')
      ) {
        return '明天';
      }
      if (
        baseVal === undefined &&
        trimmed.endsWith(' is minimized') &&
        safeClosest(contextEl, '[data-testid="computer-live-state-minimized"]')
      ) {
        const mMin = trimmed.match(RE_WINDOW_MINIMIZED);
        if (mMin) return mMin[1].trim() + ' 已最小化';
      }
      if (inSuppressScope && safeClosest(contextEl, '[data-testid="rewind-request-step"]')) {
        const hasTitleAttr = Boolean(contextEl.getAttribute && contextEl.getAttribute('title'));
        if (!isAttr && !hasTitleAttr && trimmed === 'Rewind to before') return '回退至此之前';
        if (!isAttr && !hasTitleAttr && trimmed === 'Rewind') return '回退';
        if (isAttr && !isTruncatedTooltipMirror && safeClosest(contextEl, 'button')) return baseVal;
        return null;
      }
      if (trimmed === 'Thinking' && safeClosest(contextEl, '[data-testid="model-selector-mode-row"]')) {
        return '思考';
      }
      if (trimmed === 'Update' && baseVal === undefined && safeClosest(contextEl, '[data-testid="update-confirm-modal-confirm"]')) {
        return '更新';
      }
      if (baseVal === undefined && safeClosest(contextEl, '[data-testid="image-diff-view"]')) {
        if (trimmed === 'Before') return '修改前';
        if (trimmed === 'After') return '修改后';
      }
      if (baseVal === undefined && safeClosest(contextEl, '[data-testid="project-invites-popover"]')) {
        if (trimmed === 'Admin') return '管理员';
        if (trimmed === 'Member') return '成员';
        if (trimmed === 'Accept') return '接受';
        if (trimmed === 'Decline') return '拒绝';
      }
      if (trimmed === 'Review' && safeClosest(contextEl, '[data-testid="artifact-review-trigger"]')) {
        return '审阅';
      }
      if (!isAttr && safeClosest(contextEl, '[data-testid="artifact-review-popup"]')) {
        if (trimmed === 'Review') return '查看 ';
        if (trimmed === 'comment') return ' 条评论';
        if (
          trimmed === 's' &&
          (contextEl.tagName === 'H2' || contextEl.tagName === 'SPAN') &&
          /comment|评论/i.test(contextEl.textContent || '')
        ) {
          return '';
        }
      }
      if (trimmed === 'Yes' && baseVal === undefined && safeClosest(contextEl, '[data-testid="home-migrate-card-yes"]')) {
        return '是';
      }
      if (trimmed === 'Apps' && baseVal === undefined && safeClosest(contextEl, '[data-testid="settings-import-section"]')) {
        return '应用';
      }
      if (trimmed === 'Table' && baseVal === undefined && safeClosest(contextEl, '[data-testid="markdown-table-modal"]')) {
        return '表格';
      }
      if (trimmed === 'Reorder' && baseVal === undefined && safeClosest(contextEl, '[data-testid="queued-messages-list"]')) {
        return '调整顺序';
      }
      if (
        trimmed === 'Details' &&
        baseVal === undefined &&
        safeClosest(contextEl, '[data-testid="permission-mcp-server-header"], [data-testid="permission-tool-summary"], [data-testid="permission-details-toggle"]')
      ) {
        return '详情';
      }
      if (
        baseVal === undefined &&
        safeClosest(contextEl, '[data-testid="automation-raw-args"], [data-testid="automation-raw-args-text"]')
      ) {
        if (trimmed === 'Arguments') return '参数';
        if (trimmed === 'Runs') return '运行记录';
      }
      if (trimmed === 'Sources' && baseVal === undefined && safeClosest(contextEl, '[data-testid="thinking-collapsible-content"]')) {
        return '参考来源';
      }
      return baseVal;
    }

    function formatGuidedModeLabelZh(rawMode) {
      const m = String(rawMode || '').trim();
      if (!m) return '';
      if (m === 'Thinking') return '思考';
      return lookupRawDict(m) || m;
    }

    function lookupRawDict(trimmed) {
      if (Object.prototype.hasOwnProperty.call(DICT, trimmed)) {
        return DICT[trimmed];
      }
      if (trimmed.indexOf(' ') !== -1) {
        return LOWER_DICT[trimmed.toLowerCase()];
      }
      return undefined;
    }

    function replaceTrimmed(raw, trimmed, replacement) {
      return raw.replace(trimmed, () => replacement);
    }

    function computeTextTranslation(raw, contextEl) {
      if (!raw) return null;
      const trimmed = raw.trim();
      if (!trimmed) return null;

      // 1. 无原型静态词典 O(1) 精确匹配（多词附 Sentence/Title Case 大小写回退）+ 上下文消歧（附句尾句号自动回退；函数式 replace 防止 $&/$1 二次展开）
      const rawHit = lookupRawDict(trimmed);
      if (rawHit === undefined && !RE_HAS_ALPHA.test(trimmed)) return null;
      let replacement = resolveContextualDictTranslation(trimmed, contextEl, rawHit, false);
      if (replacement === null) return null;
      if (typeof replacement !== 'string' && trimmed.endsWith('.')) {
        const stem = trimmed.slice(0, -1);
        const stemHit = lookupRawDict(stem);
        if (stemHit !== undefined || CONTEXTUAL_EXACT_KEYS.has(stem) || stem.endsWith(' is minimized')) {
          const withoutDot = resolveContextualDictTranslation(stem, contextEl, stemHit, false);
          if (withoutDot === null) return null;
          if (typeof withoutDot === 'string') {
            replacement = withoutDot.endsWith('。') ? withoutDot : withoutDot + '。';
          }
        }
      }
      if (typeof replacement === 'string') {
        if (RE_HAS_CJK.test(replacement) && RE_PURE_ALPHA.test(raw)) {
          return replacement;
        }
        return replaceTrimmed(raw, trimmed, replacement);
      }

      // 2. 快速短路：不含任何英文字母直接跳过动态正则
      if (!RE_HAS_ALPHA.test(trimmed)) return null;

      const isSwarmFrame = typeof IS_SWARM_PLUGIN_FRAME !== 'undefined' && IS_SWARM_PLUGIN_FRAME;

      // 3. 首字符 O(1) 分流动态正则匹配
      const c0 = trimmed.charCodeAt(0);
      if (c0 >= 48 && c0 <= 57) {
        // 以数字 '0'-'9' 开头
        const mPct = trimmed.match(RE_PCT_LEFT);
        if (mPct) return replaceTrimmed(raw, trimmed, mPct[1] + '% 剩余');
        const mPctCtx = trimmed.match(RE_PCT_CONTEXT_USED);
        if (mPctCtx) return replaceTrimmed(raw, trimmed, '上下文窗口已占用 ' + mPctCtx[1] + '%');
        const mBankAvail = trimmed.match(RE_BANKED_N_AVAILABLE);
        if (
          mBankAvail &&
          (/banked\s+resets?/i.test(trimmed) ||
            (contextEl && contextEl.closest && contextEl.closest('[data-testid="banked-resets-section"], [data-testid="banked-resets-count"], [data-testid="input-box-notification-card-badge"]')))
        ) {
          return replaceTrimmed(raw, trimmed, mBankAvail[1] + ' 次可用');
        }
        const mBankLeft = trimmed.match(RE_BANKED_N_LEFT);
        if (mBankLeft && contextEl && contextEl.closest && contextEl.closest('[data-testid="banked-resets-section"]')) {
          return replaceTrimmed(raw, trimmed, '剩余 ' + mBankLeft[1] + ' 次');
        }
        const mWinComb = trimmed.match(RE_WINDOW_LIMIT_COMBINED);
        if (mWinComb) {
          const u = UNIT_MAP_SHORT[mWinComb[2].toLowerCase()] || mWinComb[2];
          return replaceTrimmed(raw, trimmed, mWinComb[1] + ' ' + u + '限额，' + formatCompactDurationZh(mWinComb[3]) + '后重置');
        }
        const mWin = trimmed.match(RE_WINDOW_LIMIT);
        if (mWin) {
          const u = UNIT_MAP_SHORT[mWin[2].toLowerCase()] || mWin[2];
          return replaceTrimmed(raw, trimmed, mWin[1] + ' ' + u + '限额');
        }
        const mRel = trimmed.match(RE_REL_TIME);
        if (mRel) {
          const unit = REL_UNIT_MAP[mRel[2].toLowerCase()] || mRel[2];
          return replaceTrimmed(raw, trimmed, mRel[1] + ' ' + unit + '前');
        }
        const mTasksDone = trimmed.match(RE_SWARM_OF_TASKS_DONE);
        if (mTasksDone) return replaceTrimmed(raw, trimmed, '已完成 ' + mTasksDone[1] + ' / ' + mTasksDone[2] + ' 项任务');
        const mOfDone = trimmed.match(RE_SWARM_OF_DONE);
        if (mOfDone) return replaceTrimmed(raw, trimmed, '已完成 ' + mOfDone[1] + ' / ' + mOfDone[2]);
        const mThreadsOpen = trimmed.match(RE_SWARM_THREADS_OPEN);
        if (mThreadsOpen) return replaceTrimmed(raw, trimmed, mThreadsOpen[1] + ' 个进行中的话题');
        const mUpdCnt = trimmed.match(RE_UPDATES_COUNT);
        if (mUpdCnt) return replaceTrimmed(raw, trimmed, mUpdCnt[1] + ' 条进展');
        const mSteps = trimmed.match(RE_STEPS_CHIP);
        if (mSteps) return replaceTrimmed(raw, trimmed, mSteps[1] + ' 步');
        const mDays = trimmed.match(RE_DAYS_COUNT);
        if (mDays) return replaceTrimmed(raw, trimmed, mDays[1] + ' 天');
        const mSecs = trimmed.match(RE_SECONDS_COUNT);
        if (mSecs) return replaceTrimmed(raw, trimmed, mSecs[1] + ' 秒');
        const mFilesChg = trimmed.match(RE_FILES_CHANGED);
        if (mFilesChg) return replaceTrimmed(raw, trimmed, mFilesChg[1] + ' 个文件变更');
        const mToolsSignIn = trimmed.match(RE_TOOLS_SIGN_IN);
        if (mToolsSignIn) return replaceTrimmed(raw, trimmed, mToolsSignIn[1] + ' 个工具 · 登录以启用更多');
        const mTools = trimmed.match(RE_TOOLS);
        if (mTools) return replaceTrimmed(raw, trimmed, mTools[1] + ' 个工具');
        const mDemoted = trimmed.match(RE_DEMOTED);
        if (mDemoted) return replaceTrimmed(raw, trimmed, mDemoted[1] + ' 项已降级');
        const mExcluded = trimmed.match(RE_EXCLUDED);
        if (mExcluded) return replaceTrimmed(raw, trimmed, mExcluded[1] + ' 项已排除');
        const mToolsExcl = trimmed.match(RE_TOOLS_EXCLUDED);
        if (mToolsExcl) return replaceTrimmed(raw, trimmed, mToolsExcl[1] + ' 个工具已排除');
        const mActiveConvs = trimmed.match(RE_ACTIVE_CONVS);
        if (mActiveConvs) return replaceTrimmed(raw, trimmed, mActiveConvs[1] + ' 个进行中的会话');
        const mProjects = trimmed.match(RE_PROJECTS_COUNT);
        if (mProjects) return replaceTrimmed(raw, trimmed, mProjects[1] + ' 个项目');
        const mCallsMb = trimmed.match(RE_CALLS_MB);
        if (mCallsMb) return replaceTrimmed(raw, trimmed, mCallsMb[1] + ' 次通话 · ' + mCallsMb[2]);
        const mInvitesRev = trimmed.match(RE_N_INVITES_REVIEW);
        if (mInvitesRev) return replaceTrimmed(raw, trimmed, mInvitesRev[1] + ' 个邀请，查看项目邀请');
        const mInvites = trimmed.match(RE_N_INVITES);
        if (mInvites) return replaceTrimmed(raw, trimmed, mInvites[1] + ' 个邀请');
        const mProjInvites = trimmed.match(RE_N_PROJECT_INVITATIONS);
        if (mProjInvites) return replaceTrimmed(raw, trimmed, mProjInvites[1] + ' 个项目邀请');
        const mImpRules = trimmed.match(RE_IMPORT_RULES_COUNT);
        if (mImpRules) return replaceTrimmed(raw, trimmed, '来自所选应用的 ' + mImpRules[1] + ' 条规则');
        const mImpSkills = trimmed.match(RE_IMPORT_SKILLS_MCP_COUNT);
        if (mImpSkills) return replaceTrimmed(raw, trimmed, '来自所选应用的 ' + mImpSkills[1] + ' 项技能、MCP 服务器与工具');
        const mImpSess = trimmed.match(RE_IMPORT_SESSIONS_COUNT);
        if (mImpSess) return replaceTrimmed(raw, trimmed, '过去 30 天内的 ' + mImpSess[1] + ' 个本地会话');
        const mItemsSel = trimmed.match(RE_ITEMS_SELECTED);
        if (mItemsSel) return replaceTrimmed(raw, trimmed, '已选择 ' + mItemsSel[1] + ' 项');
        const mChatsSkip = trimmed.match(RE_CHATS_ALREADY_IMPORTED);
        if (mChatsSkip) return replaceTrimmed(raw, trimmed, '已有 ' + mChatsSkip[1] + ' 个会话导入过，已自动跳过。');
        return null;
      }

      if (
        trimmed.length < 64 &&
        (c0 === 0x2318 || c0 === 0x2325 || c0 === 0x23ce || c0 === 0x21a9 || c0 === 65 || c0 === 67 || c0 === 69)
      ) {
        const mQueueHint = trimmed.match(RE_QUEUED_SHORTCUT_HINT);
        if (mQueueHint) {
          return replaceTrimmed(raw, trimmed, mQueueHint[1] + ' ' + QUEUED_SHORTCUT_HINT_MAP[mQueueHint[2]]);
        }
      }

      if (trimmed.includes('· Expires ')) {
        const mBankExp = trimmed.match(RE_BANKED_RESET_EXPIRES);
        if (mBankExp) {
          const covRaw = mBankExp[1] ? mBankExp[1].trim() : '';
          const covZh = covRaw ? lookupRawDict(covRaw) || covRaw : '';
          const prefix = covZh ? covZh + ' · ' : '· ';
          return replaceTrimmed(raw, trimmed, prefix + '过期时间：' + mBankExp[2].trim() + '（剩余 ' + mBankExp[3] + ' 天）');
        }
      }
      if (trimmed.includes('ready to import')) {
        const mReadyImp = trimmed.match(RE_ROOT_ITEMS_READY_IMPORT);
        if (mReadyImp) {
          return replaceTrimmed(raw, trimmed, mReadyImp[1].trim() + ' · ' + mReadyImp[2] + ' 项可导入');
        }
      }
      if (trimmed.includes('blocked by organization policy')) {
        const mOrgBlock = trimmed.match(RE_BLOCKED_BY_ORG_POLICY);
        if (mOrgBlock) {
          return replaceTrimmed(raw, trimmed, mOrgBlock[1].trim() + ' 已被组织策略阻止');
        }
      }
      if (c0 === 183) {
        return null;
      }

      const firstUpper = trimmed[0].toUpperCase();
      if (firstUpper === 'B') {
        const mBackModes = trimmed.match(RE_BACK_TO_MODES);
        if (mBackModes) {
          return replaceTrimmed(raw, trimmed, '返回模式列表，为 ' + formatGuidedModeLabelZh(mBackModes[1]) + ' 选择模型');
        }
        const mSlowEmbed = trimmed.match(RE_BLOCKED_OR_SLOW_EMBED);
        if (mSlowEmbed) {
          const wsRaw = mSlowEmbed[1].trim();
          const wsZh = wsRaw === 'Workspace' ? '工作区' : lookupRawDict(wsRaw) || wsRaw;
          return replaceTrimmed(raw, trimmed, '内嵌加载受阻或较慢，请改在 ' + wsZh + ' 中打开。');
        }
      } else if (firstUpper === 'C') {
        const mChooseMode = trimmed.match(RE_CHOOSE_MODEL_FOR);
        if (mChooseMode) {
          return replaceTrimmed(raw, trimmed, '为 ' + formatGuidedModeLabelZh(mChooseMode[1]) + ' 选择模型');
        }
        const mChangeMode = trimmed.match(RE_CHANGE_MODE_MODEL);
        if (mChangeMode) {
          const modeZh = formatGuidedModeLabelZh(mChangeMode[1]);
          let mName = mChangeMode[2].trim();
          let noteZh = '';
          const dotIdx = mName.indexOf('. ');
          if (dotIdx > 0) {
            const maybeNote = mName.slice(dotIdx + 2).trim();
            const noteStem = maybeNote.endsWith('.') ? maybeNote.slice(0, -1).trim() : maybeNote;
            const noteHit =
              lookupRawDict(maybeNote) ||
              (noteStem !== maybeNote ? lookupRawDict(noteStem) : undefined) ||
              translateQuotaExhaustedZh(maybeNote);
            if (typeof noteHit === 'string' && noteHit) {
              mName = mName.slice(0, dotIdx).trim();
              noteZh = '（' + noteHit.replace(/。$/, '') + '）';
            }
          }
          return replaceTrimmed(raw, trimmed, '更改 ' + modeZh + ' 模型，当前：' + mName + noteZh);
        }
        const mCtxFull = trimmed.match(RE_CONTEXT_WINDOW_FULL);
        if (mCtxFull) {
          const prefix = mCtxFull[1] ? '上下文窗口约已占用 ' : '上下文窗口已占用 ';
          const suffix = mCtxFull[3] ? '，上次回复后已压缩' : '';
          return replaceTrimmed(raw, trimmed, prefix + mCtxFull[2] + '%' + suffix);
        }
        const mRestartApply = trimmed.match(RE_RESTART_TO_APPLY);
        if (mRestartApply) {
          return replaceTrimmed(raw, trimmed, '重启 ' + mRestartApply[1].trim() + ' 后生效。');
        }
        const mImpCookies = trimmed.match(RE_COULD_NOT_IMPORT_COOKIES);
        if (mImpCookies) {
          return replaceTrimmed(raw, trimmed, '无法导入 ' + mImpCookies[1].trim() + ' 的 Cookie。');
        }
        const mCloudProj = trimmed.match(RE_SURFACE_PROJECT_BRANCH);
        if (mCloudProj) {
          return replaceTrimmed(raw, trimmed, (mCloudProj[1] === 'Cloud' ? '云端' : '远程') + '项目 (' + mCloudProj[2].trim() + ')');
        }
        const mCombExceed = trimmed.match(RE_COMBINED_EXCEEDS);
        if (mCombExceed) {
          return replaceTrimmed(raw, trimmed, '单条消息的附件总大小不能超过 ' + mCombExceed[1].trim() + '。');
        }
        const mPermCmd = trimmed.match(RE_PERM_COMMAND);
        if (mPermCmd && safeClosest(contextEl, '[data-testid="permission-details-toggle"]')) {
          return replaceTrimmed(raw, trimmed, '命令：' + mPermCmd[1].trim());
        }
      } else if (firstUpper === 'S') {
        const mSignInSurf = trimmed.match(RE_SIGN_IN_SURFACE);
        if (mSignInSurf) {
          return replaceTrimmed(raw, trimmed, '登录 ' + mSignInSurf[1].trim() + '（' + (mSignInSurf[2] === 'Cloud' ? '云端' : '远程') + '）');
        }
        const mSignInPanel = trimmed.match(RE_SIGN_IN_FROM_PANEL);
        if (mSignInPanel) {
          return replaceTrimmed(raw, trimmed, '请从 ' + mSignInPanel[1].trim() + ' 面板登录。');
        }
        const mSignInUse = trimmed.match(RE_SIGN_IN_TO_USE);
        if (mSignInUse) {
          return replaceTrimmed(raw, trimmed, '登录后即可使用 ' + mSignInUse[1].trim() + '！');
        }
        const mSettingsBar = trimmed.match(RE_SETTINGS_TITLE_BAR);
        if (mSettingsBar && safeClosest(contextEl, '[data-testid="settings-title-bar-text"]')) {
          const secRaw = mSettingsBar[1].trim();
          return replaceTrimmed(raw, trimmed, '系统设置 - ' + (lookupRawDict(secRaw) || secRaw));
        }
        const mSeeAll = trimmed.match(RE_SEE_ALL);
        if (mSeeAll) return replaceTrimmed(raw, trimmed, '查看全部 (' + mSeeAll[1] + ')');
        const mBreakdowns = trimmed.match(RE_SHOW_BREAKDOWNS);
        if (mBreakdowns) return replaceTrimmed(raw, trimmed, '展开明细 (' + mBreakdowns[1] + ' 项)');
        const mMoreSub = trimmed.match(RE_SHOW_MORE_SUBAGENTS);
        if (mMoreSub) return replaceTrimmed(raw, trimmed, '显示另外 ' + mMoreSub[1] + ' 个子智能体');
        const mStartSub = trimmed.match(RE_START_SUBAGENTS);
        if (mStartSub) {
          const verb = mStartSub[1].toLowerCase() === 'starting' ? '正在启动 ' : '已启动 ';
          return replaceTrimmed(raw, trimmed, verb + mStartSub[2] + ' 个子智能体');
        }
        const mShowMore = trimmed.match(RE_SHOW_N_MORE);
        if (mShowMore) {
          return replaceTrimmed(
            raw,
            trimmed,
            mShowMore[2]
              ? '再显示 ' + mShowMore[1] + ' 项（剩余 ' + mShowMore[2] + ' 项）'
              : '再显示 ' + mShowMore[1] + ' 项'
          );
        }
        const mSavedKey = trimmed.match(RE_SAVED_API_KEY_ENDING);
        if (mSavedKey) {
          return replaceTrimmed(raw, trimmed, '已保存尾号为 ' + mSavedKey[1].trim() + ' 的 Gemini API 密钥');
        }
        const mEarlierPosts = trimmed.match(RE_SWARM_SHOW_EARLIER_POSTS);
        if (mEarlierPosts) {
          return replaceTrimmed(raw, trimmed, '显示更早的 ' + mEarlierPosts[1] + ' 条发言（还有 ' + mEarlierPosts[2] + ' 条更早）');
        }
        const mSearchGoogle = trimmed.match(RE_SEARCH_GOOGLE);
        if (mSearchGoogle) return replaceTrimmed(raw, trimmed, '使用 Google 搜索“' + mSearchGoogle[1] + '”');
        const mSysDef = trimmed.match(RE_SYSTEM_DEFAULT_APP);
        if (mSysDef) return replaceTrimmed(raw, trimmed, '系统默认（' + mSysDef[1].trim() + '）');
        const activeSearch = translateEphemeralActive(trimmed, contextEl);
        if (activeSearch) return replaceTrimmed(raw, trimmed, activeSearch);
      } else if (firstUpper === 'P') {
        const mPluginsEnv = trimmed.match(RE_PLUGINS_ENV);
        if (mPluginsEnv) {
          const envRaw = mPluginsEnv[1].trim();
          const envZh = lookupRawDict(envRaw) || envRaw;
          return replaceTrimmed(raw, trimmed, '插件运行环境：' + envZh + (mPluginsEnv[2] ? '（离线）' : ''));
        }
        const mProceedPlan = trimmed.match(RE_PROCEED_PLAN_COMMENTS);
        if (mProceedPlan) {
          return replaceTrimmed(raw, trimmed, '继续执行实施计划并附带 ' + mProceedPlan[1] + ' 条评论');
        }
        const mPermDel = trimmed.match(RE_PERM_DELETE);
        if (mPermDel) {
          return replaceTrimmed(raw, trimmed, '永久删除 ' + mPermDel[1] + ' 及 ' + mPermDel[2] + ' 个进行中的会话。');
        }
        const mPluginPill = trimmed.match(RE_PLUGIN_PILL);
        if (mPluginPill && safeClosest(contextEl, '[data-testid="credential-plugin-pill"]')) {
          return replaceTrimmed(raw, trimmed, '插件：' + mPluginPill[1].trim());
        }
      } else if (firstUpper === 'W' || firstUpper === 'M') {
        if (firstUpper === 'M') {
          const mModelsFor = trimmed.match(RE_MODELS_FOR);
          if (mModelsFor) return replaceTrimmed(raw, trimmed, formatGuidedModeLabelZh(mModelsFor[1]) + ' 可选模型');
          const mMoveGrp = trimmed.match(RE_MOVE_TO_GROUP_NAMED);
          if (mMoveGrp) return replaceTrimmed(raw, trimmed, '移至分组：' + mMoveGrp[1].trim());
          const mManageApp = trimmed.match(RE_MANAGE_APP_SETTINGS);
          if (mManageApp) return replaceTrimmed(raw, trimmed, '管理 ' + mManageApp[1].trim() + ' 的应用设置。');
        }
        const mNamed = trimmed.match(RE_NAMED_LIMIT_RESETS);
        if (mNamed) {
          const pZh = NAMED_PERIOD_MAP[mNamed[1].toLowerCase()] || mNamed[1];
          return replaceTrimmed(raw, trimmed, pZh + '限额，' + formatCompactDurationZh(mNamed[2]) + '后重置');
        }
        if (firstUpper === 'W') {
          const mWaitingOn = trimmed.match(RE_SWARM_WAITING_ON);
          if (mWaitingOn) return replaceTrimmed(raw, trimmed, '等待 ' + mWaitingOn[1]);
          const mWorkingFor = trimmed.match(RE_SWARM_WORKING_FOR);
          if (mWorkingFor) return replaceTrimmed(raw, trimmed, '正在为 ' + mWorkingFor[1] + ' 工作');
          const mWorkedUpd = trimmed.match(RE_WORKED_FOR_UPDATES);
          if (mWorkedUpd) {
            return replaceTrimmed(raw, trimmed, '已工作 ' + mWorkedUpd[1].trim() + ' · ' + mWorkedUpd[2] + ' 条进展');
          }
          const mWorked = trimmed.match(RE_WORKED_FOR);
          if (mWorked) return replaceTrimmed(raw, trimmed, '已工作 ' + mWorked[1]);
        }
      } else if (firstUpper === 'T') {
        const mEffortFor = trimmed.match(RE_THINKING_EFFORT_FOR);
        if (mEffortFor) return replaceTrimmed(raw, trimmed, mEffortFor[1].trim() + ' 的思考强度');
        const mTakeCtrl = trimmed.match(RE_TAKE_CONTROL_OF);
        if (mTakeCtrl) return replaceTrimmed(raw, trimmed, '接管控制：' + mTakeCtrl[1].trim());
        const mFileExceed = trimmed.match(RE_FILE_EXCEEDS_UPLOAD);
        if (mFileExceed) return replaceTrimmed(raw, trimmed, '此文件超出 ' + mFileExceed[1].trim() + ' 上传限制。');
        const mFolderFiles = trimmed.match(RE_FOLDER_EXCEEDS_FILES);
        if (mFolderFiles) {
          return replaceTrimmed(raw, trimmed, '文件夹“' + mFolderFiles[1] + '”超出 ' + mFolderFiles[2] + ' 个文件的上传上限。');
        }
        const mFolderSize = trimmed.match(RE_FOLDER_EXCEEDS_SIZE);
        if (mFolderSize) {
          return replaceTrimmed(raw, trimmed, '文件夹“' + mFolderSize[1] + '”超出 ' + mFolderSize[2].trim() + ' 上传限制。');
        }
        const mFolderDepth = trimmed.match(RE_FOLDER_NESTED_DEEPER);
        if (mFolderDepth) {
          return replaceTrimmed(raw, trimmed, '文件夹“' + mFolderDepth[1] + '”的嵌套层级超过 ' + mFolderDepth[2] + ' 层。');
        }
        const mHookTools = trimmed.match(RE_HOOK_TOOLS_LIST);
        if (
          mHookTools &&
          safeClosest(contextEl, '[data-testid="customization-hooks-badge"], [data-testid="plugin-hooks-caution-list"]')
        ) {
          return replaceTrimmed(raw, trimmed, '工具：' + mHookTools[1].trim());
        }
        const mThought = trimmed.match(RE_THOUGHT_FOR);
        if (mThought) return replaceTrimmed(raw, trimmed, '已思考 ' + mThought[1]);
        const mThinking = trimmed.match(RE_THINKING_FOR);
        if (mThinking) return replaceTrimmed(raw, trimmed, '正在思考 ' + mThinking[1] + (mThinking[2] || ''));
        const mSwarmTo = trimmed.match(RE_SWARM_TO);
        if (mSwarmTo && (isSwarmFrame || mSwarmTo[1].startsWith('@'))) {
          return replaceTrimmed(raw, trimmed, '发给 ' + mSwarmTo[1]);
        }
        const mDelRec = trimmed.match(RE_DELETE_RECORDINGS_CONFIRM);
        if (mDelRec) {
          return replaceTrimmed(raw, trimmed, '这将从您的设备中删除 ' + mDelRec[1] + ' 条通话录音（' + mDelRec[2] + '），此操作无法撤销。');
        }
        const mTrustFolders = trimmed.match(RE_TRUST_FOLDERS_IN);
        if (mTrustFolders) {
          return replaceTrimmed(raw, trimmed, '信任 ' + mTrustFolders[1].trim() + ' 中的文件夹？');
        }
        const mTrustedThru = trimmed.match(RE_TRUSTED_THROUGH);
        if (mTrustedThru) {
          return replaceTrimmed(raw, trimmed, '通过 ' + mTrustedThru[1].trim() + ' 继承信任');
        }
        const mQuotaT = translateQuotaExhaustedZh(trimmed);
        if (mQuotaT) return replaceTrimmed(raw, trimmed, mQuotaT);
      } else if (firstUpper === 'F') {
        const mFoundComp = trimmed.match(RE_FOUND_ON_COMPUTER);
        if (mFoundComp) {
          return replaceTrimmed(raw, trimmed, '在本机检测到 ' + mFoundComp[1].trim() + '。');
        }
        const mSwarmFrom = trimmed.match(RE_SWARM_FROM);
        if (mSwarmFrom && (isSwarmFrame || mSwarmFrom[1].startsWith('@'))) {
          return replaceTrimmed(raw, trimmed, '来自 ' + mSwarmFrom[1]);
        }
      } else if (firstUpper === 'I') {
        const mImpDone = trimmed.match(RE_IMPORTED_N_ITEMS);
        if (mImpDone) {
          return replaceTrimmed(raw, trimmed, '已将 ' + mImpDone[1] + ' 项内容导入 Antigravity。');
        }
      } else if (firstUpper === 'N') {
        const mNoConn = trimmed.match(RE_NO_CONNECTORS_MATCH);
        if (mNoConn) {
          return replaceTrimmed(raw, trimmed, '没有匹配“' + mNoConn[1] + '”的连接器');
        }
        const mNoSrvPort = trimmed.match(RE_NO_SERVER_PORT);
        if (mNoSrvPort) {
          const surfZh = mNoSrvPort[2].toLowerCase() === 'cloud' ? '云端' : '远程';
          return replaceTrimmed(
            raw,
            trimmed,
            surfZh + '工作区内的 ' + mNoSrvPort[1] + ' 端口当前没有服务在监听。请先启动服务（或让智能体启动），然后重试。'
          );
        }
        const mNeverAllow = trimmed.match(RE_NEVER_ALLOW_APP);
        if (
          mNeverAllow &&
          safeClosest(contextEl, '[data-testid="computer-app-policy-retry"], [data-testid="computer-app-policies"]')
        ) {
          return replaceTrimmed(raw, trimmed, '永不允许 ' + mNeverAllow[1].trim());
        }
      } else if (firstUpper === 'O') {
        const mOpenSub = trimmed.match(RE_OPEN_SUBAGENT);
        if (mOpenSub) return replaceTrimmed(raw, trimmed, '打开子智能体：' + mOpenSub[1].trim());
        const mOpenHandle = trimmed.match(RE_SWARM_OPEN_HANDLE);
        if (mOpenHandle) return replaceTrimmed(raw, trimmed, '打开 ' + mOpenHandle[1]);
        const mOpenWs = trimmed.match(RE_OPEN_IN_WORKSPACE);
        if (
          mOpenWs &&
          safeClosest(contextEl, '[data-testid="preview-banner-switch-to-workspace"], [data-testid="browser-pane"]')
        ) {
          const wsRaw = mOpenWs[1].trim();
          const wsZh = wsRaw === 'Workspace' ? '工作区' : lookupRawDict(wsRaw) || wsRaw;
          return replaceTrimmed(raw, trimmed, '在 ' + wsZh + ' 中打开');
        }
        const mOpenPanel = trimmed.match(RE_OPEN_NAMED_PANEL);
        if (mOpenPanel && safeClosest(contextEl, 'button')) {
          return replaceTrimmed(raw, trimmed, '打开 ' + mOpenPanel[1].trim() + ' 面板');
        }
      } else if (firstUpper === 'G') {
        const mGoBoard = trimmed.match(RE_SWARM_GOTO_SEQ);
        if (mGoBoard) return replaceTrimmed(raw, trimmed, '跳转到看板中的 #' + mGoBoard[1]);
      } else if (firstUpper === 'E' || firstUpper === 'R' || firstUpper === 'L') {
        if (firstUpper === 'E') {
          const mExportPct = trimmed.match(RE_SWARM_EXPORTING_PCT);
          if (mExportPct) return replaceTrimmed(raw, trimmed, '正在导出 ' + mExportPct[1] + '%');
          const mOauthField = trimmed.match(RE_OAUTH_ENTER_FIELD);
          if (mOauthField) return replaceTrimmed(raw, trimmed, '请输入您的 ' + mOauthField[1].trim() + ' 以继续 OAuth 登录。');
        }
        if (firstUpper === 'L') {
          const mLoadEarlier = trimmed.match(RE_SWARM_LOADING_EARLIER_POSTS);
          if (mLoadEarlier) return replaceTrimmed(raw, trimmed, '正在加载更早的发言…（还有 ' + mLoadEarlier[1] + ' 条更早）');
        }
        if (firstUpper === 'R') {
          const mReorderMsg = trimmed.match(RE_REORDER_MSG);
          if (mReorderMsg) {
            return replaceTrimmed(raw, trimmed, '调整顺序：' + mReorderMsg[1].trim());
          }
          const mBankRedeem = trimmed.match(RE_BANKED_REDEEMED);
          if (mBankRedeem) {
            const rLabel = mBankRedeem[1].trim();
            const rCov = mBankRedeem[2].trim();
            const rLabelZh = lookupRawDict(rLabel) || rLabel;
            const rCovZh = lookupRawDict(rCov) || rCov;
            return replaceTrimmed(raw, trimmed, '已兑换 ' + rLabelZh + '！' + rCovZh + ' 已恢复至 100%。');
          }
          const mReviewComments = trimmed.match(RE_REVIEW_N_COMMENTS);
          if (mReviewComments) {
            return replaceTrimmed(raw, trimmed, '查看 ' + mReviewComments[1] + ' 条评论');
          }
          const mRenderFile = trimmed.match(RE_SWARM_RENDERING_FILE);
          if (mRenderFile) return replaceTrimmed(raw, trimmed, '正在渲染 ' + mRenderFile[1] + '…');
          const mRemProj = trimmed.match(RE_SURFACE_PROJECT_BRANCH);
          if (mRemProj) {
            return replaceTrimmed(raw, trimmed, (mRemProj[1] === 'Cloud' ? '云端' : '远程') + '项目 (' + mRemProj[2].trim() + ')');
          }
          const mReplCred = trimmed.match(RE_REPLACE_CRED_TITLE);
          if (mReplCred) {
            const kindZh = mReplCred[1].toLowerCase() === 'secret' ? '密钥' : '环境变量';
            return replaceTrimmed(raw, trimmed, '替换' + kindZh + '：' + mReplCred[2].trim());
          }
          const mRelaunchFor = trimmed.match(RE_RELAUNCH_FOR);
          if (
            mRelaunchFor &&
            safeClosest(contextEl, '[data-testid="computer-permissions-relaunch-hint"]')
          ) {
            return replaceTrimmed(raw, trimmed, '为 ' + mRelaunchFor[2].trim() + ' 重新启动 ' + mRelaunchFor[1].trim());
          }
          const mRemRecent = trimmed.match(RE_REMOVE_FROM_RECENT);
          if (mRemRecent) {
            return replaceTrimmed(raw, trimmed, '从最近记录移除 ' + mRemRecent[1].trim());
          }
          const mResets = trimmed.match(RE_RESETS_IN);
          if (mResets) {
            return replaceTrimmed(raw, trimmed, formatCompactDurationZh(mResets[1]) + '后重置');
          }
        }
        if (RE_EPHEMERAL_SUMMARY.test(trimmed)) {
          const translatedSummary = trimmed
            .split(/,\s*/)
            .map((part) => translateEphemeralClause(part))
            .join('、');
          return replaceTrimmed(raw, trimmed, translatedSummary);
        }
        const activeEphemeral = translateEphemeralActive(trimmed, contextEl);
        if (activeEphemeral) {
          return replaceTrimmed(raw, trimmed, activeEphemeral);
        }
        if (firstUpper === 'R') {
          const mRunFor = trimmed.match(RE_RUNNING_FOR);
          if (mRunFor) {
            return replaceTrimmed(raw, trimmed, '已运行 ' + mRunFor[1]);
          }
          if (!isInHeaderOrBreadcrumb(contextEl)) {
            const mRunCmd = trimmed.match(RE_RUNNING_CMD);
            if (mRunCmd) return replaceTrimmed(raw, trimmed, '正在运行 ' + mRunCmd[1]);
          }
        }
      } else if (firstUpper === 'D') {
        const mDirectLimits = trimmed.match(RE_DIRECT_UPLOAD_LIMITS);
        if (mDirectLimits) {
          return replaceTrimmed(
            raw,
            trimmed,
            '直接上传限制：每条消息最多 ' + mDirectLimits[1] + ' 个文件且总计 ' + mDirectLimits[2].trim() + '，或每个文件夹最多 ' + mDirectLimits[3] + ' 个文件。'
          );
        }
        const mDeclineInv = trimmed.match(RE_INVITE_ACTION_TO);
        if (mDeclineInv) {
          return replaceTrimmed(raw, trimmed, '拒绝对 ' + mDeclineInv[2].trim() + ' 的邀请');
        }
        const mDeclinedInv = trimmed.match(RE_DECLINED_INVITE_TO);
        if (mDeclinedInv) {
          return replaceTrimmed(raw, trimmed, '已拒绝对 ' + mDeclinedInv[1].trim() + ' 的邀请');
        }
        const mDelEnt = trimmed.match(RE_DELETE_ENTITY);
        if (mDelEnt) {
          const entMap = { project: '项目', workspace: '工作区', group: '分组', conversation: '对话' };
          return replaceTrimmed(raw, trimmed, '删除' + (entMap[mDelEnt[1].toLowerCase()] || mDelEnt[1]));
        }
        const mNamedD = trimmed.match(RE_NAMED_LIMIT_RESETS);
        if (mNamedD) {
          const pZh = NAMED_PERIOD_MAP[mNamedD[1].toLowerCase()] || mNamedD[1];
          return replaceTrimmed(raw, trimmed, pZh + '限额，' + formatCompactDurationZh(mNamedD[2]) + '后重置');
        }
        const mDelRecs = trimmed.match(RE_DELETED_RECORDINGS);
        if (mDelRecs) {
          return replaceTrimmed(raw, trimmed, '已删除 ' + mDelRecs[1] + ' 条录音 (' + mDelRecs[2] + ')');
        }
        const mDlFile = trimmed.match(RE_SWARM_DOWNLOAD_FILE);
        if (mDlFile) {
          return replaceTrimmed(raw, trimmed, '下载 ' + mDlFile[1]);
        }
      } else if (firstUpper === 'V') {
        const mVerTxt = trimmed.match(RE_ARIA_VERSION);
        if (mVerTxt) {
          return replaceTrimmed(raw, trimmed, '版本 ' + mVerTxt[1].trim());
        }
        const mVerBy = trimmed.match(RE_VERIFIED_BY);
        if (mVerBy && safeClosest(contextEl, '[data-testid="computer-confirmation-card"]')) {
          return replaceTrimmed(raw, trimmed, '已由 ' + mVerBy[1].trim() + ' 核验');
        }
      } else if (firstUpper === 'U') {
        const mUntilTomorrow = trimmed.match(RE_UNTIL_TOMORROW);
        if (mUntilTomorrow) {
          return replaceTrimmed(raw, trimmed, '推迟至明天 ' + mUntilTomorrow[1].trim() + '。');
        }
        const mUpNext = trimmed.match(RE_SWARM_UP_NEXT);
        if (mUpNext) {
          return replaceTrimmed(raw, trimmed, '接下来 · ' + mUpNext[1].trim());
        }
        const mUpd = trimmed.match(RE_UPDATED_AT);
        if (mUpd) {
          return replaceTrimmed(raw, trimmed, formatUpdatedAtZh(mUpd[1], mUpd[2]));
        }
        const mUploadLocal = trimmed.match(RE_UPLOAD_ALL_LOCAL);
        if (mUploadLocal) {
          return replaceTrimmed(raw, trimmed, '上传全部本地技能 (' + mUploadLocal[1] + ')');
        }
        const mUseBanked = trimmed.match(RE_USE_BANKED_RESET_LEFT);
        if (mUseBanked) {
          return replaceTrimmed(raw, trimmed, '使用储存重置（剩余 ' + mUseBanked[1] + ' 次）');
        }
        const mUntrustPath = trimmed.match(RE_UNTRUST_PATH);
        if (mUntrustPath && safeClosest(contextEl, '[data-testid="folder-untrust-btn"]')) {
          return replaceTrimmed(raw, trimmed, '取消信任 ' + mUntrustPath[1].trim());
        }
      } else if (firstUpper === 'Z') {
        const mZip = trimmed.match(RE_ZIPPING_FOLDER);
        if (mZip) {
          return replaceTrimmed(raw, trimmed, '正在打包 ' + mZip[1] + '…');
        }
      } else if (firstUpper === 'Y') {
        const mAttachUpTo = trimmed.match(RE_ATTACH_UP_TO_FILES);
        if (mAttachUpTo) {
          return replaceTrimmed(raw, trimmed, '每条消息最多可附加 ' + mAttachUpTo[1] + ' 个文件。');
        }
        const mUpdInt = trimmed.match(RE_UPDATE_INTERRUPT_CONVS);
        if (mUpdInt) {
          return replaceTrimmed(
            raw,
            trimmed,
            '您有 ' + mUpdInt[1] + ' 个进行中的会话。更新会将其暂停，更新完成后将自动恢复。'
          );
        }
        const mUpdCan = trimmed.match(RE_UPDATE_CANCEL_CONVS);
        if (mUpdCan) {
          return replaceTrimmed(
            raw,
            trimmed,
            '您有 ' + mUpdCan[1] + ' 个进行中的会话。更新会将其取消，之后需要您手动重新启动。'
          );
        }
        const mPlan = trimmed.match(RE_YOUR_PLAN);
        if (mPlan) {
          return replaceTrimmed(raw, trimmed, '当前套餐：' + mPlan[1].trim());
        }
        const mUsed = trimmed.match(RE_USED_LIMIT);
        if (mUsed) {
          const degreeMap = { some: '部分', all: '全部', most: '大部分' };
          const typeMap = { weekly: '每周', '5-hour': '5 小时', 'five-hour': '5 小时', daily: '每日' };
          const degree = degreeMap[mUsed[1].toLowerCase()] || mUsed[1];
          const type = typeMap[mUsed[2].toLowerCase()] || mUsed[2];
          const timeStr = mUsed[3]
            .replace(/\.$/, '')
            .replace(/(\d+)\s*days?/gi, '$1 天')
            .replace(/(\d+)\s*hours?/gi, '$1 小时')
            .replace(/(\d+)\s*minutes?/gi, '$1 分钟')
            .replace(/(\d+)\s*seconds?/gi, '$1 秒')
            .replace(/,\s*/g, ' ')
            .trim();
          return replaceTrimmed(raw, trimmed, '您已消耗' + degree + type + '额度，将在 ' + timeStr + ' 后完全重置。');
        }
        const mNotUsed = trimmed.match(RE_NOT_USED_LIMIT);
        if (mNotUsed) {
          const typeMap = { weekly: '每周', '5-hour': '5 小时', 'five-hour': '5 小时', daily: '每日' };
          const type = typeMap[mNotUsed[1].toLowerCase()] || mNotUsed[1];
          return replaceTrimmed(raw, trimmed, '您尚未消耗任何' + type + '额度。');
        }
        const mQuotaY = translateQuotaExhaustedZh(trimmed);
        if (mQuotaY) return replaceTrimmed(raw, trimmed, mQuotaY);
      } else if (firstUpper === 'A') {
        const mAcceptInv = trimmed.match(RE_INVITE_ACTION_TO);
        if (mAcceptInv) {
          return replaceTrimmed(raw, trimmed, '接受对 ' + mAcceptInv[2].trim() + ' 的邀请');
        }
        const mCred = trimmed.match(RE_AVAILABLE_AI_CREDITS);
        if (mCred) {
          return replaceTrimmed(raw, trimmed, '可用 AI 点数：' + mCred[1].trim());
        }
        const mAlwaysAllow = trimmed.match(RE_ALWAYS_ALLOW_APP);
        if (mAlwaysAllow) {
          return replaceTrimmed(raw, trimmed, '始终允许 ' + mAlwaysAllow[1].trim() + '（删除或发送前仍会询问）');
        }
        const mAddCred = trimmed.match(RE_ADD_CRED_TITLE);
        if (mAddCred) {
          const kindZh = mAddCred[1].toLowerCase() === 'network secret' ? '网络密钥' : '环境变量';
          return replaceTrimmed(raw, trimmed, '添加' + kindZh + '：' + mAddCred[2].trim());
        }
      }

      if (firstUpper === 'S' && trimmed.length < 240) {
        const mSideStart = trimmed.match(RE_STARTED_SIDE_QUOTE);
        if (mSideStart) {
          const quote = mSideStart[2].trim();
          const zh = mSideStart[1] === 'during' ? '发起于「' + quote + '」期间' : '发起自「' + quote + '」';
          return replaceTrimmed(raw, trimmed, zh);
        }
      }

      if (trimmed.length < 40 && firstUpper === 'E') {
        const mExit = trimmed.match(RE_EXITED_CODE_ONLY);
        if (mExit) {
          return replaceTrimmed(raw, trimmed, '退出码 ' + mExit[1] + (mExit[2] ? '。' : ''));
        }
      }
      if (trimmed.length < 240 && trimmed.includes('Exited with code')) {
        const mSumExit = trimmed.match(RE_SUMMARY_EXITED_CODE);
        if (mSumExit) {
          return replaceTrimmed(raw, trimmed, mSumExit[1].trim() + ' · 退出码 ' + mSumExit[2]);
        }
      }

      const lastCh = trimmed.charCodeAt(trimmed.length - 1);
      if (lastCh === 41) {
        if (RE_SUFFIX_DEFAULT.test(trimmed)) {
          const base = trimmed.replace(RE_SUFFIX_DEFAULT, '').trim();
          if (base) {
            const baseZh = resolveContextualDictTranslation(base, contextEl, lookupRawDict(base), false) || base;
            return replaceTrimmed(raw, trimmed, baseZh + '（默认）');
          }
        }
        if (RE_SUFFIX_EXPERIMENTAL.test(trimmed)) {
          const base = trimmed.replace(RE_SUFFIX_EXPERIMENTAL, '').trim();
          if (base) {
            const baseZh = resolveContextualDictTranslation(base, contextEl, lookupRawDict(base), false) || base;
            return replaceTrimmed(raw, trimmed, baseZh + '（实验性）');
          }
        }
      }
      if (lastCh === 116 || lastCh === 84) {
        const mModLim = trimmed.match(RE_MODEL_NAMED_LIMIT);
        if (mModLim) {
          const pZh = NAMED_PERIOD_MAP[mModLim[2].toLowerCase()] || mModLim[2];
          return replaceTrimmed(raw, trimmed, mModLim[1].trim() + ' ' + pZh + '限额');
        }
      }

      return null;
    }

    const I18N_ATTR_MISS_SEQ = win ? (win.__ag_i18n_boot_seq = (win.__ag_i18n_boot_seq || 0) + 1) : 1;
    const ATTR_ORIG_MAP = {
      title: 'data-ag-orig-title',
      placeholder: 'data-ag-orig-placeholder',
      'aria-label': 'data-ag-orig-aria-label'
    };

    function translateSingleAttr(el, attrName, origDataAttr, customResolver) {
      const verProp = '__ag_attr_ver_' + attrName;
      const missValProp = '__ag_attr_miss_val_' + attrName;
      const missSeqProp = '__ag_attr_miss_seq_' + attrName;
      const lastDataAttr = origDataAttr + '-last';
      const cur = el.getAttribute(attrName);
      if (!cur) {
        if (el.hasAttribute(origDataAttr)) el.removeAttribute(origDataAttr);
        if (el.hasAttribute(lastDataAttr)) el.removeAttribute(lastDataAttr);
        delete el[verProp];
        delete el[missValProp];
        delete el[missSeqProp];
        return;
      }
      const savedOrig = el.getAttribute(origDataAttr);
      const savedLast = el.getAttribute(lastDataAttr);
      if (savedOrig !== null && savedLast === cur && el[verProp] === PATCH_VERSION) {
        return;
      }
      if (savedOrig === null && el[missSeqProp] === I18N_ATTR_MISS_SEQ && el[missValProp] === cur) {
        return;
      }
      const origVal = savedOrig !== null && savedLast === cur ? savedOrig : cur;
      const trimmed = origVal.trim();
      const shouldSkipAttr = attrName === 'aria-label' && SKIP_ARIA_LABEL_VALUES.has(trimmed);
      const nextVal = shouldSkipAttr
        ? null
        : customResolver
        ? customResolver(trimmed, el)
        : typeof DICT[trimmed] === 'string'
        ? DICT[trimmed]
        : null;
      if (typeof nextVal === 'string') {
        if (savedOrig !== origVal) el.setAttribute(origDataAttr, origVal);
        if (savedLast !== nextVal) el.setAttribute(lastDataAttr, nextVal);
        el[verProp] = PATCH_VERSION;
        delete el[missValProp];
        delete el[missSeqProp];
        if (cur !== nextVal) {
          el.setAttribute(attrName, nextVal);
        }
      } else {
        if (savedOrig !== null && savedLast === cur) {
          el.setAttribute(attrName, savedOrig);
        }
        if (savedOrig !== null) el.removeAttribute(origDataAttr);
        if (savedLast !== null) el.removeAttribute(lastDataAttr);
        el[verProp] = PATCH_VERSION;
        el[missValProp] = origVal;
        el[missSeqProp] = I18N_ATTR_MISS_SEQ;
      }
    }

    function resolveAttrTranslation(atrim, el) {
      const directHit = lookupRawDict(atrim);
      if (typeof directHit === 'string') {
        const resolved = resolveContextualDictTranslation(atrim, el, directHit, true);
        return typeof resolved === 'string' ? resolved : null;
      }
      const mModel = atrim.match(RE_ARIA_MODEL);
      if (mModel) {
        let mName = mModel[1].trim();
        let noteZh = '';
        const sepMatch = mName.match(/(?:,\s+|\.\s+)/);
        if (sepMatch && sepMatch.index > 0) {
          const maybeNote = mName.slice(sepMatch.index + sepMatch[0].length).trim();
          const noteStem = maybeNote.endsWith('.') ? maybeNote.slice(0, -1).trim() : maybeNote;
          const noteHit = lookupRawDict(maybeNote) || (noteStem !== maybeNote ? lookupRawDict(noteStem) : undefined);
          if (typeof noteHit === 'string' && noteHit) {
            mName = mName.slice(0, sepMatch.index).trim();
            noteZh = '（' + noteHit + '）';
          }
        }
        if (mName === 'Select model') return '模型，当前：选择模型' + noteZh;
        return '模型，当前：' + mName + noteZh;
      }
      const lookupPerm = (s) => {
        if (s && s.toLowerCase() === 'default') return '敏感确认 (Default)';
        return lookupRawDict(s) || DICT[s.charAt(0).toUpperCase() + s.slice(1).toLowerCase()] || s;
      };
      const mPermSel = atrim.match(RE_ARIA_PERM_SEL);
      if (mPermSel) {
        const pMode = mPermSel[1].trim();
        return '权限模式，当前：' + lookupPerm(pMode);
      }
      const mPermFixed = atrim.match(RE_ARIA_PERM_FIXED);
      if (mPermFixed) {
        const pMode = mPermFixed[1].trim();
        const rawNote = (mPermFixed[2] || mPermFixed[3] || '').trim();
        if (!rawNote) {
          return '权限模式：' + lookupPerm(pMode);
        }
        const mappedNote =
          rawNote.toLowerCase() === 'cannot be changed mid-conversation'
            ? '会话中途无法更改'
            : lookupRawDict(rawNote) || computeTextTranslation(rawNote, el) || rawNote;
        return '权限模式：' + lookupPerm(pMode) + '（' + mappedNote + '）';
      }
      const mTurn = atrim.match(RE_ARIA_TURN);
      if (mTurn) {
        if (mTurn[3] && mTurn[4]) {
          return '第 ' + mTurn[3] + ' / ' + mTurn[4] + ' 轮对话';
        }
        const roleZh = mTurn[2].toLowerCase() === 'user' ? '用户' : '智能体';
        return '第 ' + mTurn[1] + ' 轮对话（' + roleZh + '）';
      }
      const mOlder = atrim.match(RE_ARIA_LOAD_OLDER);
      if (mOlder) {
        if (mOlder[2] && mOlder[3]) {
          return '加载更早的消息（当前显示 ' + mOlder[2] + ' / ' + mOlder[3] + '）';
        }
        return '加载更早的 ' + mOlder[1] + ' 轮对话';
      }
      const mBranch = atrim.match(RE_ARIA_BRANCH);
      if (mBranch) {
        const bName = mBranch[1].trim();
        return '分支，当前：' + (bName === 'Select branch' ? '选择分支' : bName);
      }
      const mProj = atrim.match(RE_ARIA_PROJECT);
      if (mProj) {
        const pName = mProj[1].trim();
        return '选择项目，当前：' + (pName === 'No project' || pName === 'No Project' ? '未关联项目' : pName);
      }
      const mLoc = atrim.match(RE_ARIA_LOCATION);
      if (mLoc) {
        const locName = mLoc[1].trim();
        const locLow = locName.toLowerCase();
        const mappedLoc =
          locLow === 'this computer' ? '本机' : locLow === 'cloud' ? '云端' : locLow === 'remote' ? '远程' : lookupRawDict(locName) || locName;
        return '智能体运行位置，当前：' + mappedLoc;
      }
      const mVer = atrim.match(RE_ARIA_VERSION);
      if (mVer) {
        return '版本 ' + mVer[1].trim();
      }
      return computeTextTranslation(atrim, el);
    }

    function translateElementAttrs(el) {
      if (!el || el.nodeType !== 1) return;
      translateSingleAttr(el, 'title', 'data-ag-orig-title', resolveAttrTranslation);
      translateSingleAttr(el, 'placeholder', 'data-ag-orig-placeholder', resolveAttrTranslation);
      translateSingleAttr(el, 'aria-label', 'data-ag-orig-aria-label', resolveAttrTranslation);
    }
    // ---- End imported core translation rules ----

    function translateTextInPlace(textNode) {
      if (!enabled || disposed || !textNode || textNode.nodeType !== 3) return false;
      var currentVal = textNode.nodeValue;
      var rec = origTextMap.get(textNode);
      if (!currentVal && !(rec && rec.lastVal === '')) return false;
      if (rec && rec.lastVal === currentVal && rec.ver === PATCH_VERSION) {
        return false;
      }
      if (!rec && shouldSkipNode(textNode, opts.skipSelectors)) return false;
      if (rec) {
        var parentCheck = textNode.parentElement || textNode.parentNode;
        if (!parentCheck || (currentVal && shouldSkipNode(textNode, opts.skipSelectors) && rec.lastVal !== currentVal)) {
          return false;
        }
      }
      var origRaw = rec && rec.lastVal === currentVal ? rec.origRaw : currentVal;
      var parentEl = textNode.parentElement || textNode.parentNode || null;
      var nextVal = computeTextTranslation(origRaw, parentEl);
      if (nextVal !== null && nextVal !== currentVal) {
        origTextMap.set(textNode, { origRaw: origRaw, lastVal: nextVal, ver: PATCH_VERSION });
        textNode.nodeValue = nextVal;
        return true;
      } else if (nextVal === null && rec && rec.lastVal === currentVal) {
        textNode.nodeValue = origRaw;
        origTextMap.delete(textNode);
      }
      return false;
    }

    function walkFallback(rootEl) {
      var count = 0;
      if (!rootEl) return 0;
      if (rootEl.nodeType === 1) {
        if (safeMatches(rootEl, EXCLUDE_SELECTOR)) {
          if ((rootEl.tagName === 'INPUT' || rootEl.tagName === 'TEXTAREA') && canTranslateElementAttrs(rootEl)) {
            translateElementAttrs(rootEl);
          }
          return 0;
        }
        if (typeof rootEl.hasAttribute === 'function' &&
            (rootEl.hasAttribute('title') || rootEl.hasAttribute('aria-label') || rootEl.hasAttribute('placeholder'))) {
          translateElementAttrs(rootEl);
        }
      }
      var nodes = rootEl.childNodes || [];
      for (var i = 0; i < nodes.length; i++) {
        var child = nodes[i];
        if (!child) continue;
        if (child.nodeType === 3) {
          if (translateTextInPlace(child)) count += 1;
        } else if (child.nodeType === 1) {
          var tag = String(child.tagName || '').toUpperCase();
          if (tag === 'CODE' || tag === 'PRE' || tag === 'SCRIPT' || tag === 'STYLE' || tag === 'NOSCRIPT' || tag === 'TEXTAREA') {
            if (tag === 'TEXTAREA' && canTranslateElementAttrs(child)) translateElementAttrs(child);
            continue;
          }
          count += walkFallback(child);
        }
      }
      return count;
    }

    var walkerFilter = {
      acceptNode: function (node) {
        if (node.nodeType === 1) {
          if (safeMatches(node, EXCLUDE_SELECTOR)) {
            if (node.isConnected && safeMatches(node, TEXT_IMMUTABLE_EXCLUDE_SELECTOR)) {
              immutableTextExclCache.set(node, true);
            }
            if (
              (node.tagName === 'INPUT' || node.tagName === 'TEXTAREA') &&
              canTranslateElementAttrs(node) &&
              (node.hasAttribute('title') || node.hasAttribute('aria-label') || node.hasAttribute('placeholder'))
            ) {
              translateElementAttrs(node);
            }
            return typeof NodeFilter !== 'undefined' ? NodeFilter.FILTER_REJECT : 2;
          }
          if (
            typeof node.hasAttribute === 'function' &&
            (node.hasAttribute('title') || node.hasAttribute('aria-label') || node.hasAttribute('placeholder'))
          ) {
            translateElementAttrs(node);
          }
          return typeof NodeFilter !== 'undefined' ? NodeFilter.FILTER_SKIP : 3;
        }
        return typeof NodeFilter !== 'undefined' ? NodeFilter.FILTER_ACCEPT : 1;
      }
    };

    function walkAndTranslate(rootEl) {
      if (!enabled || disposed) return 0;
      var target = rootEl || (doc && doc.body);
      if (!target) return 0;
      if (target.nodeType === 3) {
        var p = target.parentElement || target.parentNode;
        if (p && !isExcludedElement(p)) {
          return translateTextInPlace(target) ? 1 : 0;
        }
        return 0;
      }
      if (target.nodeType !== 1) return 0;
      if (isExcludedElement(target)) {
        if (
          (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') &&
          canTranslateElementAttrs(target) &&
          typeof target.hasAttribute === 'function' &&
          (target.hasAttribute('title') || target.hasAttribute('aria-label') || target.hasAttribute('placeholder'))
        ) {
          translateElementAttrs(target);
        }
        return 0;
      }
      if (
        typeof target.hasAttribute === 'function' &&
        (target.hasAttribute('title') || target.hasAttribute('aria-label') || target.hasAttribute('placeholder'))
      ) {
        translateElementAttrs(target);
      }
      if (doc && typeof doc.createTreeWalker === 'function' && typeof NodeFilter !== 'undefined') {
        var count = 0;
        try {
          var walker = doc.createTreeWalker(
            target,
            NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT,
            walkerFilter
          );
          while (walker.nextNode()) {
            if (translateTextInPlace(walker.currentNode)) count += 1;
          }
          return count;
        } catch (e) {
          return walkFallback(target);
        }
      }
      return walkFallback(target);
    }

    function restoreAttrsInRoot(rootEl) {
      if (!rootEl || typeof rootEl.querySelectorAll !== 'function') return;
      var attrNames = ['title', 'placeholder', 'aria-label'];
      try {
        var attrEls = rootEl.querySelectorAll(
          '[data-ag-orig-title], [data-ag-orig-title-last], [data-ag-orig-placeholder], [data-ag-orig-placeholder-last], [data-ag-orig-aria-label], [data-ag-orig-aria-label-last]'
        );
        for (var i = 0; i < attrEls.length; i++) {
          var el = attrEls[i];
          for (var j = 0; j < attrNames.length; j++) {
            var attr = attrNames[j];
            var origAttr = 'data-ag-orig-' + attr;
            var lastAttr = origAttr + '-last';
            if (el.hasAttribute(origAttr) || el.hasAttribute(lastAttr)) {
              var savedOrig = el.getAttribute(origAttr);
              var savedLast = el.getAttribute(lastAttr);
              var cur = el.getAttribute(attr);
              if (savedOrig !== null && (savedLast === null || cur === savedLast)) {
                el.setAttribute(attr, savedOrig);
              }
              el.removeAttribute(origAttr);
              el.removeAttribute(lastAttr);
              delete el['__ag_attr_ver_' + attr];
              delete el['__ag_attr_miss_val_' + attr];
              delete el['__ag_attr_miss_seq_' + attr];
            }
          }
          delete el.__ag_attr_ver;
        }
      } catch (e) {}
    }

    function restoreTree(rootEl) {
      if (!rootEl) return;
      if (doc && typeof doc.createTreeWalker === 'function' && typeof NodeFilter !== 'undefined') {
        try {
          var walker = doc.createTreeWalker(rootEl, NodeFilter.SHOW_TEXT);
          while (walker.nextNode()) {
            var node = walker.currentNode;
            var rec = origTextMap.get(node);
            if (rec) {
              if (node.nodeValue === rec.lastVal) {
                node.nodeValue = rec.origRaw;
              }
              origTextMap.delete(node);
            }
          }
          restoreAttrsInRoot(rootEl);
          return;
        } catch (e) {}
      }
      var nodes = rootEl.childNodes || [];
      for (var i = 0; i < nodes.length; i++) {
        var child = nodes[i];
        if (!child) continue;
        if (child.nodeType === 3) {
          var r = origTextMap.get(child);
          if (r) {
            if (child.nodeValue === r.lastVal) {
              child.nodeValue = r.origRaw;
            }
            origTextMap.delete(child);
          }
        } else if (child.nodeType === 1) {
          restoreTree(child);
        }
      }
      restoreAttrsInRoot(rootEl);
    }

    function clearScheduledFlush() {
      pending = false;
      if (rafId !== null) {
        if (typeof cancelAnimationFrame === 'function') {
          try { cancelAnimationFrame(rafId); } catch (e) {}
        }
        rafId = null;
      }
      if (fallbackTimer !== null) {
        clearTimeout(fallbackTimer);
        fallbackTimer = null;
      }
    }

    function flushTranslations() {
      clearScheduledFlush();
      if (disposed || !enabled) return;
      if (dirtyRoots.size === 0) return;
      if (dirtyRoots.size > 200) {
        dirtyRoots.clear();
        try { walkAndTranslate(doc && doc.body); } catch (e) {}
        return;
      }
      var roots = Array.from(dirtyRoots);
      var rootSet = new Set(roots);
      dirtyRoots.clear();
      for (var i = 0; i < roots.length; i++) {
        var r = roots[i];
        if (!r || r.isConnected === false) continue;
        var covered = false;
        for (var p = r.parentNode; p; p = p.parentNode) {
          if (rootSet.has(p)) { covered = true; break; }
        }
        if (!covered) {
          try { walkAndTranslate(r); } catch (e) {}
        }
      }
    }

    function scheduleFlush() {
      if (disposed || !enabled || pending) return;
      pending = true;
      if (typeof requestAnimationFrame === 'function') {
        rafId = requestAnimationFrame(flushTranslations);
      }
      fallbackTimer = setTimeout(flushTranslations, 80);
    }

    function observe(targetRoot) {
      disconnect();
      var rootNode = targetRoot || (doc && doc.body);
      if (!rootNode || typeof MutationObserver === 'undefined') return false;
      observer = new MutationObserver(function (mutations) {
        if (disposed || !enabled) return;
        var batchSafeSet = new Set();
        for (var i = 0; i < mutations.length; i++) {
          var m = mutations[i];
          if (m.type === 'characterData') {
            var t = m.target;
            if (!t) continue;
            var rec = origTextMap.get(t);
            if (rec && rec.lastVal === t.nodeValue && rec.ver === PATCH_VERSION) continue;
            if (t.parentElement && !isExcludedElement(t.parentElement, batchSafeSet)) {
              dirtyRoots.add(t);
            }
          } else if (m.type === 'attributes') {
            var el = m.target;
            if (!el || el.nodeType !== 1) continue;
            var attrName = m.attributeName;
            var origAttr = attrName ? ATTR_ORIG_MAP[attrName] : null;
            if (origAttr) {
              var curVal = el.getAttribute(attrName);
              if (
                curVal &&
                el['__ag_attr_ver_' + attrName] === PATCH_VERSION &&
                el.getAttribute(origAttr) !== null &&
                el.getAttribute(origAttr + '-last') === curVal
              ) {
                continue;
              }
            }
            if (canTranslateElementAttrs(el, batchSafeSet)) {
              try {
                if (origAttr) {
                  translateSingleAttr(el, attrName, origAttr, resolveAttrTranslation);
                } else {
                  translateElementAttrs(el);
                }
              } catch (e) {}
            }
          } else if (m.type === 'childList' && m.addedNodes && m.addedNodes.length > 0) {
            if (m.target && m.target.nodeType === 1 && isExcludedElement(m.target, batchSafeSet)) {
              continue;
            }
            for (var j = 0; j < m.addedNodes.length; j++) {
              var n = m.addedNodes[j];
              if (n && (n.nodeType === 1 || n.nodeType === 3)) {
                dirtyRoots.add(n);
              }
            }
          }
        }
        if (dirtyRoots.size > 0) scheduleFlush();
      });
      try {
        observer.observe(rootNode, {
          childList: true,
          subtree: true,
          characterData: true,
          attributes: true,
          attributeFilter: ['title', 'aria-label', 'placeholder']
        });
        return true;
      } catch (e) {
        observer = null;
        return false;
      }
    }

    function disconnect() {
      clearScheduledFlush();
      dirtyRoots.clear();
      if (observer) {
        try { observer.disconnect(); } catch (e) {}
        observer = null;
      }
    }

    function restoreAll(rootEl) {
      var target = rootEl || (doc && doc.body);
      if (target) restoreTree(target);
      origTextMap = new WeakMap();
    }

    function reloadOverride(nextInput) {
      restoreAll();
      overrideDict = loadOverrideDict(nextInput);
      rebuildMergedDict();
      if (doc && doc.body && enabled) return walkAndTranslate(doc.body);
      return 0;
    }

    function lookup(raw, contextEl) {
      var trimmed = String(raw || '').trim();
      if (!trimmed) return null;
      var direct = lookupRawDict(trimmed);
      if (typeof direct === 'string') return direct;
      var dyn = computeTextTranslation(trimmed, contextEl || null);
      return typeof dyn === 'string' ? dyn : null;
    }

    function destroy() {
      disposed = true;
      disconnect();
      restoreAll();
    }

    if (opts.autoObserve && doc && doc.body && enabled) {
      walkAndTranslate(doc.body);
      observe(doc.body);
    }

    return {
      translateTree: walkAndTranslate,
      translateTextInPlace: translateTextInPlace,
      translateElementAttrs: translateElementAttrs,
      computeTextTranslation: computeTextTranslation,
      resolveAttrTranslation: resolveAttrTranslation,
      observe: observe,
      disconnect: disconnect,
      restoreAll: restoreAll,
      reloadOverride: reloadOverride,
      setEnabled: function (flag) {
        enabled = Boolean(flag);
        if (!enabled) {
          disconnect();
          restoreAll();
        } else if (doc && doc.body) {
          walkAndTranslate(doc.body);
          if (opts.autoObserve) observe(doc.body);
        }
      },
      lookup: lookup,
      dictSize: function () { return Object.keys(BUILTIN_DICT).length; },
      destroy: destroy
    };
  }

  return {
    BUILTIN_DICT: BUILTIN_DICT,
    DEFAULT_EXCLUDE_I18N: DEFAULT_EXCLUDE_I18N,
    loadOverrideDict: loadOverrideDict,
    shouldSkipNode: shouldSkipNode,
    createI18nEngine: createI18nEngine
  };
});
