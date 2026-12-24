/* DreamSkin Prism - Capsule Telemetry Engine (browser IIFE)
 * Adapted from agy-capsule deck_injector.mjs + ui.mjs + turn_ui.mjs + usage_ui.mjs + quota_scheduler.mjs.
 * Includes cache countdown, 4-segment context breakdown, 3-color speed motion dot, request failure & TTFT queue alerts.
 * Single-instance idempotent mount(cfg) / destroy(), zero external URLs, zero storage.
 */
(function (root, factory) {
  var api = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.__dsCapsuleEngine = api;
})(typeof globalThis !== 'undefined' ? globalThis : (typeof window !== 'undefined' ? window : this), function (root) {
  'use strict';

  var INSTANCE_TS = Date.now();

// Self-contained so it can be embedded in the shared renderer runtime.
function createTurnPresentation(formatTokens) {
  const dictionaries = {
    en: {
      turnMetrics: 'Last turn', showTurnMetrics: 'Turn metrics', turnRequests: 'Requests', turnWrite: 'Write', turnThinking: 'Think', turnElapsed: 'Elapsed',
      turnLabel: 'Turn', turnReqsLabel: 'Reqs', turnReqsShort: 'Re',
      turnScopeTip: 'Totals for the current turn since your latest user message.',
      childTurnScopeTip: 'Totals for this subagent’s latest execution.',
      childTurnElapsedTip: 'Time since this execution started, including model waits and tool execution.',
      turnRequestsTip: 'Model requests sent in this turn (including retries).',
      turnWriteTip: 'Total reply and tool-call tokens generated in this turn.',
      turnThinkingTip: 'Total thinking tokens generated in this turn.',
      turnElapsedTip: 'Total elapsed time for this turn, including model waits and tool execution.',
      turnKnownTip: 'Recorded', turnMissingTip: 'Attempts missing usage',
    },
    'zh-CN': {
      turnMetrics: '本轮', showTurnMetrics: '本轮统计', turnRequests: '请求数', turnWrite: '写入', turnThinking: '思考', turnElapsed: '耗时',
      turnLabel: '本轮', turnReqsLabel: '请求', turnReqsShort: '请',
      turnScopeTip: '从最近一条用户消息开始，整轮对话的累计统计。',
      childTurnScopeTip: '该子 Agent 最近一次执行的累计统计。',
      childTurnElapsedTip: '从本次执行开始计时，包含模型等待与工具执行。',
      turnRequestsTip: '本轮发出的模型请求次数（含重试）。',
      turnWriteTip: '本轮所有请求累计生成的回复与工具调用 token。',
      turnThinkingTip: '本轮所有请求累计生成的思考 token。',
      turnElapsedTip: '从发出消息到本轮结束的总耗时（含模型等待与工具执行）。',
      turnKnownTip: '已记录', turnMissingTip: '缺少用量的尝试数',
    },
    'zh-TW': {
      turnMetrics: '本輪', showTurnMetrics: '本輪統計', turnRequests: '請求數', turnWrite: '寫入', turnThinking: '思考', turnElapsed: '耗時',
      turnLabel: '本輪', turnReqsLabel: '請求', turnReqsShort: '請',
      turnScopeTip: '從最近一條使用者訊息開始，整輪對話的累計統計。',
      childTurnScopeTip: '此子 Agent 最近一次執行的累計統計。',
      childTurnElapsedTip: '從本次執行開始計時，包含模型等待與工具執行。',
      turnRequestsTip: '本輪發出的模型請求次數（含重試）。',
      turnWriteTip: '本輪所有請求累計產生的回覆與工具呼叫 token。',
      turnThinkingTip: '本輪所有請求累計產生的思考 token。',
      turnElapsedTip: '從發出訊息到本輪結束的總耗時（含模型等待與工具執行）。',
      turnKnownTip: '已記錄', turnMissingTip: '缺少用量的嘗試數',
    },
  };
  function turnMetricsMarkup(className = 'generation-block') {
    const col = (key, label) => `<div class="turn-bar-item" data-turn-row="${key}"><span class="turn-bar-line" aria-hidden="true"></span><span class="turn-bar-label" data-i18n="${label}"></span>${key === 'requests' ? '<span class="turn-bar-short" data-i18n="turnReqsShort" aria-hidden="true">Re</span>' : ''}<span class="turn-bar-val" data-turn-metric="${key}">—</span></div>`;
    return `<div class="${className}" data-turn-metrics-block hidden><div class="turn-bar-list">${col('elapsed', 'turnLabel')}${col('requests', 'turnReqsLabel')}${col('thinking', 'turnThinking')}${col('write', 'turnWrite')}</div></div>`;
  }
  function turnMetricsText(data = {}, t = dictionaries.en, nowMs = Date.now()) {
    let rawElapsed = data.duration;
    if ((['running', 'queued'].includes(data.state) || (!data.executionId && data.state === 'unknown')) && data.startedAtMs > 0) rawElapsed = nowMs >= data.startedAtMs ? (nowMs - data.startedAtMs) / 1000 : null;
    const durationText = value => {
      if (!Number.isFinite(value) || value < 0) return '—';
      const seconds = Math.floor(value);
      if (seconds < 60) return seconds + 's';
      const minutes = Math.floor(seconds / 60);
      if (minutes < 10) return seconds % 60 ? `${minutes}m${seconds % 60}s` : `${minutes}m`;
      if (minutes < 60) return `${minutes}m`;
      const hours = Math.floor(minutes / 60);
      const remMin = minutes % 60;
      return hours < 10 && remMin ? `${hours}h${remMin}m` : `${hours}h`;
    };
    const elapsed = durationText(rawElapsed);
    const reqCount = Number.isFinite(data.requestCount) ? data.requestCount : null;
    const partial = key => data[key] === null ? `\n${t.turnKnownTip}: ${formatTokens(data.knownTotals?.[key])}\n${t.turnMissingTip}: ${data.missingUsageRequests || 0}` : '';
    const requestsTitle = `${t.turnRequestsTip}\n${t.turnKnownTip}: ${data.knownRequestCount ?? 0}`;
    return {
      heading: t.turnMetrics,
      requests: reqCount == null ? '—' : String(reqCount),
      write: formatTokens(data.write), thinking: formatTokens(data.thinking), elapsed,
      requestsTitle,
      writeTitle: t.turnWriteTip + partial('write'), thinkingTitle: t.turnThinkingTip + partial('thinking'),
      elapsedTitle: data.executionId ? `${t.childTurnScopeTip}\n${t.childTurnElapsedTip}` : `${t.turnScopeTip}\n${t.turnElapsedTip}`,
    };
  }
  function renderTurnMetrics(root, data, labels, prefs = {}, nowMs = Date.now()) {
    const view = turnMetricsText(data || {}, labels, nowMs);
    for (const block of root.querySelectorAll('[data-turn-metrics-block]')) {
      block.hidden = prefs.showTurnMetrics === false || !data;
      for (const node of block.querySelectorAll('[data-turn-metric]')) node.textContent = view[node.dataset.turnMetric];
      for (const row of block.querySelectorAll('[data-turn-row]')) row.title = view[row.dataset.turnRow + 'Title'];
    }
    return view;
  }
  return { dictionaries, turnMetricsMarkup, turnMetricsText, renderTurnMetrics };
}

// Shared presentation only. Token counts and breakdown arithmetic stay unchanged.
function createPresentation(turnFactory = createTurnPresentation) {
  const dictionaries = {
    en: {
      cache: 'Cache', turn0: 'Turn0', read: 'Read', think: 'Think', write: 'Write',
      used: 'used', fiveHours: '5 Hours', weekly: 'Weekly', soon: 'soon', active: 'Active',
      settings: 'Display settings', language: "Display language",
      cdpTitle: 'Footer capsule is off',
      cdpBody: "agy-capsule can't reach Antigravity's debugging port, so it can't show the capsule under the input box. Newer Antigravity versions don't open this port by default. Sidebar stats still work.",
      cdpHow: 'How to enable', cdpScript: 'One step (Windows): in the folder you downloaded agy-capsule to, run', cdpManual: 'Or by hand: add this to the end of the Target field of your Antigravity shortcut', cdpRestart: 'Then quit Antigravity completely and open it again.',
      cdpRestartTitle: "Footer capsule didn't load this launch (no plugin update needed)",
      cdpRestartBodyShortcutOk: "Your shortcut still has the debugging switch. Antigravity's auto-update restarts without using your shortcut — just quit Antigravity completely and reopen it from your shortcut. No agy-capsule update needed.",
      cdpRestartBodyShortcutMissing: "Antigravity's update likely recreated your shortcut and cleared the debugging switch (no agy-capsule update needed). Restore the switch below, then quit Antigravity completely and reopen it from your shortcut.",
      cdpRestartBodyGeneric: "The footer capsule worked here before, so you don't need to update agy-capsule. Antigravity's auto-update restarts without your shortcut — quit Antigravity completely and reopen it from your shortcut or launcher icon.",
      cdpRestartHow: 'Troubleshooting & manual setup',
      cdpFixShortcutBtn: 'Restore shortcut switch', cdpFixShortcutBusy: 'Restoring…',
      cdpFixShortcutDone: 'Shortcut restored. Quit Antigravity completely and reopen it from your shortcut.',
      cdpFixShortcutPartial: 'The shortcuts we found have the debugging switch, but some folders could not be checked. If the problem persists, run the script below manually.',
      cdpFixShortcutAdmin: 'Some all-users shortcuts need administrator permission. Run the script below in an elevated PowerShell.',
      cdpFixShortcutNotFound: 'No Antigravity shortcuts were found to restore. Check the manual setup steps below.',
      cdpFixShortcutError: 'Could not run shortcut repair. Try running the script below manually.',
      cdpNotifyTitle: 'agy-capsule: No plugin update needed',
      cdpNotifyBodyOk: 'Antigravity restarted without your shortcut (e.g. after a client update). Quit Antigravity completely and reopen from your shortcut to restore the footer capsule.',
      cdpNotifyBodyMissing: 'An Antigravity update cleared your shortcut switch (no plugin update needed). Open the agy-capsule sidebar to restore it in one click, then restart from your shortcut.',
      notifyCdpRestart: 'Restart recovery notice',
      showSideChatCapsules: 'Side chat capsules',
      showGitBranch: 'Git branch in footer',
      gitBranchTip: 'Show the branch for each chat. Click to pin the panel and copy the branch or folder path. Hidden outside Git repositories.',
      gitBranch: 'Branch', gitCommit: 'Detached HEAD', gitPath: 'Folder', gitLocal: 'Local', gitWorktree: 'Worktree',
      gitCopy: 'Click to copy', gitCopied: 'Copied', gitCopyFailed: 'Copy failed',
      showTimeline: 'Conversation timeline',
      showDesktopPet: 'Windows desktop',
      desktopPetTip: 'Show a draggable desktop pet for chat activity and quick prompts.',
      notifyUpdates: 'Update alerts', notifyUpdatesHelp: 'Check GitHub automatically and show new releases in the sidebar. Turning this off stops background checks.',
      versionCapsule: 'Update capsule', versionCapsuleHelp: 'Show update alerts in the chat input bar. Turning off Update alerts hides this capsule and remembers your choice. Other capsules are unaffected.',
      versionCheck: 'Check updates', versionChecking: 'Checking…', versionUpToDate: 'Up to date',
      versionAvailable: 'Update available', versionChanges: "What's new", versionRelease: 'Release notes', versionDismiss: 'Not now', versionClose: 'Dismiss notice',
      versionUpdate: 'Update', versionUpdating: 'Updating…', versionUpdated: 'Update complete. Reloading…',
      versionUpdateFailed: 'Update failed', versionDownloadFailed: 'Download failed', versionUpdateManual: 'Manual update', versionRetry: 'Retry',
      versionUpdateBusy: 'An update is already running.', versionUpdateTimeout: 'The download timed out.',
      versionUpdateChanged: 'The latest version has changed. Check again first.', versionUpdateRelease: 'Could not verify the latest release.',
      versionUpdateDownload: 'Could not download the GitHub archive.', versionUpdateRedirect: 'GitHub returned an unexpected download link.',
      versionUpdateSize: 'The archive exceeds the size limit.', versionUpdateArchive: 'The archive is incomplete or did not pass validation.',
      versionUpdateNotInstalled: 'This is not an installed copy of the plugin.', versionUpdateInstall: 'Could not complete the local update.',
      versionUpdatePermission: 'Access to the update files was denied. Check the plugin folder and its parent folder permissions.',
      versionUpdateLocked: 'An update file is in use. Quit Antigravity completely, then update manually.',
      versionUpdatePathConflict: 'An existing file or folder conflicts with the update.',
      versionUpdateRestored: 'The previous version was restored.',
      versionUpdateRecovery: 'Could not restore all files. Reinstall the plugin manually.',
      versionCopyDiagnostics: 'Copy diagnostics', versionDiagnosticsCopied: 'Diagnostics copied.',
      versionCopyPrompt: 'Copy AI prompt', versionPromptCopied: 'Prompt copied. Paste it into your AI chat.',
      versionUpdatePrompt: 'Help me update agy-capsule to the target version below. Download and extract the source ZIP from the official GitHub release: {release}. If the update can run without closing Antigravity, use {script}, preserve my settings, and verify the installed version. Do not quit or restart Antigravity for me. End with “What you need to do yourself” and list what I still need to click or run, or say no manual steps are needed.',
      versionPromptLocked: 'The update files are in use. Download and extract the release, but do not run the installer. Give me all remaining steps before I quit: (1) quit Antigravity completely, (2) run {script} from the extracted folder—give me the full path and exactly what to double-click or what command to run, and (3) reopen Antigravity and check the installed version. Do not ask me to wait for you to continue after I quit.',
      versionDiagnosticsManual: 'Clipboard unavailable. Copy the selected text manually.',
      versionCheckFailed: 'Check failed', versionNetwork: 'Could not reach GitHub.', versionTimeout: 'GitHub took too long to respond.',
      versionSidecar: 'The sidebar version service could not be reached.',
      versionRateLimit: 'GitHub is rate-limiting requests. Try again later.', versionNoRelease: 'GitHub did not return a published release.',
      versionRateLimitUntil: 'GitHub is rate-limiting requests. Try again after {time}.',
      versionInvalidRelease: 'GitHub returned an invalid release version.', versionLocalMissing: 'The installed version could not be read.', versionHttp: 'GitHub returned HTTP {status}.',
      cdpRestartPreview: 'Notify once if a client update restart skips the shortcut',
      sideChatCapsulesTip: 'Also show capsules in the side chat composer, next to its model button',
      showTimelineTip: 'Reveal a minimal turn timeline on the right edge of the chat: hover for first-line summary & timestamp, click to jump',
      sidebarStats: 'Statistics', sidebarSettings: 'Settings', sidebarFx: 'Models', sidebarNavigation: 'Sidebar view',
      settingsLanguage: 'Settings language', modelEffortPicker: 'Enhanced model capsule', nativeModelCapsule: 'Revert to native model capsule', nativeModelCapsuleTip: 'Reverting temporarily disables all features on this page.', hideModelTags: 'Hide model tags', hideDefaultEffort: 'Hide default effort', customizeModelList: 'Customize models', modelPickerEmpty: 'Enable the footer capsule and open an existing conversation to list its models.', modelPickerUnconfirmed: 'Selection unconfirmed. Check the native menu.', highlightActiveModel: 'Highlight active model', childRequestModel: 'Model used in the last request',
      hideUnavailableQuota: 'Hide absent quota windows',
      showGeminiResets: 'Show Gemini reset updates',
      showGeminiResetsSource: 'Source link',
      showGeminiResetsTip: 'Automatically checks gemini-resets.com while active. Pin the quota panel to open the original posts.',
      exportQuotaJson: 'Export quota JSON for external tools',
      exportQuotaJsonTip: 'Exports to ~/.gemini/config/agy-capsule/quota-export.json from the existing cache when enabled and on normal quota refreshes. Cached data may be stale when Antigravity is inactive. Disable the source in your external HUD when turning this off.',
      showCacheHitInFooter: 'Cache hit rate', cacheHitDecimal: '1 decimal', cacheMissSuffix: ' ({n} miss)', compactionPrefix: '{n} comp · ', avgSpeedLabel: 'Session avg', showAvgTps: 'Session avg', showCompactionCount: 'Compaction count', showConversationUsage: 'Session usage', avgSpeedTip: 'Weighted average output speed across measured requests in this session (± standard deviation).', convUsageLabel: 'This chat', convUsageRequests: '{n} reqs', usageUncached: 'Uncached', usageCacheRead: 'Cache read', usageOutput: 'Output',
      cacheHitRate: 'Cache hit rate',
      showCacheWarnings: 'Cache expiry alert',
      cacheWarnMin: 'Yellow alert (min)', cacheColdMin: 'Red alert (min)',
      showContextWarnings: 'Context overload alert', contextWarnPct: 'Warning threshold (%)', contextCriticalPct: 'Overload threshold (%)', showRequestErrors: 'Request failure alert',
      showQueueWarnings: 'First-token wait alert', queueWarnSec: 'Wait alert threshold (s)',
      queueShort: 'Wait', queueHeading: 'First-token wait',
      queueDetail: '{count} wait interval(s) reached {sec}s this turn. Times come from reported TTFT or local step timing. The cause is unknown.',
      queueLiveNow: 'Estimated current wait: {sec}s.',
      queueDiagnostic: 'Slow waits this turn: {list} (threshold {sec}s)',
      highContextTip: 'Context usage is high. Consider compacting or starting a new chat.',
      overflowContextTip: 'Latest request exceeded the model context limit.',
      requestFailure: 'Request failure', retryAfter: 'Server-reported retry wait:',
      error_quota_exhausted: 'Quota exhausted', error_rate_limited: 'Rate limited', error_request_timeout: 'Request timed out', error_network_error: 'Disconnected', error_auth_error: 'Authentication error', error_service_unavailable: 'Service busy', error_unknown: 'Unknown reason',
      detail_quota_exhausted: 'The request reported quota exhaustion. Switch to an available model or wait for its quota reset.',
      detail_rate_limited: 'The request was rate limited. Wait and retry.',
      detail_request_timeout: 'This model request timed out. The turn may still continue.',
      detail_network_error: 'The connection for this model request failed. Check the connection and retry.',
      detail_auth_error: 'The request failed authentication or permission checks. Check sign-in and account access.',
      detail_service_unavailable: 'The model service is temporarily unavailable. Retry later or switch models.',
      detail_unknown: 'The model request failed, but the reported information does not identify a known cause.',
      showSpeed: 'Generation speed', showRequestMetrics: 'Last request', showUsageCapsule: 'Show this capsule', showUsageCapsuleTip: 'Controls whether the usage capsule appears in the chat input bar; does not affect the persistent usage panels in the sidebar.', usageCapsule: 'Today’s usage', showUsageActivity: 'By date', showModelUsage: 'By model', usageTooltipDelay: 'Hover tooltip delay', usageTooltipDelayTip: 'Wait 1 second before showing usage chart hover tooltips. Off by default (shows immediately).',
      speedAnimation: 'Effects',
      saveFailed: 'Could not save. Please try again.',
      panelAuthFailed: 'This panel is not authorized and cannot display statistics. Close it and reopen agy-capsule from Antigravity. (S1)',
      healthCode: 'Code', healthSidebarTitle: 'Sidebar statistics unavailable', healthStatsTitle: 'Check sidebar statistics', healthFooterTitle: 'Footer capsule paused',
      healthS2: 'The plugin backend is not responding. The figures below may be out of date. Close and reopen the sidebar. If that does not help, quit Antigravity completely and restart it.',
      healthS3: 'The conversation data folder could not be found. Sidebar statistics are unavailable. Antigravity may have changed where it stores conversations. Update agy-capsule to the latest version; if this still appears, ask your AI assistant to open a GitHub issue at Lumidarin/agy-capsule with code S3.',
      healthS4: 'Conversation data could not be read. Sidebar statistics may be inaccurate. Quit Antigravity completely and restart it.',
      healthS5: 'The agy-capsule sidebar could not start because Antigravity did not supply authorization. Update both Antigravity and agy-capsule. If it still fails, ask your AI assistant to open a GitHub issue at Lumidarin/agy-capsule with code S5.',
      healthF2: 'The plugin could not verify that this window belongs to Antigravity, so it did not attach the footer. Antigravity may have changed its internals. Update agy-capsule to the latest version; if this still appears, ask your AI assistant to open a GitHub issue at Lumidarin/agy-capsule with code F2. Sidebar statistics still work.',
      healthF3: 'If you are in a conversation but cannot see the footer capsule, the Antigravity layout may have changed. Update agy-capsule to the latest version; if this still appears, ask your AI assistant to open a GitHub issue at Lumidarin/agy-capsule with code F3. Sidebar statistics still work.',
      healthF4: 'The footer capsule could not attach. Quit Antigravity completely and restart it. If it still fails, ask your AI assistant to open a GitHub issue at Lumidarin/agy-capsule with code F4. Sidebar statistics still work.',
      newChat: 'New conversation', cached: 'cached',
      cachedInput: 'Cached input', lastActivity: 'Last recorded activity', cacheWarning: 'Approaching the {m}m reminder threshold', cacheCold: '{m}m threshold reached; cache may be cold',
      context: 'Context details', quota: 'Model quotas',
      contextUsed: 'Used', contextLimit: 'Limit', contextRemaining: 'Remaining', uncachedInput: 'Uncached input', ofLimit: '{pct} of context limit', resetAt: 'Resets', resetUnknown: 'Reset time not reported',
      contextScope: 'Current request input context (excludes its new output).',
      contextCompactionEstimate: 'Antigravity’s estimate after compaction. The next measured request replaces it.',
      turn0Tip: 'Starting context baseline for this cycle (system prompt and carried history).',
      readTip: 'Added context input (user messages, read files, and tool outputs).',
      writeTip: 'Prior model replies and tool calls kept in current context (excludes latest reply).',
      thinkTip: 'Prior model thinking kept in current context (excludes latest reply).',
      output: "Total output", reply: 'Response / tool calls', thinking: 'Thinking',
      totalTime: "Request duration", streamTime: 'Stream',
      speedTip: "Generation speed = total output ÷ request duration (TTFT + stream).",
      outputTip: "Output of latest request",
      ttftTip: "First-token wait to total duration of the latest request.",
      totalTimeTip: "Request duration (TTFT + stream); excludes tool execution.",
      appearanceSection: 'Global appearance', featuresSection: 'Features', sessionCapsuleSection: 'Session', quotaCapsuleSection: 'Quota', alertCapsuleSection: 'Alerts', chatWindowSection: 'Chat window', usageSection: 'Usage',
      surfaceCapsule: 'Capsule', surfaceSidebar: 'Sidebar', surfaceCapsuleTip: 'Show in input bar capsule', surfaceSidebarTip: 'Show in sidebar',
      sidebarEmptyTitle: 'No sidebar modules enabled', sidebarEmptyAction: 'Open settings',
      fxSliderSection: 'Effort slider', fxOrchestratorSection: 'Orchestrator capsule', fxPreviewSection: 'Live preview',
      effortMotion: 'Animation speed', motionFast: 'Fast', motionFull: 'Slow',
      effortTicks: 'Tier marks', ticksHighlight: 'Bright', ticksDim: 'Dim', ticksHidden: 'Hidden',
      showModelDots: 'Model dots',
      effortTheme: 'Style', themeAuto: 'Auto', themeGemini: 'Gemini', themeClaude: 'Claude', themeCodex: 'Codex',
      geminiTheme: 'Gemini', geminiPhysical: 'Physical', geminiRibbon: 'Ribbon', geminiNebula: 'Nebula',
      claudeTheme: 'Claude', claudeMatrix: 'Matrix', claudeBars: 'Weave', claudeSpark: 'Starburst',
      codexTheme: 'Codex', codexNebula: 'Nebula', codexBeam: 'Beam', codexOrb: 'Liquid orb',
      orchestratorMode: 'Mode', orchModeFollow: 'Follow', orchModeDock: 'Dock', orchModeCustom3d: 'Custom',
      orchestrator3dStyle: 'Custom style', orch3dChamber: 'Chamber', orch3dHelix: 'Helix', orch3dOrbital: 'Orbital', orch3dMatrix: 'Matrix 3D', orch3dLouver: 'Louver', orch3dSpark: '✦ Spark',
      orchestratorIcon: 'Icon', orchIconPrism: 'Prism', orchIconGravity: 'Gravity', orchIconSemicircle: 'Fan', orchIconNone: 'None',
      showEffortBar: 'Effort slider and Orchestrator capsule', effortLevel: 'Effort level', effortBarCredit: 'Base slider engine and classic Codex/Claude styles adapted from ', effortBarCreditSuffix: ' (MIT); additional themes and animations are original.',
      effortBarOptions: {
        title: 'Effort bar',
        tabs: ['Slider', 'Orchestrator'],
        motion: ['Animation speed', 'Fast', 'Slow'],
        ticks: ['Reached tier marks', 'Bright', 'Dim', 'Hidden'],
        theme: ['Style', 'Follow model', 'Gemini', 'Claude', 'Codex'],
        geminiTheme: ['Gemini theme', 'Physical', 'Ribbon', 'Nebula'],
        claudeTheme: ['Claude theme', 'Matrix', 'Verse weave', 'Starburst'],
        codexTheme: ['Codex theme', 'Nebula', 'Border beam', 'Liquid orb'],
        orchestratorMode: ['Effect mode', 'Follow theme', 'Command dock', 'Custom'],
        orchestrator3dStyle: ['Custom style', 'Chamber', 'Helix', 'Orbital', 'Matrix 3D', 'Louver', '✦ Spark', 'Nebula', 'Border beam', 'Liquid orb'],
        orchestratorIcon: ['Orchestrator icon', 'Prism', 'Gravity', 'Semicircle', 'None'],
      },
      languageScopeNote: "These only change agy-capsule's own panels. They don't translate Antigravity itself.",
      speedPairTip: 'Capsule speed: last completed request in the current turn (— until ready). Effects: breathing dot while running; holds speed color 15s after stopping (≥25 green, 10–25 yellow, <10 red).',
      requestSectionTip: 'Shows Last request (TTFT–total duration and generation speed of the latest recorded call) in panels. Independent of capsule speed.',
      turnSectionTip: 'Aggregates requests, elapsed wall time, write, and thinking tokens from your latest user message to completion.',
      usageSectionTip: 'Reads local conversation databases in the current product folder only when enabled and Statistics is open. Totals include cache reads (no direct conversion to quota), exclude deleted chats, stay in memory only, and are not a bill.',
      inputPetSection: 'Pet [Experimental, AI-chan coming soon]', inputPet: 'Top-right of input box', inputPetTip: 'A small pixel cat stands on the top-right corner of the input box and follows the conversation: idle, working, done, error, and asleep after 10 minutes. Click it for a little hop.', inputPetKind: 'Look', inputPetKindSprite: 'Pixel cat', inputPetKindCustom: 'My pictures', inputPetSize: 'Size', inputPetCustomHint: 'One picture per state; Idle is used when a state has none. GIF, APNG and animated WebP play as they are.',
      sshSection: 'SSH Remote', sshBridgeEnabled: 'Auto SSH CDP bridge', sshBridgeTip: 'Automatically reverse-forward your local Antigravity debugging port over SSH so remote Linux hosts can render footer capsules. Runs on the local desktop host; leave targets blank to auto-detect active Antigravity SSH connections.', sshBridgeTargets: 'SSH hosts (optional)', sshBridgeTargetsHint: 'Leave blank to auto-detect, or enter ~/.ssh/config aliases (comma-separated)', sshBridgeRestart: 'Restart bridge', sshBridgeRestarting: 'Restarting...', sshBridgeStatusRemote: 'Remote host session (managed by local Antigravity)', sshBridgeStatusDisabled: 'Disabled', sshBridgeStatusWaitingCdp: 'Waiting for local --remote-debugging-port', sshBridgeStatusIdle: 'No active Antigravity SSH session detected', sshBridgeStatusRunning: 'Bridging', sshBridgeStatusReconnecting: 'Reconnecting',
      petState_idle: 'Idle', petState_running: 'Working', petState_done: 'Done', petState_failed: 'Error', petState_sleeping: 'Asleep',
      pet_idle: 'Here with you', pet_running: 'Working on it…', pet_done: 'All done!', pet_failed: 'Something went wrong…', pet_sleeping: 'Asleep zzz',
      launchSection: 'Launch panel', launchPanel: 'Show launch panel on new conversations', launchPanelTip: 'A card above the input box on the New Conversation page: greeting, quota, usage and activity. Usage and activity read the same local conversation files as Usage history, only while the panel is on.',
      launchWallpaper: 'Wallpaper gallery', launchWallpaperPick: 'Add image / HTML…', launchWallpaperCrop: 'Adjust crop', launchWallpaperNone: 'None', launchWallpaperRemove: 'Remove', launchWallpaperLimit: 'Gallery is full (max 30)', launchWallpaperUnreadable: 'Can\'t read this file', launchWallpaperFailed: 'Could not save',
      launchLayout: 'Info position', launchLayoutTopLeft: 'Top-left', launchLayoutBottomLeft: 'Bottom-left', launchLayoutTopRight: 'Top-right', launchLayoutBottomRight: 'Bottom-right',
      launchArrangement: 'Arrangement', launchArrVertical: 'Vertical', launchArrCompact: 'Horizontal compact', launchArrFill: 'Horizontal fill',
      launchStyle: 'Style', launchStyleGlass: 'Floating glass', launchStyleDock: 'Frosted dock', launchStyleSplit: 'Clean split',
      launchHeaderStyle: 'Greeting style', launchHeaderPoster: 'Top-left poster', launchHeaderPosterBottom: 'Bottom-left poster', launchHeaderPosterTopRight: 'Top-right poster', launchHeaderPosterBottomRight: 'Bottom-right poster', launchHeaderPill: 'Bottom-left pill', launchHeaderPillBottomRight: 'Bottom-right pill', launchHeaderPillTopLeft: 'Top-left pill', launchHeaderPillTopRight: 'Top-right pill', launchHeaderInfoTop: 'Info header',
      launchImageEdge: 'Image edge', launchEdgeCrisp: 'Crisp hairline', launchEdgeFrame: 'Inset frame',
      launchPanelWidth: 'Card width', launchWidthNarrow: 'Narrow', launchWidthWide: 'Wide', launchPanelHeight: 'Card height', launchHeightAuto: 'Short', launchHeightTall: 'Tall', launchInfoWidth: 'Info width', launchInfoTransparency: 'Info transparency', launchImageSmall: 'Small', launchImageLarge: 'Large', launchFocusY: 'Image focus', launchFocusTop: 'Top', launchFocusBottom: 'Bottom',
      launchCropTitle: 'Adjust wallpaper framing', launchCropHint: 'Drag to pan, scroll or slide to zoom', launchCropZoom: 'Zoom', launchCropReset: 'Reset', launchCropCancel: 'Cancel', launchCropSave: 'Apply',
      launchGreeting: 'Greeting', launchGreetingHint: 'Greeting: leave empty for "Good afternoon". Separate several with | to rotate daily. Use {period}, {weekday} or {date}.',
      launchShowQuota: 'Quota', launchShowUsage: 'Usage', launchShowHeatmap: 'Activity', launchShowModels: 'Model share',
      launchModelsStyle: 'Model share bar', launchModelsVertical: 'Vertical links', launchModelsHorizontal: 'Compact bar',
      bgWallpaperSection: 'Background wallpaper', bgWallpaperEnabled: 'Custom window wallpaper',
      bgWallpaper: 'Wallpaper gallery', bgWallpaperPick: 'Add image / GIF…', bgWallpaperCrop: 'Adjust crop',
      bgWallpaperPreset: 'Scope preset', bgWallpaperPresetInner: 'Inner frame', bgWallpaperPresetOuter: 'Outer frame', bgWallpaperPresetAll: 'Full window',
      bgInnerOpacity: 'Inner transparency', bgOuterOpacity: 'Outer transparency', bgBlur: 'Backdrop blur',
      bgWallpaperHint: 'Supports static images & animated GIF / WebP / APNG (max 8 MB). Adjust inner & outer frame transparency independently (0–100%).',
      lpFiveHours: '5h', lpWeekly: 'Week', lpResetsIn: 'resets in {t}', lpToday: 'Today', lpWeek: 'This week', lpCache: 'Cache', lpWeeks: 'Last {n} weeks', lpActive: '{d} active days',
      lpPaceAhead: '{n}% more left than an even pace', lpModels: 'Models', lpPeriodWeek: 'Wk', lpPeriodMonth: 'Mo', lpPeriodAll: 'All', lpOtherModels: 'Other', lpNoUsage: 'No usage yet', lpPaceBehind: '{n}% less left than an even pace',
      fontFamily: 'Font', themeColor: 'Theme color', fontSourceHan: 'Noto Sans SC / Source Han', fontGoogleSans: 'Google Sans', fontSystem: 'System', fontCustom: 'Custom', fontPresets: 'Presets', customFont: 'Custom font', customLatinFont: 'Latin / Numbers', customCjkFont: 'Chinese (CJK)', customLatinFontPlaceholder: 'Optional, e.g. Inter, Google Sans', customCjkFontPlaceholder: 'Default: Noto Sans SC / Source Han',
      otherFeaturesSection: 'Other features', customBubbleColor: 'Bubble color follows theme', customBubbleColorHint: 'Applies the global theme color to user bubbles and reply accents; hover a message dot to override individually.', bubbleColorNone: 'Theme', bubblePreviewUser: 'How do I fix this build error?', bubblePreviewAgent: 'Checking the stack trace and related files…',
      panelLayout: 'Panel height', naturalLayout: 'Natural', matchedLayout: 'Matched',
      panelAnimation: 'Panel fade-in', animNone: 'None', animSlow: 'Slow', animFast: 'Fast', panelShadow: 'Panel shadow', shadowNone: 'None', shadowSubtle: 'Light', shadowRich: 'Deep', panelTransparency: 'Panel transparency', panelBgColor: 'Panel background', panelBgLight: 'Day', panelBgDark: 'Night', panelBgReset: 'Reset to default', hoverModelMenu: 'Open model menu on hover',
      density: 'Panel spacing', compact: 'Compact', standard: 'Standard', spacious: 'Spacious',
      quotaIndicator: 'Quota indicator', cacheIndicator: 'Cache indicator', cacheIndicatorIcon: 'Icon', ring: 'Ring', bar: 'Bar',
      labelCase: 'Label casing', lowercase: 'Lowercase', titlecase: 'Title case',
      contextLayout: 'Context breakdown', turnLayout: 'Turn metrics style', layoutColumns: 'Columns', layoutRows: 'Rows', contextMarker: 'Context marker', turnMarker: 'Turn marker', showContextBreakdown: 'Context breakdown', markerSquare: 'Square', markerDot: 'Dot',
      columnLabel: 'Names in columns', columnValue: 'Values in columns', columnPercent: 'Percentages in columns', fieldName: 'Name', fieldValue: 'Value', fieldPercent: '%', fieldDragTip: 'Drag to reorder; the switch hides or shows this line.',
      resetFormat: 'Reset countdown', compactTime: 'Compact', localizedTime: 'Localized', localizedTimeSample: '4 hr 55 min',
      resetDay: '{n} d', resetHour: '{n} hr', resetMinute: '{n} min', resetMinuteOnly: '{n} min', resetJoin: ' ',
    },
    'zh-CN': {
      cache: '缓存', turn0: '首轮', read: '读取', think: '思考', write: '写入',
      used: '已用', fiveHours: '5小时', weekly: '每周', soon: '即将重置', active: '当前',
      settings: '显示设置', language: "显示语言",
      cdpTitle: '底栏胶囊未启用',
      cdpBody: '插件连不上 Antigravity 的调试端口，无法在输入框下方显示胶囊。新版 Antigravity 默认不开这个端口。侧栏统计不受影响。',
      cdpHow: '设置方法', cdpScript: '一键设置（Windows）：在下载 agy-capsule 的文件夹里运行', cdpManual: '或手动：在 Antigravity 快捷方式的「目标」末尾加上', cdpRestart: '然后完全退出 Antigravity，再重新打开。',
      cdpRestartTitle: '底栏胶囊本次未加载（无需更新插件）',
      cdpRestartBodyShortcutOk: '检测到快捷方式参数仍在，无需更新或重装 agy-capsule。Antigravity 自动更新后自行重启不会经过快捷方式，只需完全退出 Antigravity，再从桌面或开始菜单快捷方式重新打开即可恢复。',
      cdpRestartBodyShortcutMissing: 'Antigravity 更新可能重建了快捷方式并清除了调试参数（无需更新 agy-capsule）。点击下方按钮补回参数后，完全退出 Antigravity 并从快捷方式重新打开即可恢复。',
      cdpRestartBodyGeneric: '之前已启用过底栏胶囊，无需更新或重装 agy-capsule。Antigravity 自动更新后自行重启不会经过快捷方式，只需完全退出 Antigravity，再从快捷方式或启动图标重新打开即可恢复。',
      cdpRestartHow: '排查与手动配置',
      cdpFixShortcutBtn: '一键补回快捷方式参数', cdpFixShortcutBusy: '正在补回…',
      cdpFixShortcutDone: '已补回快捷方式参数。请完全退出 Antigravity，再从快捷方式重新打开即可恢复。',
      cdpFixShortcutPartial: '找到的快捷方式已带上调试参数，但部分目录未能检查。如果问题仍然存在，请手动运行下方脚本重试。',
      cdpFixShortcutAdmin: '部分全局快捷方式需要管理员权限，请以管理员身份运行下方脚本补回。',
      cdpFixShortcutNotFound: '未找到可修复的快捷方式。请参考下方的手动配置说明。',
      cdpFixShortcutError: '快捷方式修复脚本执行失败，请手动运行下方脚本重试。',
      cdpNotifyTitle: 'agy-capsule：无需更新插件',
      cdpNotifyBodyOk: '本次启动未经过快捷方式（常见于客户端更新后自动重启）。完全退出 Antigravity 并从快捷方式重新打开即可恢复底栏胶囊。',
      cdpNotifyBodyMissing: '客户端更新清除了快捷方式调试参数（无需更新插件）。可在侧栏 agy-capsule 一键补回，再完全退出从快捷方式重开。',
      notifyCdpRestart: '更新重启失效提醒',
      showSideChatCapsules: '侧边聊天胶囊',
      showGitBranch: '底栏 Git 分支',
      gitBranchTip: '显示每个对话所在的分支。点击固定面板后，可复制分支名或目录路径。非 Git 目录自动隐藏。',
      gitBranch: '分支', gitCommit: '游离 HEAD', gitPath: '目录', gitLocal: '本地', gitWorktree: 'Worktree',
      gitCopy: '点击复制', gitCopied: '已复制', gitCopyFailed: '复制失败',
      showTimeline: '右侧对话时间轴',
      showDesktopPet: 'Windows 桌面',
      desktopPetTip: '在桌面显示可拖动的桌宠，用于查看会话状态或发起新对话。',
      notifyUpdates: '更新提醒', notifyUpdatesHelp: '自动查询 GitHub 并在侧栏提示新版本；关闭后不再后台检查。',
      versionCapsule: '更新胶囊', versionCapsuleHelp: '在输入框底部显示更新提醒。关闭「更新提醒」时一起隐藏，重新开启后恢复原来的选择；不影响其他胶囊。',
      versionCheck: '检查更新', versionChecking: '检查中…', versionUpToDate: '已是最新版本',
      versionAvailable: '发现新版本', versionChanges: '更新内容', versionRelease: '版本说明', versionDismiss: '暂不更新', versionClose: '关闭提示',
      versionUpdate: '更新', versionUpdating: '更新中…', versionUpdated: '更新完成，正在重新加载…',
      versionUpdateFailed: '更新失败', versionDownloadFailed: '下载失败', versionUpdateManual: '手动更新', versionRetry: '重试',
      versionUpdateBusy: '已有更新正在进行。', versionUpdateTimeout: '下载超时。',
      versionUpdateChanged: '最新版本已变化，请重新检查。', versionUpdateRelease: '无法确认最新版本。',
      versionUpdateDownload: '无法下载 GitHub 归档。', versionUpdateRedirect: 'GitHub 返回了意外的下载地址。',
      versionUpdateSize: '归档超过大小限制。', versionUpdateArchive: '归档不完整或未通过校验。',
      versionUpdateNotInstalled: '当前运行的不是已安装插件。', versionUpdateInstall: '无法完成本地更新。',
      versionUpdatePermission: '访问更新文件被拒绝，请检查插件目录及其上一级目录的权限。',
      versionUpdateLocked: '更新文件被占用，请完全退出 Antigravity 后手动更新。',
      versionUpdatePathConflict: '已有文件或文件夹与更新路径冲突。',
      versionUpdateRestored: '已恢复到原版本。',
      versionUpdateRecovery: '未能恢复全部文件，请手动重新安装插件。',
      versionCopyDiagnostics: '复制诊断信息', versionDiagnosticsCopied: '已复制诊断信息。',
      versionCopyPrompt: '复制 AI 提示词', versionPromptCopied: '已复制更新提示词，可粘贴给 AI。',
      versionUpdatePrompt: '请帮我把 agy-capsule 更新到下方的目标版本。从官方 GitHub 发布页下载并解压源码 ZIP：{release}。如果不用退出 Antigravity，就用 {script} 更新，保留现有设置并核对版本。不要替我退出或重启 Antigravity。回答最后请用「接下来需要你手动做什么」列出我还要自己点或运行的操作；没有的话就写「无需手动操作」。',
      versionPromptLocked: '这次失败是因为更新文件被占用。请先下载并解压新版，不要运行更新脚本。在我退出之前，把剩下的步骤一次说完：1. 完全退出 Antigravity；2. 在解压目录运行 {script}（写出完整路径，以及要双击哪个文件或运行哪条命令）；3. 重新打开 Antigravity，确认安装版本。不要让我退出后等你继续。',
      versionDiagnosticsManual: '无法访问剪贴板，请手动复制已选中的文本。',
      versionCheckFailed: '检测失败', versionNetwork: '无法连接 GitHub。', versionTimeout: 'GitHub 响应超时。',
      versionSidecar: '无法连接侧栏的版本检测服务。',
      versionRateLimit: 'GitHub 限制了请求频率，请稍后再试。', versionNoRelease: 'GitHub 未返回已发布的版本。',
      versionRateLimitUntil: 'GitHub 暂时限制请求，{time} 后可重试。',
      versionInvalidRelease: 'GitHub 返回的版本号无效。', versionLocalMissing: '无法读取已安装的版本号。', versionHttp: 'GitHub 返回 HTTP {status}。',
      cdpRestartPreview: '客户端更新重启未走快捷方式时，弹一次系统提醒',
      sideChatCapsulesTip: '在侧边聊天输入框的模型按钮旁也显示胶囊',
      showTimelineTip: '在对话右侧边缘显露极简刻度线：悬停查看首行摘要与时间，点击快捷跳转',
      sidebarStats: '统计', sidebarSettings: '设置', sidebarFx: '模型', sidebarNavigation: 'Sidebar 页面',
      settingsLanguage: '设置语言', modelEffortPicker: '优化模型胶囊', nativeModelCapsule: '退回原生模型胶囊', nativeModelCapsuleTip: '退回后本页所有功能均暂时失效', hideModelTags: '隐藏模型标签', hideDefaultEffort: '隐藏默认强度', customizeModelList: '定制模型列表', modelPickerEmpty: '请启用底栏胶囊并打开已有对话，以列出该对话可用的模型。', modelPickerUnconfirmed: '尚未确认切换，请查看原生菜单。', highlightActiveModel: '突出当前模型', childRequestModel: '最近一次请求使用的模型',
      hideUnavailableQuota: '隐藏不存在的配额',
      showGeminiResets: '显示 Gemini 重置动态',
      showGeminiResetsSource: '显示来源链接',
      showGeminiResetsTip: '窗口活跃时自动查询 gemini-resets.com。点击固定额度面板后可打开原帖。',
      exportQuotaJson: '导出配额 JSON 供外部工具使用',
      exportQuotaJsonTip: '开启时复用已有缓存，随后随正常额度刷新导出到 ~/.gemini/config/agy-capsule/quota-export.json。Antigravity 未激活时数据可能过期；关闭本功能时请同时关闭外部 HUD 的数据源。',
      showCacheHitInFooter: '缓存命中率', cacheHitDecimal: '保留一位小数', cacheMissSuffix: ' ({n} 未命中)', compactionPrefix: '{n} 压·', avgSpeedLabel: '全对话平均', showAvgTps: '全对话均值', showCompactionCount: '显示压缩轮数', showConversationUsage: '全对话累计', avgSpeedTip: '本对话所有已测请求的加权平均生成速度（± 标准差）。', convUsageLabel: '全对话累计', convUsageRequests: '{n} 次', usageUncached: '非缓存输入', usageCacheRead: '缓存输入', usageOutput: '输出',
      cacheHitRate: '缓存命中率',
      showCacheWarnings: '缓存过期提醒',
      cacheWarnMin: '变黄时间（分钟）', cacheColdMin: '变红时间（分钟）',
      showContextWarnings: '上下文过载提醒', contextWarnPct: '提醒阈值（%）', contextCriticalPct: '过载阈值（%）', showRequestErrors: '请求失败提醒',
      showQueueWarnings: '首字等待提醒', queueWarnSec: '等待提醒阈值（秒）',
      queueShort: '等待', queueHeading: '首字等待',
      queueDetail: '本轮有 {count} 段等待达到 {sec} 秒。耗时来自请求 TTFT 或本地步骤估算，具体原因未知。',
      queueLiveNow: '当前已等待约 {sec} 秒。',
      queueDiagnostic: '本轮达阈等待：{list}（阈值 {sec}s）',
      highContextTip: '上下文占用较高，建议压缩或开启新对话。',
      overflowContextTip: '最近一次请求已超出上下文上限。',
      requestFailure: '请求失败', retryAfter: '服务端报告的重试等待：',
      error_quota_exhausted: '额度耗尽', error_rate_limited: '429 限流', error_request_timeout: '请求超时', error_network_error: '断连', error_auth_error: '验证异常', error_service_unavailable: '服务繁忙', error_unknown: '未知原因',
      detail_quota_exhausted: '请求报告额度耗尽。可切换其他可用模型，或等待额度重置。',
      detail_rate_limited: '本次模型请求受到频率限制，请稍后重试。',
      detail_request_timeout: '这次模型请求超时，本轮仍可能继续。',
      detail_network_error: '这次模型请求连接失败，请检查连接后重试。',
      detail_auth_error: '本次请求未通过验证或权限检查，请检查登录状态和账号权限。',
      detail_service_unavailable: '模型服务暂不可用，可稍后重试或切换其他模型。',
      detail_unknown: '本次模型请求失败，但报告的信息不足以识别已知原因。',
      showSpeed: '生成速度', showRequestMetrics: '最近请求', showUsageCapsule: '显示该胶囊', showUsageCapsuleTip: '决定输入框中是否显示用量胶囊，不影响侧栏的常驻显示。', usageCapsule: '今日用量', showUsageActivity: '按日期统计', showModelUsage: '按模型统计', usageTooltipDelay: '悬浮提示延迟', usageTooltipDelayTip: '开启后鼠标悬停在用量图表上需等待 1 秒才弹出提示卡片；默认关闭（立即显示）。',
      speedAnimation: '动效',
      saveFailed: '保存失败，请重试。',
      panelAuthFailed: '此面板未获授权，无法显示统计。请关闭侧栏，再从 Antigravity 中重新打开 agy-capsule。（S1）',
      healthCode: '代码', healthSidebarTitle: '侧栏统计不可用', healthStatsTitle: '侧栏统计需要留意', healthFooterTitle: '底栏胶囊已暂停',
      healthS2: '插件后台没有响应，下面的数据可能已过时。请关闭侧栏后重新打开；仍不行请完全退出并重启 Antigravity。',
      healthS3: '找不到对话数据目录，侧栏暂时无法统计。Antigravity 可能更改了存储位置。请先把 agy-capsule 更新到最新版；已是最新版仍出现，请让 AI 助手到 GitHub 的 Lumidarin/agy-capsule 提交 issue，并附上代码 S3。',
      healthS4: '读取对话数据失败，侧栏统计可能不准。通常完全退出并重启 Antigravity 即可恢复。',
      healthS5: 'agy-capsule 侧栏没能启动：Antigravity 没有提供授权信息。请把 Antigravity 和 agy-capsule 都更新到最新版；仍不行请让 AI 助手到 GitHub 的 Lumidarin/agy-capsule 提交 issue，并附上代码 S5。',
      healthF2: '没能确认这是 Antigravity 自己的窗口，因此没有加载底栏胶囊。Antigravity 可能更改了内部格式。请先把 agy-capsule 更新到最新版；已是最新版仍出现，请让 AI 助手到 GitHub 的 Lumidarin/agy-capsule 提交 issue，并附上代码 F2。侧栏统计不受影响。',
      healthF3: '如果你正在对话页面却看不到底栏胶囊，可能是 Antigravity 界面改版了。请先把 agy-capsule 更新到最新版；已是最新版仍出现，请让 AI 助手到 GitHub 的 Lumidarin/agy-capsule 提交 issue，并附上代码 F3。侧栏统计不受影响。',
      healthF4: '底栏胶囊加载失败。请完全退出并重启 Antigravity；仍不行请让 AI 助手到 GitHub 的 Lumidarin/agy-capsule 提交 issue，并附上代码 F4。侧栏统计不受影响。',
      newChat: '新对话', cached: '缓存',
      cachedInput: '缓存输入', lastActivity: '最近记录距今', cacheWarning: '接近 {m} 分钟提醒阈值', cacheCold: '已达 {m} 分钟阈值，缓存可能已冷却',
      context: '上下文明细', quota: '模型配额',
      contextUsed: '已用', contextLimit: '上限', contextRemaining: '剩余', uncachedInput: '非缓存输入', ofLimit: '占上限 {pct}', resetAt: '重置时间', resetUnknown: '未提供重置时间',
      contextScope: '最近一次请求的输入上下文（不含刚生成的输出）。',
      contextCompactionEstimate: 'Antigravity 提供的压缩后估算；下一次请求返回实测值后会替换。',
      turn0Tip: '当前周期起始输入基线，包含系统提示词与初始历史。',
      readTip: '对话中新增的输入内容，包括用户消息、读取的文件与工具返回结果。',
      writeTip: '留在当前上下文中的累计回复与工具调用（不含最近一次生成）。',
      thinkTip: '留在当前上下文中的累计思考输出（不含最近一次生成）。',
      output: "总输出", reply: '回复/调用', thinking: '思考',
      totalTime: "请求耗时", streamTime: '流式耗时',
      speedTip: "生成速度 = 总输出 ÷ 单次请求总耗时（首字等待 + 流式输出）。",
      outputTip: "最近一次请求输出",
      ttftTip: "首字等待耗时 – 单次请求总耗时（已包含首字等待）。",
      totalTimeTip: "请求总耗时（首字等待 + 流式输出，不含工具执行）。",
      appearanceSection: '全局外观', featuresSection: '功能', sessionCapsuleSection: '会话', quotaCapsuleSection: '额度', alertCapsuleSection: '提醒', chatWindowSection: '聊天窗口', usageSection: '用量',
      surfaceCapsule: '胶囊', surfaceSidebar: '侧栏', surfaceCapsuleTip: '在输入框底部显示胶囊', surfaceSidebarTip: '在侧边栏中显示',
      sidebarEmptyTitle: '当前未开启任何侧边栏模块', sidebarEmptyAction: '前往设置',
      fxSliderSection: '思考强度滑条', fxOrchestratorSection: 'Orchestrator 胶囊', fxPreviewSection: '实时预览',
      effortMotion: '动画速度', motionFast: '快速', motionFull: '慢速',
      effortTicks: '刻度点', ticksHighlight: '亮白显示', ticksDim: '全部同色', ticksHidden: '隐藏',
      showModelDots: '模型圆点',
      effortTheme: '样式', themeAuto: '跟随模型', themeGemini: 'Gemini', themeClaude: 'Claude', themeCodex: 'Codex',
      geminiTheme: 'Gemini', geminiPhysical: '物理本征', geminiRibbon: '丝滑光带', geminiNebula: '星云粒子',
      claudeTheme: 'Claude', claudeMatrix: '像素矩阵', claudeBars: '诗行织纹', claudeSpark: '星芒散落',
      codexTheme: 'Codex', codexNebula: '星云充能', codexBeam: '流光边界', codexOrb: '液态流珠',
      orchestratorMode: '模式', orchModeFollow: '跟随主题', orchModeDock: '指挥舱', orchModeCustom3d: '指定样式',
      orchestrator3dStyle: '指定样式', orch3dChamber: '磁约束腔', orch3dHelix: '螺旋星流', orch3dOrbital: '双核星轨', orch3dMatrix: '曲面点阵', orch3dLouver: '动态光栅', orch3dSpark: '✦ 星花轨',
      orchestratorIcon: '图标', orchIconPrism: '棱镜', orchIconGravity: '引力', orchIconSemicircle: '扇形', orchIconNone: '无',
      showEffortBar: '思考强度滑条和Orchestrator胶囊', effortLevel: '思考强度', effortBarCredit: '滑条基础引擎与 Codex / Claude 经典样式改编自 ', effortBarCreditSuffix: '（MIT），其余主题与动效为原创扩展。',
      effortBarOptions: {
        title: '思考强度滑条',
        tabs: ['滑条', 'Orchestrator'],
        motion: ['动画速度', '快速', '慢速'],
        ticks: ['已到达档位的刻度点', '亮白显示', '全部同色', '隐藏'],
        theme: ['样式', '跟随模型', 'Gemini', 'Claude', 'Codex'],
        geminiTheme: ['Gemini 主题', '物理本征', '丝滑光带', '星云粒子'],
        claudeTheme: ['Claude 主题', '像素矩阵', '诗行织纹', '星芒散落'],
        codexTheme: ['Codex 主题', '星云充能', '流光边界', '液态流珠'],
        orchestratorMode: ['动效模式', '跟随主题', '指挥舱', '指定样式'],
        orchestrator3dStyle: ['指定样式', '磁约束腔', '螺旋星流', '双核星轨', '曲面点阵', '动态光栅', '✦ 星花轨', '星云充能', '流光边界', '液态流珠'],
        orchestratorIcon: ['Orchestrator 图标', '棱镜分流', '引力核心', '扇形声部', '无图标'],
      },
      languageScopeNote: '只影响 agy-capsule 自己的界面，不会翻译 Antigravity 本身。',
      speedPairTip: '底栏速度：本轮最近一次已完成请求的速度（未完成显示 —）。动效：运行中圆点呼吸，结束后保色 15 秒再变灰（≥25 绿、10–25 黄、<10 红）。',
      requestSectionTip: '在面板展示最近一次请求的 TTFT–总耗时与生成速度，与底栏胶囊独立。',
      turnSectionTip: '从最近一条用户消息到结束，按整轮累计请求数、耗时、写入与思考。',
      usageSectionTip: '仅在开启且打开统计页时读取当前产品目录的本机对话文件，结果不落盘、不上传。合计包含缓存读取（与额度消耗无直接换算），不含已删除对话，不等于账单。',
      inputPetSection: '桌宠【实验性，后续补入AI娘】', inputPet: '输入框右上角', inputPetTip: '一只像素小猫站在输入框右上角，跟着对话变化：空闲、工作中、完成、出错，闲置 10 分钟后睡着。点它会跳一下。', inputPetKind: '形象', inputPetKindSprite: '像素猫', inputPetKindCustom: '我的图片', inputPetSize: '大小', inputPetCustomHint: '每个状态一张图，没设的状态用「空闲」的图。GIF、APNG、WebP 动图会直接播放。',
      sshSection: 'SSH 远程', sshBridgeEnabled: '自动 SSH 调试端口转发', sshBridgeTip: '在本地电脑后台自动通过 SSH 反向转发本地调试端口，让远程 Linux 上的插件直接显示底栏胶囊。目标主机留空时自动探测 Antigravity 的 SSH 连接。', sshBridgeTargets: 'SSH 目标主机（可选）', sshBridgeTargetsHint: '留空自动探测，或填 ~/.ssh/config 别名（逗号分隔）', sshBridgeRestart: '重启转发', sshBridgeRestarting: '正在重启...', sshBridgeStatusRemote: '当前为远程主机（由本地 Antigravity 托管转发）', sshBridgeStatusDisabled: '已关闭', sshBridgeStatusWaitingCdp: '等待本地 --remote-debugging-port', sshBridgeStatusIdle: '未检测到活跃的 Antigravity SSH 连接', sshBridgeStatusRunning: '转发中', sshBridgeStatusReconnecting: '重连中',
      petState_idle: '空闲', petState_running: '工作中', petState_done: '完成', petState_failed: '出错', petState_sleeping: '睡着',
      pet_idle: '在这儿陪你', pet_running: '正在努力…', pet_done: '完成啦！', pet_failed: '出错了…', pet_sleeping: '睡着了 zzz',
      launchSection: '启动面板', launchPanel: '新对话页显示启动面板', launchPanelTip: '在新对话页输入框上方显示一张卡片：问候、额度、用量和活跃度。用量与活跃度读取的本机对话文件与「用量统计」相同，只在面板开启时读取。',
      launchWallpaper: '壁纸图库', launchWallpaperPick: '添加图片 / HTML…', launchWallpaperCrop: '调整构图', launchWallpaperNone: '无', launchWallpaperRemove: '移除', launchWallpaperLimit: '图库已满（最多 30 项）', launchWallpaperUnreadable: '无法读取这个文件', launchWallpaperFailed: '保存失败',
      launchLayout: '信息位置', launchLayoutTopLeft: '左上', launchLayoutBottomLeft: '左下', launchLayoutTopRight: '右上', launchLayoutBottomRight: '右下',
      launchArrangement: '排列方式', launchArrVertical: '竖排', launchArrCompact: '横排紧凑', launchArrFill: '横排填充',
      launchStyle: '图文风格', launchStyleGlass: '悬浮毛玻璃', launchStyleDock: '半透融合', launchStyleSplit: '图文分割',
      launchHeaderStyle: '问候样式', launchHeaderPoster: '左上无框海报', launchHeaderPosterBottom: '左下无框海报', launchHeaderPosterTopRight: '右上无框海报', launchHeaderPosterBottomRight: '右下无框海报', launchHeaderPill: '左下短胶囊', launchHeaderPillBottomRight: '右下短胶囊', launchHeaderPillTopLeft: '左上短胶囊', launchHeaderPillTopRight: '右上短胶囊', launchHeaderInfoTop: '信息区顶栏',
      launchImageEdge: '边缘样式', launchEdgeCrisp: '锐利微线', launchEdgeFrame: '装裱画框',
      launchPanelWidth: '卡片宽度', launchWidthNarrow: '窄', launchWidthWide: '宽', launchPanelHeight: '卡片高度', launchHeightAuto: '低', launchHeightTall: '高', launchInfoWidth: '信息栏宽度', launchInfoTransparency: '信息框透明度', launchImageSmall: '小', launchImageLarge: '大', launchFocusY: '图片位置', launchFocusTop: '顶部', launchFocusBottom: '底部',
      launchCropTitle: '调整壁纸构图', launchCropHint: '拖拽平移，滚轮或滑块缩放', launchCropZoom: '缩放', launchCropReset: '重置', launchCropCancel: '取消', launchCropSave: '确定',
      launchGreeting: '问候语', launchGreetingHint: '问候语：留空则显示「下午好」等。用 | 分隔多条，每天轮换；可用 {时段} {星期} {日期}。',
      launchShowQuota: '额度', launchShowUsage: '用量', launchShowHeatmap: '活跃度', launchShowModels: '模型占比',
      launchModelsStyle: '占比样式', launchModelsVertical: '竖条连线', launchModelsHorizontal: '横条紧凑',
      bgWallpaperSection: '背景壁纸', bgWallpaperEnabled: '自定义窗口壁纸',
      bgWallpaper: '壁纸图库', bgWallpaperPick: '添加图片 / 动图…', bgWallpaperCrop: '调整构图',
      bgWallpaperPreset: '范围预设', bgWallpaperPresetInner: '仅内框', bgWallpaperPresetOuter: '仅外框', bgWallpaperPresetAll: '全局',
      bgInnerOpacity: '内框透明', bgOuterOpacity: '外框透明', bgBlur: '背景模糊',
      bgWallpaperHint: '支持静态图与 GIF / 动态 WebP / APNG（最大 8 MB）；可独立调节内框与外框透明度（0–100%）。',
      lpFiveHours: '5h', lpWeekly: '本周', lpResetsIn: '{t} 后重置', lpToday: '今日', lpWeek: '本周', lpCache: '缓存', lpWeeks: '近 {n} 周', lpActive: '活跃 {d} 天',
      lpPaceAhead: '比匀速参考多剩 {n}%', lpModels: '模型占比', lpPeriodWeek: '周', lpPeriodMonth: '月', lpPeriodAll: '全部', lpOtherModels: '其他', lpNoUsage: '暂无记录', lpPaceBehind: '比匀速参考少剩 {n}%',
      fontFamily: '字体', themeColor: '主题色', fontSourceHan: '思源黑体 / Noto', fontGoogleSans: 'Google Sans', fontSystem: '系统默认', fontCustom: '自定义', fontPresets: '预设', customFont: '自定义中英文字体', customLatinFont: '英文 / 数字', customCjkFont: '中文', customLatinFontPlaceholder: '留空跟随默认，如 Inter, Google Sans', customCjkFontPlaceholder: '留空默认 Noto Sans SC / 思源黑体',
      otherFeaturesSection: '其他功能', customBubbleColor: '气泡颜色跟随主题色', customBubbleColorHint: '开启后对话气泡与 AI 回复竖线自动使用全局主题色；悬停消息右下角圆点仍可单独调整某一条。', bubbleColorNone: '跟随主题', bubblePreviewUser: '帮我看看这个报错怎么修？', bubblePreviewAgent: '正在排查堆栈信息与相关代码…',
      panelLayout: '面板高度', naturalLayout: '自然高度', matchedLayout: '对齐高度',
      panelAnimation: '面板渐显动画', animNone: '无', animSlow: '慢', animFast: '快', panelShadow: '面板阴影', shadowNone: '无', shadowSubtle: '轻', shadowRich: '深', panelTransparency: '面板透明度', panelBgColor: '面板底色', panelBgLight: '日间', panelBgDark: '夜间', panelBgReset: '恢复默认', hoverModelMenu: '悬停展开模型菜单',
      density: '面板间距', compact: '紧凑', standard: '标准', spacious: '舒展',
      quotaIndicator: '额度图形', cacheIndicator: '缓存图形', cacheIndicatorIcon: '图标', ring: '圆环', bar: '进度条',
      labelCase: '面板大小写', lowercase: '全小写', titlecase: '首字母大写',
      contextLayout: '上下文明细', turnLayout: '本轮统计样式', layoutColumns: '竖线', layoutRows: '横条', contextMarker: '上下文标记', turnMarker: '本轮标记', showContextBreakdown: '上下文明细', markerSquare: '方块', markerDot: '圆点',
      columnLabel: '竖线显示名称', columnValue: '竖线显示数值', columnPercent: '竖线显示百分比', fieldName: '名称', fieldValue: '数值', fieldPercent: '百分比', fieldDragTip: '拖动调整顺序，开关控制这一行显示或隐藏。',
      resetFormat: '重置倒计时', compactTime: '简写', localizedTime: '本地化', localizedTimeSample: '4小时55分',
      resetDay: '{n}天', resetHour: '{n}小时', resetMinute: '{n}分', resetMinuteOnly: '{n}分钟', resetJoin: '',
    },
    'zh-TW': {
      cache: '快取', turn0: '首輪', read: '讀取', think: '思考', write: '寫入',
      used: '已用', fiveHours: '5小時', weekly: '每週', soon: '即將重設', active: '目前',
      settings: '顯示設定', language: "顯示語言",
      cdpTitle: '底欄膠囊未啟用',
      cdpBody: '外掛連不上 Antigravity 的偵錯連接埠，無法在輸入框下方顯示膠囊。新版 Antigravity 預設不開這個連接埠。側欄統計不受影響。',
      cdpHow: '設定方法', cdpScript: '一鍵設定（Windows）：在下載 agy-capsule 的資料夾裡執行', cdpManual: '或手動：在 Antigravity 捷徑的「目標」末尾加上', cdpRestart: '然後完全結束 Antigravity，再重新開啟。',
      cdpRestartTitle: '底欄膠囊本次未載入（無需更新外掛）',
      cdpRestartBodyShortcutOk: '偵測到捷徑參數仍在，無需更新或重裝 agy-capsule。Antigravity 自動更新後自行重啟不會經過捷徑，只需完全結束 Antigravity，再從桌面或開始功能表捷徑重新開啟即可恢復。',
      cdpRestartBodyShortcutMissing: 'Antigravity 更新可能重建了捷徑並清除了偵錯參數（無需更新 agy-capsule）。點擊下方按鈕補回參數後，完全結束 Antigravity 並從捷徑重新開啟即可恢復。',
      cdpRestartBodyGeneric: '先前已啟用過底欄膠囊，無需更新或重裝 agy-capsule。Antigravity 自動更新後自行重啟不會經過捷徑，只需完全結束 Antigravity，再從捷徑或啟動圖示重新開啟即可恢復。',
      cdpRestartHow: '排查與手動設定',
      cdpFixShortcutBtn: '一鍵補回捷徑參數', cdpFixShortcutBusy: '正在補回…',
      cdpFixShortcutDone: '已補回捷徑參數。請完全結束 Antigravity，再從捷徑重新開啟即可恢復。',
      cdpFixShortcutPartial: '找到的捷徑已帶上偵錯參數，但部分資料夾未能檢查。如果問題仍然存在，請手動執行下方腳本重試。',
      cdpFixShortcutAdmin: '部分全域捷徑需要系統管理員權限，請以管理員身分執行下方腳本補回。',
      cdpFixShortcutNotFound: '未找到可修復的捷徑。請參考下方的手動設定說明。',
      cdpFixShortcutError: '捷徑修復腳本執行失敗，請手動執行下方腳本重試。',
      cdpNotifyTitle: 'agy-capsule：無需更新外掛',
      cdpNotifyBodyOk: '本次啟動未經過捷徑（常見於用戶端更新後自動重啟）。完全結束 Antigravity 並從捷徑重新開啟即可恢復底欄膠囊。',
      cdpNotifyBodyMissing: '用戶端更新清除了捷徑偵錯參數（無需更新外掛）。可在側欄 agy-capsule 一鍵補回，再完全結束從捷徑重開。',
      notifyCdpRestart: '更新重啟失效提醒',
      showSideChatCapsules: '側邊聊天膠囊',
      showGitBranch: '底欄 Git 分支',
      gitBranchTip: '顯示每個對話所在的分支。點擊固定面板後，可複製分支名稱或目錄路徑。非 Git 目錄自動隱藏。',
      gitBranch: '分支', gitCommit: '游離 HEAD', gitPath: '目錄', gitLocal: '本機', gitWorktree: 'Worktree',
      gitCopy: '點擊複製', gitCopied: '已複製', gitCopyFailed: '複製失敗',
      showTimeline: '右側對話時間軸',
      showDesktopPet: 'Windows 桌面',
      desktopPetTip: '在桌面顯示可拖曳的桌寵，用於查看會話狀態或開啟新對話。',
      notifyUpdates: '更新提醒', notifyUpdatesHelp: '自動查詢 GitHub 並在側欄提示新版本；關閉後不再於背景檢查。',
      versionCapsule: '更新膠囊', versionCapsuleHelp: '在輸入框底部顯示更新提醒。關閉「更新提醒」時一起隱藏，重新開啟後恢復原來的選擇；不影響其他膠囊。',
      versionCheck: '檢查更新', versionChecking: '檢查中…', versionUpToDate: '已是最新版本',
      versionAvailable: '發現新版本', versionChanges: '更新內容', versionRelease: '版本說明', versionDismiss: '暫不更新', versionClose: '關閉提示',
      versionUpdate: '更新', versionUpdating: '更新中…', versionUpdated: '更新完成，正在重新載入…',
      versionUpdateFailed: '更新失敗', versionDownloadFailed: '下載失敗', versionUpdateManual: '手動更新', versionRetry: '重試',
      versionUpdateBusy: '已有更新正在進行。', versionUpdateTimeout: '下載逾時。',
      versionUpdateChanged: '最新版本已變更，請重新檢查。', versionUpdateRelease: '無法確認最新版本。',
      versionUpdateDownload: '無法下載 GitHub 封存檔。', versionUpdateRedirect: 'GitHub 傳回了非預期的下載網址。',
      versionUpdateSize: '封存檔超過大小限制。', versionUpdateArchive: '封存檔不完整或未通過驗證。',
      versionUpdateNotInstalled: '目前執行的不是已安裝外掛。', versionUpdateInstall: '無法完成本機更新。',
      versionUpdatePermission: '存取更新檔案遭拒，請檢查外掛資料夾及其上層資料夾的權限。',
      versionUpdateLocked: '更新檔案使用中，請完全結束 Antigravity 後手動更新。',
      versionUpdatePathConflict: '現有檔案或資料夾與更新路徑衝突。',
      versionUpdateRestored: '已還原至原本的版本。',
      versionUpdateRecovery: '未能還原所有檔案，請手動重新安裝外掛。',
      versionCopyDiagnostics: '複製診斷資訊', versionDiagnosticsCopied: '已複製診斷資訊。',
      versionCopyPrompt: '複製 AI 提示詞', versionPromptCopied: '已複製更新提示詞，可貼給 AI。',
      versionUpdatePrompt: '請幫我將 agy-capsule 更新到下方的目標版本。從官方 GitHub 發布頁下載並解壓縮原始碼 ZIP：{release}。如果不用結束 Antigravity，就用 {script} 更新，保留現有設定並確認版本。不要替我結束或重新啟動 Antigravity。回答最後請用「接下來需要你手動做什麼」列出我還要自己點選或執行的操作；沒有的話就寫「無需手動操作」。',
      versionPromptLocked: '這次失敗是因為更新檔案使用中。請先下載並解壓縮新版，不要執行更新指令碼。在我結束之前，把剩下的步驟一次說完：1. 完全結束 Antigravity；2. 在解壓縮目錄執行 {script}（寫出完整路徑，以及要按兩下哪個檔案或執行哪條指令）；3. 重新開啟 Antigravity，確認安裝版本。不要讓我結束後等你繼續。',
      versionDiagnosticsManual: '無法存取剪貼簿，請手動複製選取的文字。',
      versionCheckFailed: '檢查失敗', versionNetwork: '無法連線至 GitHub。', versionTimeout: 'GitHub 回應逾時。',
      versionSidecar: '無法連線至側欄的版本檢查服務。',
      versionRateLimit: 'GitHub 限制了請求頻率，請稍後再試。', versionNoRelease: 'GitHub 未傳回已發佈的版本。',
      versionRateLimitUntil: 'GitHub 暫時限制請求，{time} 後可重試。',
      versionInvalidRelease: 'GitHub 傳回的版本號無效。', versionLocalMissing: '無法讀取已安裝的版本號。', versionHttp: 'GitHub 傳回 HTTP {status}。',
      cdpRestartPreview: '用戶端更新重啟未走捷徑時，彈一次系統提醒',
      sideChatCapsulesTip: '在側邊聊天輸入框的模型按鈕旁也顯示膠囊',
      showTimelineTip: '在對話右側邊緣顯露極簡刻度線：懸停查看首行摘要與時間，點擊快捷跳轉',
      sidebarStats: '統計', sidebarSettings: '設定', sidebarFx: '模型', sidebarNavigation: 'Sidebar 頁面',
      settingsLanguage: '設定語言', modelEffortPicker: '最佳化模型膠囊', nativeModelCapsule: '退回原生模型膠囊', nativeModelCapsuleTip: '退回後本頁所有功能均暫時失效', hideModelTags: '隱藏模型標籤', hideDefaultEffort: '隱藏預設強度', customizeModelList: '自訂模型清單', modelPickerEmpty: '請啟用底欄膠囊並開啟已有對話，以列出該對話可用的模型。', modelPickerUnconfirmed: '尚未確認切換，請查看原生選單。', highlightActiveModel: '突出目前模型', childRequestModel: '最近一次請求使用的模型',
      hideUnavailableQuota: '隱藏不存在的配額',
      showGeminiResets: '顯示 Gemini 重設動態',
      showGeminiResetsSource: '顯示來源連結',
      showGeminiResetsTip: '視窗作用中時自動查詢 gemini-resets.com。點擊固定額度面板後可開啟原文。',
      exportQuotaJson: '匯出配額 JSON 供外部工具使用',
      exportQuotaJsonTip: '啟用時重用既有快取，之後隨正常額度更新匯出至 ~/.gemini/config/agy-capsule/quota-export.json。Antigravity 未啟用時資料可能過期；關閉本功能時請同時關閉外部 HUD 的資料源。',
      showCacheHitInFooter: '快取命中率', cacheHitDecimal: '保留一位小數', cacheMissSuffix: ' ({n} 未命中)', compactionPrefix: '{n} 壓·', avgSpeedLabel: '全對話平均', showAvgTps: '全對話均值', showCompactionCount: '顯示壓縮輪數', showConversationUsage: '全對話累計', avgSpeedTip: '本對話所有已測請求的加權平均生成速度（± 標準差）。', convUsageLabel: '全對話累計', convUsageRequests: '{n} 次', usageUncached: '非快取輸入', usageCacheRead: '快取輸入', usageOutput: '輸出',
      cacheHitRate: '快取命中率',
      showCacheWarnings: '快取過期提醒',
      cacheWarnMin: '變黃時間（分鐘）', cacheColdMin: '變紅時間（分鐘）',
      showContextWarnings: '上下文過載提醒', contextWarnPct: '提醒閾值（%）', contextCriticalPct: '過載閾值（%）', showRequestErrors: '請求失敗提醒',
      showQueueWarnings: '首字等待提醒', queueWarnSec: '等待提醒閾值（秒）',
      queueShort: '等待', queueHeading: '首字等待',
      queueDetail: '本輪有 {count} 段等待達到 {sec} 秒。耗時來自請求 TTFT 或本機步驟估算，具體原因未知。',
      queueLiveNow: '目前已等待約 {sec} 秒。',
      queueDiagnostic: '本輪達閾等待：{list}（閾值 {sec}s）',
      highContextTip: '上下文佔用較高，建議壓縮或開啟新對話。',
      overflowContextTip: '最近一次請求已超出上下文上限。',
      requestFailure: '請求失敗', retryAfter: '服務端回報的重試等待：',
      error_quota_exhausted: '額度耗盡', error_rate_limited: '429 限流', error_request_timeout: '請求逾時', error_network_error: '斷連', error_auth_error: '驗證異常', error_service_unavailable: '服務繁忙', error_unknown: '未知原因',
      detail_quota_exhausted: '請求回報額度耗盡。可切換其他可用模型，或等待額度重設。',
      detail_rate_limited: '本次模型請求受到頻率限制，請稍後重試。',
      detail_request_timeout: '這次模型請求逾時，本輪仍可能繼續。',
      detail_network_error: '這次模型請求連線失敗，請檢查連線後重試。',
      detail_auth_error: '本次請求未通過驗證或權限檢查，請檢查登入狀態和帳號權限。',
      detail_service_unavailable: '模型服務暫不可用，可稍後重試或切換其他模型。',
      detail_unknown: '本次模型請求失敗，但回報的資訊不足以識別已知原因。',
      showSpeed: '生成速度', showRequestMetrics: '最近請求', showUsageCapsule: '顯示該膠囊', showUsageCapsuleTip: '決定輸入框中是否顯示用量膠囊，不影響側欄的常駐顯示。', usageCapsule: '今日用量', showUsageActivity: '依日期統計', showModelUsage: '依模型統計', usageTooltipDelay: '懸浮提示延遲', usageTooltipDelayTip: '開啟後滑鼠懸停在用量圖表上需等待 1 秒才彈出提示卡片；預設關閉（立即顯示）。',
      speedAnimation: '動效',
      saveFailed: '儲存失敗，請重試。',
      panelAuthFailed: '此面板未獲授權，無法顯示統計。請關閉側欄，再從 Antigravity 中重新開啟 agy-capsule。（S1）',
      healthCode: '代碼', healthSidebarTitle: '側欄統計無法使用', healthStatsTitle: '請留意側欄統計', healthFooterTitle: '底欄膠囊已暫停',
      healthS2: '外掛程式沒有回應，下方的資料可能已過時。請關閉側欄後重新開啟；若仍無效，請完全結束並重新啟動 Antigravity。',
      healthS3: '找不到對話資料夾，側欄暫時無法統計。Antigravity 可能更改了儲存位置。請先將 agy-capsule 更新至最新版；若已是最新版仍出現，請讓 AI 助理到 GitHub 的 Lumidarin/agy-capsule 提交 issue，並附上代碼 S3。',
      healthS4: '讀取對話資料失敗，側欄統計可能不準確。通常完全結束並重新啟動 Antigravity 即可恢復。',
      healthS5: 'agy-capsule 側欄未能啟動：Antigravity 沒有提供授權資訊。請將 Antigravity 和 agy-capsule 都更新至最新版；若仍無效，請讓 AI 助理到 GitHub 的 Lumidarin/agy-capsule 提交 issue，並附上代碼 S5。',
      healthF2: '無法確認這是 Antigravity 自己的視窗，因此沒有載入底欄膠囊。Antigravity 可能變更了內部格式。請先將 agy-capsule 更新至最新版；若已是最新版仍出現，請讓 AI 助理到 GitHub 的 Lumidarin/agy-capsule 提交 issue，並附上代碼 F2。側欄統計不受影響。',
      healthF3: '如果你在對話頁面卻看不到底欄膠囊，可能是 Antigravity 的介面改版了。請先將 agy-capsule 更新至最新版；若已是最新版仍出現，請讓 AI 助理到 GitHub 的 Lumidarin/agy-capsule 提交 issue，並附上代碼 F3。側欄統計不受影響。',
      healthF4: '底欄膠囊載入失敗。請完全結束並重新啟動 Antigravity；若仍無效，請讓 AI 助理到 GitHub 的 Lumidarin/agy-capsule 提交 issue，並附上代碼 F4。側欄統計不受影響。',
      newChat: '新對話', cached: '快取',
      cachedInput: '快取輸入', lastActivity: '最近記錄距今', cacheWarning: '接近 {m} 分鐘提醒閾值', cacheCold: '已達 {m} 分鐘閾值，快取可能已冷卻',
      context: '上下文明細', quota: '模型配額',
      contextUsed: '已用', contextLimit: '上限', contextRemaining: '剩餘', uncachedInput: '非快取輸入', ofLimit: '佔上限 {pct}', resetAt: '重設時間', resetUnknown: '未提供重設時間',
      contextScope: '最近一次請求的輸入上下文（不含剛產生的輸出）。',
      contextCompactionEstimate: 'Antigravity 提供的壓縮後估算；下一次請求回傳實測值後會取代它。',
      turn0Tip: '目前週期起始輸入基線，包含系統提示詞與初始歷史。',
      readTip: '對話中新增的輸入內容，包括使用者訊息、讀取的檔案與工具回傳結果。',
      writeTip: '留在目前上下文中的累計回覆與工具呼叫（不含最近一次生成）。',
      thinkTip: '留在目前上下文中的累計思考輸出（不含最近一次生成）。',
      output: "總輸出", reply: '回覆/呼叫', thinking: '思考',
      totalTime: "請求耗時", streamTime: '串流耗時',
      speedTip: "生成速度 = 總輸出 ÷ 單次請求總耗時（首字等待 + 串流輸出）。",
      outputTip: "最近一次請求輸出",
      ttftTip: "首字等待耗時 – 單次請求總耗時（已包含首字等待）。",
      totalTimeTip: "請求總耗時（首字等待 + 串流輸出，不含工具執行）。",
      appearanceSection: '全域外觀', featuresSection: '功能', sessionCapsuleSection: '會話', quotaCapsuleSection: '額度', alertCapsuleSection: '提醒', chatWindowSection: '聊天視窗', usageSection: '用量',
      surfaceCapsule: '膠囊', surfaceSidebar: '側欄', surfaceCapsuleTip: '在輸入框底部顯示膠囊', surfaceSidebarTip: '在側邊欄中顯示',
      sidebarEmptyTitle: '目前未開啟任何側邊欄模組', sidebarEmptyAction: '前往設定',
      fxSliderSection: '思考強度滑條', fxOrchestratorSection: 'Orchestrator 膠囊', fxPreviewSection: '即時預覽',
      effortMotion: '動畫速度', motionFast: '快速', motionFull: '慢速',
      effortTicks: '刻度點', ticksHighlight: '亮白顯示', ticksDim: '全部同色', ticksHidden: '隱藏',
      showModelDots: '模型圓點',
      effortTheme: '樣式', themeAuto: '跟隨模型', themeGemini: 'Gemini', themeClaude: 'Claude', themeCodex: 'Codex',
      geminiTheme: 'Gemini', geminiPhysical: '物理本徵', geminiRibbon: '絲滑光帶', geminiNebula: '星雲粒子',
      claudeTheme: 'Claude', claudeMatrix: '像素矩陣', claudeBars: '詩行織紋', claudeSpark: '星芒散落',
      codexTheme: 'Codex', codexNebula: '星雲充能', codexBeam: '流光邊界', codexOrb: '液態流珠',
      orchestratorMode: '模式', orchModeFollow: '跟隨主題', orchModeDock: '指揮艙', orchModeCustom3d: '指定樣式',
      orchestrator3dStyle: '指定樣式', orch3dChamber: '磁約束腔', orch3dHelix: '螺旋星流', orch3dOrbital: '雙核星軌', orch3dMatrix: '曲面點陣', orch3dLouver: '動態光柵', orch3dSpark: '✦ 星花軌',
      orchestratorIcon: '圖示', orchIconPrism: '稜鏡', orchIconGravity: '引力', orchIconSemicircle: '扇形', orchIconNone: '無',
      showEffortBar: '思考強度滑條和Orchestrator膠囊', effortLevel: '思考強度', effortBarCredit: '滑條基礎引擎與 Codex / Claude 經典樣式改編自 ', effortBarCreditSuffix: '（MIT），其餘主題與動效為原創擴充。',
      effortBarOptions: {
        title: '思考強度滑條',
        tabs: ['滑條', 'Orchestrator'],
        motion: ['動畫速度', '快速', '慢速'],
        ticks: ['已到達檔位的刻度點', '亮白顯示', '全部同色', '隱藏'],
        theme: ['樣式', '跟隨模型', 'Gemini', 'Claude', 'Codex'],
        geminiTheme: ['Gemini 主題', '物理本徵', '絲滑光帶', '星雲粒子'],
        claudeTheme: ['Claude 主題', '像素矩陣', '詩行織紋', '星芒散落'],
        codexTheme: ['Codex 主題', '星雲充能', '流光邊界', '液態流珠'],
        orchestratorMode: ['動效模式', '跟隨主題', '指揮艙', '指定樣式'],
        orchestrator3dStyle: ['指定樣式', '磁約束腔', '螺旋星流', '雙核星軌', '曲面點陣', '動態光柵', '✦ 星花軌', '星雲充能', '流光邊界', '液態流珠'],
        orchestratorIcon: ['Orchestrator 圖示', '稜鏡分流', '引力核心', '扇形聲部', '無圖示'],
      },
      languageScopeNote: '只影響 agy-capsule 自己的介面，不會翻譯 Antigravity 本身。',
      speedPairTip: '底欄速度：本輪最近一次已完成請求的速度（未完成顯示 —）。動效：執行中圓點呼吸，結束後保色 15 秒再變灰（≥25 綠、10–25 黃、<10 紅）。',
      requestSectionTip: '於面板展示最近一次請求的 TTFT–總耗時與生成速度，與底欄膠囊獨立。',
      turnSectionTip: '從最近一條使用者訊息到結束，依整輪累計請求數、耗時、寫入與思考。',
      usageSectionTip: '僅在開啟且開啟統計頁時讀取目前產品目錄的本機對話檔案，結果不落碟、不上傳。合計包含快取讀取（與額度消耗無直接換算），不含已刪除對話，不等於帳單。',
      inputPetSection: '桌寵【實驗性，後續補入AI娘】', inputPet: '輸入框右上角', inputPetTip: '一隻像素小貓站在輸入框右上角，跟著對話變化：閒置、工作中、完成、出錯，閒置 10 分鐘後睡著。點它會跳一下。', inputPetKind: '形象', inputPetKindSprite: '像素貓', inputPetKindCustom: '我的圖片', inputPetSize: '大小', inputPetCustomHint: '每個狀態一張圖，沒設的狀態用「閒置」的圖。GIF、APNG、WebP 動圖會直接播放。',
      sshSection: 'SSH 遠端', sshBridgeEnabled: '自動 SSH 除錯埠轉發', sshBridgeTip: '在本機背景自動透過 SSH 反向轉發本機除錯埠，讓遠端 Linux 上的外掛直接顯示底欄膠囊。目標主機留空時自動偵測 Antigravity 的 SSH 連線。', sshBridgeTargets: 'SSH 目標主機（可選）', sshBridgeTargetsHint: '留空自動偵測，或填 ~/.ssh/config 別名（逗號分隔）', sshBridgeRestart: '重啟轉發', sshBridgeRestarting: '正在重啟...', sshBridgeStatusRemote: '目前為遠端主機（由本機 Antigravity 託管轉發）', sshBridgeStatusDisabled: '已關閉', sshBridgeStatusWaitingCdp: '等待本機 --remote-debugging-port', sshBridgeStatusIdle: '未偵測到活躍的 Antigravity SSH 連線', sshBridgeStatusRunning: '轉發中', sshBridgeStatusReconnecting: '重連中',
      petState_idle: '閒置', petState_running: '工作中', petState_done: '完成', petState_failed: '出錯', petState_sleeping: '睡著',
      pet_idle: '在這兒陪你', pet_running: '正在努力…', pet_done: '完成啦！', pet_failed: '出錯了…', pet_sleeping: '睡著了 zzz',
      launchSection: '啟動面板', launchPanel: '新對話頁顯示啟動面板', launchPanelTip: '在新對話頁輸入框上方顯示一張卡片：問候、額度、用量和活躍度。用量與活躍度讀取的本機對話檔案與「用量統計」相同，只在面板開啟時讀取。',
      launchWallpaper: '桌布圖庫', launchWallpaperPick: '新增圖片 / HTML…', launchWallpaperCrop: '調整構圖', launchWallpaperNone: '無', launchWallpaperRemove: '移除', launchWallpaperLimit: '圖庫已滿（最多 30 項）', launchWallpaperUnreadable: '無法讀取這個檔案', launchWallpaperFailed: '儲存失敗',
      launchLayout: '資訊位置', launchLayoutTopLeft: '左上', launchLayoutBottomLeft: '左下', launchLayoutTopRight: '右上', launchLayoutBottomRight: '右下',
      launchArrangement: '排列方式', launchArrVertical: '豎排', launchArrCompact: '橫排緊湊', launchArrFill: '橫排填滿',
      launchStyle: '圖文風格', launchStyleGlass: '懸浮毛玻璃', launchStyleDock: '半透融合', launchStyleSplit: '圖文分割',
      launchHeaderStyle: '問候樣式', launchHeaderPoster: '左上無框海報', launchHeaderPosterBottom: '左下無框海報', launchHeaderPosterTopRight: '右上無框海報', launchHeaderPosterBottomRight: '右下無框海報', launchHeaderPill: '左下短膠囊', launchHeaderPillBottomRight: '右下短膠囊', launchHeaderPillTopLeft: '左上短膠囊', launchHeaderPillTopRight: '右上短膠囊', launchHeaderInfoTop: '資訊區頂欄',
      launchImageEdge: '邊緣樣式', launchEdgeCrisp: '銳利微線', launchEdgeFrame: '裝裱畫框',
      launchPanelWidth: '卡片寬度', launchWidthNarrow: '窄', launchWidthWide: '寬', launchPanelHeight: '卡片高度', launchHeightAuto: '低', launchHeightTall: '高', launchInfoWidth: '資訊欄寬度', launchInfoTransparency: '資訊框透明度', launchImageSmall: '小', launchImageLarge: '大', launchFocusY: '圖片位置', launchFocusTop: '頂部', launchFocusBottom: '底部',
      launchCropTitle: '調整桌布構圖', launchCropHint: '拖曳平移，滾輪或滑桿縮放', launchCropZoom: '縮放', launchCropReset: '重設', launchCropCancel: '取消', launchCropSave: '確定',
      launchGreeting: '問候語', launchGreetingHint: '問候語：留空則顯示「下午好」等。用 | 分隔多條，每天輪換；可用 {時段} {星期} {日期}。',
      launchShowQuota: '額度', launchShowUsage: '用量', launchShowHeatmap: '活躍度', launchShowModels: '模型佔比',
      launchModelsStyle: '佔比樣式', launchModelsVertical: '豎條連線', launchModelsHorizontal: '橫條緊湊',
      bgWallpaperSection: '背景桌布', bgWallpaperEnabled: '自訂視窗桌布',
      bgWallpaper: '桌布圖庫', bgWallpaperPick: '新增圖片 / 動圖…', bgWallpaperCrop: '調整構圖',
      bgWallpaperPreset: '範圍預設', bgWallpaperPresetInner: '僅內框', bgWallpaperPresetOuter: '僅外框', bgWallpaperPresetAll: '全域',
      bgInnerOpacity: '內框透明', bgOuterOpacity: '外框透明', bgBlur: '背景模糊',
      bgWallpaperHint: '支援靜態圖與 GIF / 動態 WebP / APNG（最大 8 MB）；可獨立調整內框與外框透明度（0–100%）。',
      lpFiveHours: '5h', lpWeekly: '本週', lpResetsIn: '{t} 後重設', lpToday: '今日', lpWeek: '本週', lpCache: '快取', lpWeeks: '近 {n} 週', lpActive: '活躍 {d} 天',
      lpPaceAhead: '比勻速參考多剩 {n}%', lpModels: '模型佔比', lpPeriodWeek: '週', lpPeriodMonth: '月', lpPeriodAll: '全部', lpOtherModels: '其他', lpNoUsage: '暫無紀錄', lpPaceBehind: '比勻速參考少剩 {n}%',
      fontFamily: '字體', themeColor: '主題色', fontSourceHan: '思源黑體 / Noto', fontGoogleSans: 'Google Sans', fontSystem: '系統預設', fontCustom: '自訂', fontPresets: '預設', customFont: '自訂中英文字體', customLatinFont: '英文 / 數字', customCjkFont: '中文', customLatinFontPlaceholder: '留空跟隨預設，如 Inter, Google Sans', customCjkFontPlaceholder: '留空預設 Noto Sans SC / 思源黑體',
      otherFeaturesSection: '其他功能', customBubbleColor: '氣泡顏色跟隨主題色', customBubbleColorHint: '開啟後對話氣泡與 AI 回覆豎線自動使用全域主題色；懸停訊息右下角圓點仍可單獨調整某一條。', bubbleColorNone: '跟隨主題', bubblePreviewUser: '幫我看看這個報錯怎麼修？', bubblePreviewAgent: '正在排查堆疊資訊與相關程式碼…',
      panelLayout: '面板高度', naturalLayout: '自然高度', matchedLayout: '對齊高度',
      panelAnimation: '面板漸顯動畫', animNone: '無', animSlow: '慢', animFast: '快', panelShadow: '面板陰影', shadowNone: '無', shadowSubtle: '輕', shadowRich: '深', panelTransparency: '面板透明度', panelBgColor: '面板底色', panelBgLight: '日間', panelBgDark: '夜間', panelBgReset: '恢復預設', hoverModelMenu: '懸停展開模型選單',
      density: '面板間距', compact: '緊湊', standard: '標準', spacious: '舒展',
      quotaIndicator: '額度圖形', cacheIndicator: '快取圖形', cacheIndicatorIcon: '圖示', ring: '圓環', bar: '進度條',
      labelCase: '面板大小寫', lowercase: '全小寫', titlecase: '首字母大寫',
      contextLayout: '上下文明細', turnLayout: '本輪統計樣式', layoutColumns: '豎線', layoutRows: '橫條', contextMarker: '上下文標記', turnMarker: '本輪標記', showContextBreakdown: '上下文明細', markerSquare: '方塊', markerDot: '圓點',
      columnLabel: '豎線顯示名稱', columnValue: '豎線顯示數值', columnPercent: '豎線顯示百分比', fieldName: '名稱', fieldValue: '數值', fieldPercent: '百分比', fieldDragTip: '拖動調整順序，開關控制這一行顯示或隱藏。',
      resetFormat: '重設倒數', compactTime: '簡寫', localizedTime: '在地化', localizedTimeSample: '4小時55分',
      resetDay: '{n}天', resetHour: '{n}小時', resetMinute: '{n}分', resetMinuteOnly: '{n}分鐘', resetJoin: '',
    },
  };
  function locale(prefs = {}, candidates = []) {
    if (dictionaries[prefs.language]) return prefs.language;
    for (const raw of candidates) {
      const value = String(raw || '').toLowerCase().replace(/_/g, '-');
      if (!value) continue;
      if (value.startsWith('zh')) return /hant|tw|hk|mo/.test(value) ? 'zh-TW' : 'zh-CN';
      if (value.startsWith('en')) return 'en';
    }
    return 'en';
  }
  function systemLocale(prefs) {
    return locale(prefs, [navigator.language, ...(navigator.languages || [])]);
  }
  function formatTokens(value) {
    if (value === null || value === undefined || !Number.isFinite(Number(value))) return '—';
    const n = Math.max(0, Number(value));
    if (n < 1000) return String(Math.round(n));
    const k = Math.round(n / 100) / 10;
    if (k < 100) return k.toFixed(1) + 'K';
    const kInt = Math.round(n / 1000);
    if (kInt < 1000) return kInt + 'K';
    const m = Math.round(n / 100000) / 10;
    return m >= 100 ? Math.round(n / 1000000) + 'M' : m.toFixed(1) + 'M';
  }
  const { dictionaries: turnDictionaries, ...turnMethods } = turnFactory(formatTokens);
  for (const language of Object.keys(dictionaries)) Object.assign(dictionaries[language], turnDictionaries[language]);
  function cacheThresholds(prefs = {}) {
    const rawWarn = Number(prefs?.cacheWarnMin);
    const rawCold = Number(prefs?.cacheColdMin);
    let warnMin = Number.isInteger(rawWarn) && rawWarn >= 1 && rawWarn <= 998 ? rawWarn : 3;
    let coldMin = Number.isInteger(rawCold) && rawCold >= 2 && rawCold <= 999 ? rawCold : 4;
    if (coldMin <= warnMin) coldMin = Math.min(999, warnMin + 1);
    return { warnMin, coldMin, warnSec: warnMin * 60, coldSec: coldMin * 60 };
  }
  function contextThresholds(prefs = {}) {
    const rawWarn = Number(prefs?.contextWarnPct);
    const rawCrit = Number(prefs?.contextCriticalPct);
    let warnPct = Number.isInteger(rawWarn) && rawWarn >= 1 && rawWarn <= 98 ? rawWarn : 75;
    let criticalPct = Number.isInteger(rawCrit) && rawCrit >= 2 && rawCrit <= 99 ? rawCrit : 90;
    if (criticalPct <= warnPct) criticalPct = Math.min(99, warnPct + 1);
    return { warnPct, criticalPct };
  }
  function makeCacheRingSvg(progress, color, size = 14) {
    const clamped = Math.max(0, Math.min(1, Number(progress || 0)));
    const r = 6.5;
    const c = 2 * Math.PI * r;
    const offset = c * (1 - clamped);
    return (
      '<svg width="' + size + '" height="' + size + '" viewBox="0 0 18 18" style="transform: rotate(-90deg); flex-shrink: 0;">' +
      '<circle cx="9" cy="9" r="' + r + '" fill="none" stroke="rgba(142,142,147,0.28)" stroke-width="2.4"/>' +
      (clamped > 0
        ? '<circle cx="9" cy="9" r="' + r + '" fill="none" stroke="' + color + '" stroke-width="2.4" stroke-linecap="round" ' +
          'stroke-dasharray="' + c.toFixed(2) + '" stroke-dashoffset="' + offset.toFixed(2) + '"/>'
        : '') +
      '</svg>'
    );
  }
  function cacheTooltip(data = {}, t = dictionaries.en, nowMs = Date.now(), prefs = {}) {
    const context = Number(data.contextTokens) || 0;
    if (context <= 0) return `0 / 0 ${t.cached} · ${t.newChat}`;
    const timestamp = Number(data.lastStepEpochMs);
    const seconds = Number.isFinite(timestamp) && timestamp > 0 ? Math.max(0, Math.floor((nowMs - timestamp) / 1000)) : null;
    const minutes = seconds === null ? null : Math.floor(seconds / 60);
    const age = minutes === null ? '—' : minutes < 1 ? '<1m' : minutes < 60 ? `${minutes}m` : `${Math.floor(minutes / 60)}h${minutes % 60 ? ` ${minutes % 60}m` : ''}`;
    const { warnSec, coldSec, coldMin } = cacheThresholds(prefs);
    const warn = prefs?.showCacheWarnings !== false && seconds !== null;
    const state = !warn ? '' : seconds >= coldSec ? t.cacheCold.replace('{m}', String(coldMin)) : seconds >= warnSec ? t.cacheWarning.replace('{m}', String(coldMin)) : '';
    return `${t.cachedInput}: ${formatTokens(data.cachedIn ?? 0)} / ${formatTokens(context)} tokens · ${t.lastActivity}: ${age}${state ? ' · ' + state : ''}`;
  }
  function cacheView(data = {}, prefs = {}, nowMs = Date.now(), labels = null) {
    const ctx = data.contextTokens || 0;
    const cached = data.cachedIn || 0;
    const hitPct = ctx > 0 ? ((cached / ctx) * 100).toFixed(prefs?.cacheHitDecimal === true ? 1 : 0) : '0';
    const missCount = Number(data.cacheMissCount) || 0;
    const dict = labels || dictionaries[locale(prefs)] || dictionaries.en;
    const missSuffix = missCount > 0 ? String(dict.cacheMissSuffix || ' ({n} miss)').replace('{n}', String(missCount)) : '';
    const hitText = hitPct + '%' + missSuffix;
    const warn = prefs?.showCacheWarnings !== false;
    const { warnSec, coldSec } = cacheThresholds(prefs);
    const indicator = ['ring', 'bar'].includes(prefs?.cacheIndicator) ? prefs.cacheIndicator : 'icon';
    const ts = Number(data.lastStepEpochMs);
    const hasAge = ctx > 0 && Number.isFinite(ts) && ts > 0;
    const elapsedSec = warn && hasAge ? Math.max(0, (nowMs - ts) / 1000) : 0;
    const idleSec = Math.floor(elapsedSec);
    const progress = warn && hasAge && coldSec > 0 ? Math.min(1, elapsedSec / coldSec) : 0;
    const progressPct = progress >= 1 ? '100%' : (progress * 100).toFixed(1) + '%';
    if (idleSec >= coldSec) {
      const progressColor = '#e06c75';
      const iconSvg = indicator === 'bar' ? ''
        : indicator === 'ring' ? makeCacheRingSvg(1, progressColor)
        : '<svg width="10" height="10" viewBox="0 0 12 12" fill="none" stroke="#e06c75" stroke-width="2" stroke-linecap="round"><line x1="2.2" y1="2.2" x2="9.8" y2="9.8"/><line x1="9.8" y1="2.2" x2="2.2" y2="9.8"/></svg>';
      return {
        status: 'cold', indicator, progress: 1, progressPct: '100%', progressColor,
        iconSvg,
        valColor: '', valDeco: 'line-through', valOp: '0.5', text: hitText, countdown: '',
        ctxIconColor: 'rgba(208, 122, 128, 0.88)',
      };
    }
    if (idleSec >= warnSec) {
      const progressColor = '#d4940a';
      const remMin = Math.max(1, Math.ceil((coldSec - idleSec) / 60));
      const iconSvg = indicator === 'bar' ? ''
        : indicator === 'ring' ? makeCacheRingSvg(progress, progressColor)
        : '<svg width="10" height="10" viewBox="0 0 12 12" fill="none" stroke="#d4940a" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="6" r="4.8"/><polyline points="6 3.5 6 6 7.8 7.2"/></svg>';
      return {
        status: 'warning', indicator, progress, progressPct, progressColor,
        iconSvg,
        valColor: '#d4940a', valDeco: 'none', valOp: '1', text: hitText, countdown: '~' + remMin + 'm',
        ctxIconColor: 'rgba(206, 168, 92, 0.88)',
      };
    }
    const progressColor = '#4ea84e';
    const iconSvg = indicator === 'bar' ? ''
      : indicator === 'ring' ? makeCacheRingSvg(progress, progressColor)
      : '<svg width="10" height="10" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="2 6.5 4.8 9.2 10 3"/></svg>';
    return {
      status: 'fresh', indicator, progress, progressPct, progressColor,
      iconSvg,
      valColor: '', valDeco: 'none', valOp: '1', text: hitText, countdown: '',
      ctxIconColor: '',
    };
  }
  function contextBreakdown(data = {}) {
    const estimate = data.contextEstimate;
    const estimated = Boolean(estimate);
    const maxCtx = estimate?.limit ?? (data.maxContextTokens || 0);
    const ctx = estimate?.tokens ?? (data.contextTokens || 0);
    const cached = estimated ? 0 : data.cachedIn || 0;
    const out = estimated ? 0 : data.totalOutputTokens || 0;
    const think = estimated ? 0 : data.totalThinkingTokens || 0;
    const turn0 = estimated ? 0 : data.turn0Tokens || 0;
    const read = estimated ? 0 : Math.max(0, ctx - turn0 - out - think);
    const hasMax = maxCtx > 0;
    const usedPctNum = hasMax ? Math.round((ctx / maxCtx) * 100) : 0;
    const usedPctExact = hasMax ? Math.min(100, (ctx / maxCtx) * 100) : 0;
    const compSum = read + out + think + turn0;
    const scale = compSum > 0 ? usedPctExact / compSum : 0;
    const pctStr = (val) => (hasMax ? Math.round((val / maxCtx) * 100) + '%' : (ctx === 0 ? '0%' : '--%'));
    const usedPct = hasMax ? usedPctNum + '%' : (ctx === 0 ? '0%' : '--%');
    return {
      ctx, maxCtx, cached, turn0, read, think, out, estimated,
      usedPct,
      usedFrac: formatTokens(ctx) + ' / ' + (hasMax ? formatTokens(maxCtx) : '--'),
      segEstimateW: (estimated ? usedPctExact : 0).toFixed(2) + '%',
      segTurn0W: (turn0 * scale).toFixed(2) + '%',
      segReadW: (read * scale).toFixed(2) + '%',
      segThinkW: (think * scale).toFixed(2) + '%',
      segOutW: (out * scale).toFixed(2) + '%',
      turn0Pct: pctStr(turn0),
      readPct: pctStr(read),
      thinkPct: pctStr(think),
      outPct: pctStr(out),
      turn0K: formatTokens(turn0),
      readK: formatTokens(read),
      thinkK: formatTokens(think),
      outK: formatTokens(out),
    };
  }
  function contextTooltips(data = {}, t = dictionaries.en) {
    const { ctx: context, maxCtx: limit, cached, turn0, read, think, out: write, estimated } = contextBreakdown(data);
    if (estimated) return { overview: `${t.contextCompactionEstimate}\n${t.contextUsed} ${formatTokens(context)} / ${t.contextLimit} ${formatTokens(limit)}` };
    const row = (key, value) => `${t[key]}: ${formatTokens(value)} tokens${limit > 0 ? ` · ${t.ofLimit.replace('{pct}', Math.round(value / limit * 100) + '%')}` : ''}\n${t[key + 'Tip']}`;
    return {
      overview: `${t.contextScope}\n${t.contextUsed} ${formatTokens(context)} / ${t.contextLimit} ${limit > 0 ? formatTokens(limit) : '—'} · ${t.contextRemaining} ${limit > 0 ? formatTokens(Math.max(0, limit - context)) : '—'}\n${t.cachedInput} ${formatTokens(cached)} · ${t.uncachedInput} ${formatTokens(data.uncachedIn ?? Math.max(0, context - cached))}`,
      turn0: row('turn0', turn0), read: row('read', read), write: row('write', write), think: row('think', think),
    };
  }
  function renderContextTooltips(root, data, t) {
    const tips = contextTooltips(data, t);
    for (const node of root.querySelectorAll('[data-context-tip]')) node.title = tips[node.dataset.contextTip] || '';
  }
  function quotaTooltip(data, t = dictionaries.en) {
    const date = data.resetTime ? new Date(data.resetTime) : null;
    const pad = n => String(n).padStart(2, '0');
    return date && Number.isFinite(date.getTime())
      ? `${t.resetAt} ${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())} (${Intl.DateTimeFormat().resolvedOptions().timeZone})`
      : t.resetUnknown;
  }
  function applyQuotaTooltips(root, t) {
    for (const row of root.querySelectorAll('[data-quota-tooltip]')) row.title = quotaTooltip(JSON.parse(row.dataset.quotaTooltip), t);
  }
  function quotaColor(frac) {
    const clamped = Math.max(0, Math.min(1, Number(frac || 0)));
    const pctLeft = Math.round(clamped * 100);
    return pctLeft <= 10 ? '#ef4444' : pctLeft <= 25 ? '#f59e0b' : '#4ea84e';
  }
  function makeRingSvg(frac, size = 16) {
    const clamped = Math.max(0, Math.min(1, Number(frac || 0)));
    const r = 6.5;
    const c = 2 * Math.PI * r;
    const offset = c * (1 - clamped);
    const color = quotaColor(clamped);
    return (
      '<svg width="' + size + '" height="' + size + '" viewBox="0 0 18 18" style="transform: rotate(-90deg); flex-shrink: 0;">' +
      '<circle cx="9" cy="9" r="' + r + '" fill="none" stroke="rgba(142,142,147,0.28)" stroke-width="2.2"/>' +
      '<circle cx="9" cy="9" r="' + r + '" fill="none" stroke="' + color + '" stroke-width="2.2" stroke-linecap="round" ' +
      'stroke-dasharray="' + c.toFixed(2) + '" stroke-dashoffset="' + offset.toFixed(2) + '"/>' +
      '</svg>'
    );
  }
  function formatGroupTitle(raw) {
    const s = String(raw || '').trim();
    if (s === 'Gemini Models') return 'Gemini';
    if (s.toLowerCase().startsWith('claude')) return 'Claude';
    return s;
  }
  function formatBucketLabel(bucket = {}, t = dictionaries.en) {
    if (bucket.window === 'weekly') return t.weekly;
    if (bucket.window === '5h') return t.fiveHours;
    return String(bucket.displayName || bucket.window || '')
      .replace(/\s*limit\b/gi, '')
      .replace(/\b5h(?:ours)?\b/gi, '5 Hours')
      .trim();
  }
  function activeGroupColor(group = {}) {
    // Weekly exhaustion overrides 5h; zero is not a missing window.
    const knownBuckets = (group.buckets || []).filter(b => Number.isFinite(b.remainingFraction));
    const weeklyBucket = knownBuckets.find(b => b.window === 'weekly');
    const activeBucket = knownBuckets.find(b => b.window === '5h') || weeklyBucket;
    const activeFraction = weeklyBucket && Math.round(weeklyBucket.remainingFraction * 100) <= 0 ? 0 : activeBucket?.remainingFraction;
    return activeBucket ? quotaColor(activeFraction) : 'var(--muted-foreground, #8e8e93)';
  }
  function quotaStaleNote(at, prefs = {}, paused = false) {
    const lang = prefs?.language || 'en';
    const hasAt = Number.isFinite(at) && at > 0;
    const timePart = hasAt
      ? (lang.startsWith('zh') ? '上次更新 ' : 'Last updated ') + new Date(at).toLocaleTimeString(lang, { hour12: false })
      : '';
    if (paused) {
      const pausedText = lang === 'zh-TW' ? '已暫停 · 點擊重試'
        : lang.startsWith('zh') ? '已暂停 · 点击重试'
        : 'Paused · click to retry';
      return timePart ? pausedText + ' · ' + timePart : pausedText;
    }
    return timePart;
  }
  function quotaView(groups = [], prefs = {}, t = dictionaries.en, now = Date.now()) {
    if (!Array.isArray(groups) || groups.length === 0) return [];
    const windowOrder = { '5h': 0, weekly: 1 };
    return groups.map(g => {
      const rawName = String(g.displayName || '').trim().toLowerCase();
      const title = formatGroupTitle(g.displayName);
      const descMatch = String(g.description || '').match(/models within this group:\s*([^\n.]+)/i);
      const modelsInGroup = descMatch ? descMatch[1].toLowerCase() : '';
      let q5h = '--%';
      let qWk = '--%';
      const sorted = [...(g.buckets || [])].sort(
        (a, b) => (windowOrder[a.window] ?? 2) - (windowOrder[b.window] ?? 2)
      );
      const buckets = sorted.map(b => {
        const label = formatBucketLabel(b, t);
        const labelKey = b.window === 'weekly' ? 'weekly' : b.window === '5h' ? 'fiveHours' : '';
        const resetShort = formatReset(b.resetTime, prefs, now);
        const pctLeft = Math.round((b.remainingFraction || 0) * 100);
        if (b.window === '5h') q5h = pctLeft + '%';
        if (b.window === 'weekly') qWk = pctLeft + '%';
        return {
          window: b.window,
          remainingFraction: b.remainingFraction,
          label,
          labelKey,
          resetShort,
          pctLeft,
          barWidth: Math.max(0, Math.min(100, pctLeft)),
          color: quotaColor(pctLeft / 100),
          tooltip: { pool: title, window: b.window, displayName: b.displayName, remainingFraction: b.remainingFraction, resetTime: b.resetTime },
        };
      });
      return { title, rawName, modelsInGroup, activeColor: activeGroupColor(g), q5h, qWk, buckets };
    });
  }
  function alertView(data = {}, prefs = {}, t = dictionaries.en, nowMs = Date.now(), running = false) {
    const kind = data.requestError?.kind || 'none';
    const limit = data.contextEstimate?.limit ?? data.maxContextTokens;
    const tokens = data.contextEstimate?.tokens ?? data.contextTokens;
    const ratio = limit > 0 ? (tokens || 0) / limit : 0;
    const overflow = kind === 'context_overflow' && !data.contextEstimate;
    const { warnPct, criticalPct } = contextThresholds(prefs);
    const contextTone = prefs.showContextWarnings === false ? '' : overflow || ratio >= criticalPct / 100 ? 'error' : ratio >= warnPct / 100 ? 'warning' : '';
    const contextTip = !contextTone ? '' : overflow ? t.overflowContextTip : t.highContextTip;
    const errorVisible = prefs.showRequestErrors !== false && ['quota_exhausted', 'rate_limited', 'request_timeout', 'network_error', 'auth_error', 'service_unavailable', 'unknown'].includes(kind);
    if (errorVisible) {
      const label = t['error_' + kind];
      const wait = data.requestError?.retryAfterSec;
      const detail = t['detail_' + kind] + (kind === 'rate_limited' && typeof wait === 'number' ? ` ${t.retryAfter} ${wait}s` : '');
      const diagnostic = data.requestError?.diagnostic || '';
      return { contextTone, contextTip, mode: 'error', visible: true, label, heading: label, detail, diagnostic, queueCount: 0, liveWaitSec: 0 };
    }
    const rawQueueSec = Number(prefs.queueWarnSec);
    const thresholdSec = Number.isInteger(rawQueueSec) && rawQueueSec >= 1 && rawQueueSec <= 999 ? rawQueueSec : 30;
    const queueEnabled = prefs.showQueueWarnings !== false;
    const turnQueue = data.turnQueue || null;
    const slowWaits = Array.isArray(turnQueue?.waits)
      ? turnQueue.waits.filter(v => Number.isFinite(v) && v >= thresholdSec)
      : [];
    const canLiveWait = Boolean(turnQueue && !turnQueue.turnTerminal && Number.isFinite(turnQueue.waitingSinceMs) && turnQueue.waitingSinceMs > 0 && (running || turnQueue.hasPendingPlanner));
    const liveWaitSec = canLiveWait ? Math.max(0, (nowMs - turnQueue.waitingSinceMs) / 1000) : 0;
    const liveExceeded = canLiveWait && liveWaitSec >= thresholdSec;
    const queueCount = slowWaits.length + (liveExceeded ? 1 : 0);
    if (queueEnabled && queueCount > 0) {
      const liveInt = Math.floor(liveWaitSec);
      const mult = queueCount > 1 ? `×${queueCount}` : '';
      const label = liveExceeded
        ? `${t.queueShort}${mult} ${liveInt}s`
        : `${t.queueShort}${mult}`;
      const heading = `${t.queueHeading}${mult ? ' ' + mult : ''}`;
      const baseDetail = t.queueDetail.replace('{count}', String(queueCount)).replace('{sec}', String(thresholdSec));
      const detail = liveExceeded ? `${baseDetail} ${t.queueLiveNow.replace('{sec}', String(liveInt))}` : baseDetail;
      const list = [...slowWaits.map(v => Math.round(v) + 's'), ...(liveExceeded ? [liveInt + 's+'] : [])].join(', ');
      const diagnostic = t.queueDiagnostic.replace('{list}', list).replace('{sec}', String(thresholdSec));
      return { contextTone, contextTip, mode: 'queue', visible: true, label, heading, detail, diagnostic, queueCount, liveWaitSec };
    }
    return { contextTone, contextTip, mode: 'none', visible: false, label: '', heading: '', detail: '', diagnostic: '', queueCount: 0, liveWaitSec: 0 };
  }
  function renderAlerts(root, data, prefs, t, nowMs = Date.now(), running = false) {
    const view = alertView(data, prefs, t, nowMs, running);
    root.dataset.contextTone = view.contextTone;
    if (view.contextTip) for (const node of root.querySelectorAll('[data-context-tip="overview"]')) node.title += '\n' + view.contextTip;
    for (const node of root.querySelectorAll('[data-request-error]')) {
      node.textContent = view[node.dataset.requestError];
    }
    const capsuleVisible = view.visible && prefs.showAlertCapsule !== false;
    const group = root.querySelector('[data-el="grpError"]');
    if (group) {
      group.hidden = !capsuleVisible;
      group.dataset.alertMode = capsuleVisible ? view.mode : 'none';
      const prefix = view.mode === 'queue' ? t.queueHeading : t.requestFailure;
      const pill = group.querySelector('.dk-pill');
      pill.setAttribute('aria-label', `${prefix}: ${view.label}`);
      if (view.mode === 'queue') pill.removeAttribute('title');
      else pill.title = [view.heading || view.label, view.detail, view.diagnostic].filter(Boolean).join('\n');
    }
    return group ? { ...view, visible: capsuleVisible } : view;
  }
  function generationText(g = {}, t = dictionaries.en) {
    const seconds = n => n !== null && n !== undefined && Number.isFinite(n) ? n.toFixed(1) + 's' : '—';
    const split = g.reply !== null && g.reply !== undefined && g.thinking !== null && g.thinking !== undefined
      ? `${t.reply} ${formatTokens(g.reply)} + ${t.thinking} ${formatTokens(g.thinking)}` : '';
    const ttft = seconds(g.ttft);
    const totalTime = seconds(g.duration);
    const timing = ttft !== '—' && totalTime !== '—' ? `${ttft}–${totalTime}` : ttft;
    const outputLine = g.output !== null && g.output !== undefined
      ? `\n${t.outputTip}: ${formatTokens(g.output)} tokens${split ? ` (${split})` : ''}`
      : '';
    const timingTitle = `${t.ttftTip}\nTTFT ${ttft} · ${t.streamTime} ${seconds(g.streaming)} · ${t.totalTime} ${totalTime}`;
    const totalTimeTitle = `${t.totalTimeTip}\nTTFT ${ttft} · ${t.streamTime} ${seconds(g.streaming)} · ${t.totalTime} ${totalTime}`;
    return {
      speed: g.tps !== null && g.tps !== undefined ? g.tps.toFixed(1) + ' tok/s' : '—',
      output: formatTokens(g.output),
      ttft,
      totalTime,
      timing,
      speedTitle: `${t.speedTip}${outputLine}`,
      outputTitle: `${t.outputTip}: ${formatTokens(g.output)} tokens${split ? ` (${split})` : ''}`,
      ttftTitle: t.ttftTip,
      totalTimeTitle,
      timingTitle,
    };
  }
  function generationMarkup() {
    return `<div data-generation-group="request"><div class="generation-grid"><div class="generation-row" data-generation-row="timing"><span>TTFT</span><span data-generation="timing">—</span></div><div class="generation-row" data-generation-row="speed"><span data-generation="speed">—</span></div></div><div class="generation-row generation-avg-row" data-generation-row="avg" hidden><span data-i18n="avgSpeedLabel">Avg</span><span data-generation="avg">—</span></div></div>`;
  }
  function renderGeneration(root, generation, labels, prefs = {}, avgSpeed = null) {
    const view = generationText(generation || {}, labels);
    for (const key of ['timing', 'speed']) {
      for (const node of root.querySelectorAll(`[data-generation="${key}"]`)) {
        node.hidden = false;
        if (node.textContent !== view[key]) node.textContent = view[key];
        if (node.title !== view[key + 'Title']) node.title = view[key + 'Title'];
      }
      for (const row of root.querySelectorAll(`[data-generation-row="${key}"]`)) {
        row.hidden = false;
        row.title = view[key + 'Title'];
      }
    }
    const avgValid = prefs?.showAvgTps !== false && avgSpeed && Number.isFinite(avgSpeed.avgTps) && avgSpeed.avgTps > 0;
    const avgText = avgValid
      ? (Number.isFinite(avgSpeed.tpsStdDev) && avgSpeed.measuredRequests >= 2
          ? `${avgSpeed.avgTps.toFixed(1)} ± ${avgSpeed.tpsStdDev.toFixed(1)} tok/s`
          : `${avgSpeed.avgTps.toFixed(1)} tok/s`)
      : '—';
    const avgTitle = labels?.avgSpeedTip || '';
    for (const node of root.querySelectorAll('[data-generation="avg"]')) {
      if (node.textContent !== avgText) node.textContent = avgText;
      if (node.title !== avgTitle) node.title = avgTitle;
    }
    for (const row of root.querySelectorAll('[data-generation-row="avg"]')) {
      row.hidden = !avgValid;
      row.title = avgTitle;
    }
    for (const block of root.querySelectorAll('[data-generation-block]')) block.hidden = prefs.showRequestMetrics === false || !generation || generation.requestIndex == null;
    return view;
  }
  function compactionPrefix(count, labels = dictionaries.en, prefs = {}) {
    if (prefs?.showCompactionCount === false) return '';
    const n = Number(count);
    if (!Number.isInteger(n) || n <= 0) return '';
    return String(labels?.compactionPrefix || '{n} comp · ').replace('{n}', String(n));
  }
  function conversationUsageMarkup() {
    return `<div class="conv-usage-block" data-conv-usage-block hidden><div class="conv-usage-head"><span class="conv-usage-label"><span data-i18n="convUsageLabel"></span> <span class="conv-usage-reqs" data-conv-usage="reqs"></span></span><span class="conv-usage-total" data-conv-usage="total">—</span></div><div class="conv-usage-bar" aria-hidden="true"><span class="cu-seg cu-read" data-conv-seg="cacheRead"></span><span class="cu-seg cu-uncached" data-conv-seg="uncached"></span><span class="cu-seg cu-out" data-conv-seg="output"></span></div></div>`;
  }
  function renderConversationUsage(root, usage, labels = dictionaries.en, prefs = {}) {
    const valid = Boolean(prefs?.showConversationUsage !== false && usage && Number.isFinite(usage.total) && usage.total > 0 && usage.requests > 0);
    for (const block of root.querySelectorAll('[data-conv-usage-block]')) {
      block.hidden = !valid;
      if (!valid) continue;
      const reqNode = block.querySelector('[data-conv-usage="reqs"]');
      const totalNode = block.querySelector('[data-conv-usage="total"]');
      const reqText = '(' + String(labels?.convUsageRequests || '{n} reqs').replace('{n}', String(usage.requests)) + ')';
      const totalText = formatTokens(usage.total);
      if (reqNode && reqNode.textContent !== reqText) reqNode.textContent = reqText;
      if (totalNode && totalNode.textContent !== totalText) totalNode.textContent = totalText;
      const barTotal = (usage.cacheRead || 0) + (usage.uncached || 0) + (usage.output || 0) || 1;
      for (const k of ['cacheRead', 'uncached', 'output']) {
        const seg = block.querySelector(`[data-conv-seg="${k}"]`);
        if (seg) seg.style.width = ((usage[k] || 0) / barTotal * 100).toFixed(2) + '%';
      }
      block.title = [
        `${labels.usageCacheRead || 'Cache read'}: ${formatTokens(usage.cacheRead)}`,
        `${labels.usageUncached || 'Uncached'}: ${formatTokens(usage.uncached)}`,
        `${labels.usageOutput || 'Output'}: ${formatTokens(usage.output)}`,
      ].join('\n');
    }
  }
  const FONT_STACKS = {
    sourceHan: '"Noto Sans SC", "Source Han Sans CN", "思源黑体 CN", "Source Han Sans SC", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", "Microsoft YaHei UI", "Microsoft YaHei", "PingFang SC", Arial, sans-serif',
    googleSans: '"Google Sans Flex", "Google Sans", "Noto Sans SC", "Source Han Sans CN", "思源黑体 CN", "Source Han Sans SC", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", "Microsoft YaHei UI", "Microsoft YaHei", "PingFang SC", Arial, sans-serif',
    system: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", "Microsoft YaHei UI", "Microsoft YaHei", "PingFang SC", Roboto, "Helvetica Neue", Arial, sans-serif',
  };
  const GENERIC_FONTS = new Set(['sans-serif', 'serif', 'monospace', 'system-ui', 'ui-sans-serif', 'ui-serif', 'ui-monospace', 'ui-rounded', 'cursive', 'fantasy']);
  function parseFontList(raw) {
    return String(raw || '')
      .replace(/[;{}\r\n]/g, '')
      .split(',')
      .map(part => part.trim().replace(/^['"]+|['"]+$/g, '').replace(/["\\]/g, '').trim())
      .filter(Boolean)
      .map(name => GENERIC_FONTS.has(name.toLowerCase()) ? name.toLowerCase() : '"' + name + '"');
  }
  function resolveFontStack(prefs = {}) {
    if (prefs.fontFamily === 'custom') {
      const latin = parseFontList(prefs.customLatinFont || (!prefs.customCjkFont ? prefs.customFont : ''));
      const cjk = parseFontList(prefs.customCjkFont);
      if (latin.length && cjk.length) return [...latin, ...cjk, FONT_STACKS.system].join(', ');
      if (latin.length) return [...latin, FONT_STACKS.sourceHan].join(', ');
      if (cjk.length) return [...cjk, FONT_STACKS.system].join(', ');
      return FONT_STACKS.sourceHan;
    }
    return FONT_STACKS[prefs.fontFamily] || FONT_STACKS.sourceHan;
  }
  function detectDarkTheme(root) {
    try {
      const doc = root?.ownerDocument || (typeof document !== 'undefined' ? document : null);
      const html = doc?.documentElement;
      if (html?.classList?.contains('dark')) return true;
      if (html?.classList?.contains('light')) return false;
      if (typeof getComputedStyle === 'function') {
        const probe = doc?.body || html;
        const bg = probe ? getComputedStyle(probe).backgroundColor : '';
        const m = bg && bg.match(/[\d.]+/g);
        if (m && m.length >= 3 && (m.length < 4 || Number(m[3]) >= 0.5)) {
          return (0.2126 * Number(m[0]) + 0.7152 * Number(m[1]) + 0.0722 * Number(m[2])) / 255 < 0.5;
        }
      }
      if (typeof matchMedia === 'function') return matchMedia('(prefers-color-scheme: dark)').matches;
    } catch {}
    return false;
  }
  function panelSurface(prefs = {}, isDark, root) {
    const rawTr = prefs.panelTransparency;
    const transparency = rawTr !== '' && rawTr !== null && rawTr !== undefined && Number.isFinite(Number(rawTr))
      ? Math.max(0, Math.min(100, Math.round(Number(rawTr)))) : 0;
    const opacity = 100 - transparency;
    const dark = typeof isDark === 'boolean' ? isDark : detectDarkTheme(root);
    const rawHex = dark ? prefs.panelBgDark : prefs.panelBgLight;
    const hex = typeof rawHex === 'string' && /^#[0-9a-f]{6}$/i.test(rawHex.trim()) ? rawHex.trim().toLowerCase() : '';
    const alphaNum = opacity / 100;
    const alpha = alphaNum.toFixed(2);
    const menuAlpha = (Math.max(85, opacity) / 100).toFixed(2);
    let bg = '', bgSolid = '', bgMenu = '', contrast = '', menuContrast = '', fg = '';
    if (!hex) {
      bg = opacity === 100 ? '' : (opacity === 0 ? 'transparent' : 'color-mix(in srgb, var(--card, rgb(19, 19, 23)) ' + opacity + '%, transparent)');
      bgMenu = opacity === 100 ? '' : 'color-mix(in srgb, var(--card, rgb(19, 19, 23)) ' + Math.max(85, opacity) + '%, transparent)';
    } else {
      const n = parseInt(hex.slice(1), 16);
      const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
      bgSolid = hex;
      bg = opacity === 100 ? hex : (opacity === 0 ? 'transparent' : 'rgba(' + r + ', ' + g + ', ' + b + ', ' + alpha + ')');
      bgMenu = opacity === 100 ? hex : 'rgba(' + r + ', ' + g + ', ' + b + ', ' + menuAlpha + ')';
      const baseRgb = dark ? [26, 27, 30] : [255, 255, 255];
      const compR = r * alphaNum + baseRgb[0] * (1 - alphaNum);
      const compG = g * alphaNum + baseRgb[1] * (1 - alphaNum);
      const compB = b * alphaNum + baseRgb[2] * (1 - alphaNum);
      const compLum = (0.2126 * compR + 0.7152 * compG + 0.0722 * compB) / 255;
      if (opacity > 0) {
        const compDark = compLum < 0.5;
        if (opacity >= 35 && compDark !== dark) {
          contrast = compDark ? 'dark' : 'light';
          fg = compDark ? '#ebebeb' : '#18181b';
        } else if (opacity >= 65) {
          contrast = compDark ? 'dark' : 'light';
          fg = compDark ? '#ebebeb' : '#18181b';
        }
      }
      const menuAlphaNum = Math.max(85, opacity) / 100;
      const menuLum = (0.2126 * (r * menuAlphaNum + baseRgb[0] * (1 - menuAlphaNum))
        + 0.7152 * (g * menuAlphaNum + baseRgb[1] * (1 - menuAlphaNum))
        + 0.0722 * (b * menuAlphaNum + baseRgb[2] * (1 - menuAlphaNum))) / 255;
      const menuDark = menuLum < 0.5;
      if (menuDark !== dark) menuContrast = menuDark ? 'dark' : 'light';
    }
    const blur = opacity === 0 ? 'none' : (opacity < 100 ? 'blur(14px) saturate(135%)' : '');
    return { transparency, opacity, dark, hex, bg, bgSolid, bgMenu, blur, contrast, menuContrast, fg };
  }
  function appearance(prefs = {}) {
    return { fontFamily: ['sourceHan', 'googleSans', 'system', 'custom'].includes(prefs.fontFamily) ? prefs.fontFamily : 'sourceHan', panelLayout: prefs.panelLayout || 'natural', density: prefs.density || 'compact', panelAnimation: ['none', 'slow', 'fast'].includes(prefs.panelAnimation) ? prefs.panelAnimation : 'fast', panelShadow: ['none', 'subtle', 'rich'].includes(prefs.panelShadow) ? prefs.panelShadow : 'rich', quotaIndicator: prefs.quotaIndicator || 'ring', cacheIndicator: ['ring', 'bar'].includes(prefs.cacheIndicator) ? prefs.cacheIndicator : 'icon', labelCase: prefs.labelCase || 'lowercase', resetFormat: prefs.resetFormat === 'localized' ? 'localized' : 'compact', contextLayout: prefs.contextLayout === 'rows' ? 'rows' : 'columns', turnLayout: prefs.turnLayout === 'rows' ? 'rows' : 'columns', contextMarker: prefs.contextMarker === 'dot' ? 'dot' : 'square', turnMarker: prefs.turnMarker === 'dot' ? 'dot' : 'square', showContextBreakdown: String(prefs.showContextBreakdown !== false), columnLabel: String(prefs.columnLabel !== false), columnValue: String(prefs.columnValue !== false), columnPercent: String(prefs.columnPercent === true) };
  }
  function formatReset(isoStr, prefs = {}, now = Date.now()) {
    if (!isoStr) return '';
    const diffMs = new Date(isoStr).getTime() - now;
    if (!Number.isFinite(diffMs)) return '';
    const t = dictionaries[systemLocale(prefs)] || dictionaries.en;
    if (diffMs <= 0) return t.soon;
    const totalMin = Math.floor(diffMs / 60000);
    const d = Math.floor(totalMin / 1440);
    const h = Math.floor((totalMin % 1440) / 60);
    const m = totalMin % 60;
    if (appearance(prefs).resetFormat === 'localized') {
      const unit = (key, n) => t[key].replace('{n}', n);
      if (d > 0) return unit('resetDay', d) + t.resetJoin + unit('resetHour', h);
      if (h > 0) return unit('resetHour', h) + t.resetJoin + unit('resetMinute', m);
      return unit('resetMinuteOnly', Math.max(1, m));
    }
    if (d > 0) return d + 'd ' + String(h).padStart(2, '0') + 'h';
    if (h > 0) return h + 'h ' + String(m).padStart(2, '0') + 'm';
    return Math.max(1, m) + 'm';
  }
  function apply(root, prefs = {}) {
    root.style.colorScheme = '';
    for (const key of ['--background', '--foreground', '--card', '--muted-foreground', '--secondary', '--secondary-foreground', '--border']) {
      if (root.style.getPropertyValue(key) !== '') root.style.removeProperty(key);
    }
    const visual = appearance(prefs);
    for (const [key, value] of Object.entries(visual)) root.dataset[key] = value;
    const surface = panelSurface(prefs, undefined, root);
    for (const [prop, val] of [['--agy-panel-bg', surface.bg], ['--agy-panel-bg-solid', surface.bgSolid], ['--agy-panel-bg-menu', surface.bgMenu], ['--agy-panel-blur', surface.blur], ['--agy-panel-fg', surface.fg]]) {
      if (val) root.style.setProperty(prop, val);
      else root.style.removeProperty(prop);
    }
    if (surface.contrast) root.dataset.panelContrast = surface.contrast;
    else delete root.dataset.panelContrast;
    if (surface.menuContrast) root.dataset.menuContrast = surface.menuContrast;
    else delete root.dataset.menuContrast;
    root.style.setProperty('--agy-font-family', resolveFontStack(prefs));
    const fieldOrder = String(prefs.columnOrder || 'label,value,percent').split(',');
    for (const field of ['label', 'value', 'percent']) root.style.setProperty('--agy-order-' + field, String(Math.max(0, fieldOrder.indexOf(field))));
    const scale = { compact: [4, 6, 8, 10], standard: [6, 8, 10, 12], spacious: [8, 11, 12, 14] }[visual.density] || [4, 6, 8, 10];
    for (const [index, key] of ['--agy-row-gap', '--agy-section-gap', '--agy-pad-y', '--agy-pad-x'].entries()) root.style.setProperty(key, scale[index] + 'px');
    root.dataset.highlightActiveModel = prefs.highlightActiveModel === true ? 'true' : 'false';
    const language = systemLocale(prefs);
    root.dataset.language = language;
    const t = dictionaries[language];
    const settingsLanguage = dictionaries[prefs.settingsLanguage] ? prefs.settingsLanguage : 'zh-CN';
    const settings = root.querySelector('.settings');
    if (settings) settings.lang = settingsLanguage;
    for (const node of root.querySelectorAll('[data-i18n]')) {
      const dict = node.closest('.settings') ? dictionaries[settingsLanguage] : t;
      const value = dict[node.dataset.i18n];
      if (value && node.textContent !== value) node.textContent = value;
    }
    for (const node of root.querySelectorAll('[data-stats-i18n]')) {
      const value = t[node.dataset.statsI18n];
      if (value && node.textContent !== value) node.textContent = value;
    }
    applyQuotaTooltips(root, t);
    return t;
  }
  const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  return { version: 114, dictionaries, locale, systemLocale, apply, appearance, panelSurface, resolveFontStack, formatReset, escapeHtml, formatTokens, cacheThresholds, contextThresholds, compactionPrefix, makeCacheRingSvg, cacheTooltip, cacheView, contextBreakdown, contextTooltips, renderContextTooltips, quotaTooltip, applyQuotaTooltips, quotaColor, makeRingSvg, formatGroupTitle, formatBucketLabel, activeGroupColor, quotaView, quotaStaleNote, alertView, renderAlerts, generationText, generationMarkup, renderGeneration, conversationUsageMarkup, renderConversationUsage, ...turnMethods };
}

// Sidebar usage history: token activity summary and heatmap.
// Kept self-contained so the sidebar script can embed it directly beside presentation helpers.
function createUsagePresentation(formatTokens, escapeHtml) {
  const dictionaries = {
    en: {
      usageActivity: 'Token activity',
      usageScopeTip: 'Local conversations in this product folder: uncached input, cache reads, cache writes and output. Totals include cache reads (no direct conversion to quota), exclude deleted chats and are not a bill. Days follow local time; weeks start Monday.',
      usageDaily: 'Daily', usageWeekly: 'Weekly',
      usageToday: 'Today', usageThisWeek: 'This week', usageThisMonth: 'This month', usageAllTime: 'All time',
      usageAllTimeNote: 'Current local conversations only (deleted chats are excluded).',
      usageUncached: 'Uncached', usageCacheRead: 'Cache read', usageCacheWrite: 'Cache write', usageOutput: 'Output',
      usageLess: 'Less', usageMore: 'More', usageRequests: '{n} request(s)', usageSince: 'Since {date}',
      usageLoading: 'Reading local conversations…', usageEmpty: 'No usage recorded yet.', usageUnread: '{n} conversation file(s) could not be read.',
      usageByModel: 'Usage by model', usageDay: 'Day', usageWeek: 'Week', usageMonth: 'Month', usageOlder: 'Older', usageNewer: 'Newer',
      usageUnknownModel: 'Unknown model', usageOtherModels: 'Other models', usageDefaultTier: 'Default', usageNoneInRange: 'No usage in this period.',
      usagePickDate: 'Pick date', usagePrevMonth: 'Previous month', usageNextMonth: 'Next month',
      usagePrevYear: 'Previous year', usageNextYear: 'Next year', usageJumpLatest: 'Latest', usageHasData: 'Has usage',
      usageWeekdays: ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'],
    },
    'zh-CN': {
      usageActivity: 'Token 活动',
      usageScopeTip: '汇总当前产品目录的本机对话：非缓存输入、缓存读取、缓存写入和输出。合计包含缓存读取（与额度消耗无直接换算），不含已删对话，不等于账单。按本机时区划分日期，每周从周一开始。',
      usageDaily: '每日', usageWeekly: '每周',
      usageToday: '今日', usageThisWeek: '本周', usageThisMonth: '本月', usageAllTime: '累计',
      usageAllTimeNote: '仅统计现存本机对话（删除对话后数字会相应减少）。',
      usageUncached: '非缓存输入', usageCacheRead: '缓存读取', usageCacheWrite: '缓存写入', usageOutput: '输出',
      usageLess: '少', usageMore: '多', usageRequests: '{n} 次请求', usageSince: '始于 {date}',
      usageLoading: '正在读取本机对话…', usageEmpty: '暂无用量记录。', usageUnread: '{n} 个对话文件未能读取。',
      usageByModel: '按模型统计', usageDay: '日', usageWeek: '周', usageMonth: '月', usageOlder: '更早', usageNewer: '更晚',
      usageUnknownModel: '未知模型', usageOtherModels: '其他模型', usageDefaultTier: '默认', usageNoneInRange: '这段时间没有用量。',
      usagePickDate: '选择日期', usagePrevMonth: '上个月', usageNextMonth: '下个月',
      usagePrevYear: '上一年', usageNextYear: '下一年', usageJumpLatest: '回到最新', usageHasData: '有用量',
      usageWeekdays: ['一', '二', '三', '四', '五', '六', '日'],
    },
    'zh-TW': {
      usageActivity: 'Token 活動',
      usageScopeTip: '彙總目前產品目錄的本機對話：非快取輸入、快取讀取、快取寫入和輸出。合計包含快取讀取（與額度消耗無直接換算），不含已刪對話，不等於帳單。依本機時區劃分日期，每週從週一開始。',
      usageDaily: '每日', usageWeekly: '每週',
      usageToday: '今日', usageThisWeek: '本週', usageThisMonth: '本月', usageAllTime: '累計',
      usageAllTimeNote: '僅統計現存本機對話（刪除對話後數字會相應減少）。',
      usageUncached: '非快取輸入', usageCacheRead: '快取讀取', usageCacheWrite: '快取寫入', usageOutput: '輸出',
      usageLess: '少', usageMore: '多', usageRequests: '{n} 次請求', usageSince: '始於 {date}',
      usageLoading: '正在讀取本機對話…', usageEmpty: '尚無用量記錄。', usageUnread: '{n} 個對話檔案未能讀取。',
      usageByModel: '按模型統計', usageDay: '日', usageWeek: '週', usageMonth: '月', usageOlder: '更早', usageNewer: '更晚',
      usageUnknownModel: '未知模型', usageOtherModels: '其他模型', usageDefaultTier: '預設', usageNoneInRange: '這段時間沒有用量。',
      usagePickDate: '選擇日期', usagePrevMonth: '上個月', usageNextMonth: '下個月',
      usagePrevYear: '上一年', usageNextYear: '下一年', usageJumpLatest: '回到最新', usageHasData: '有用量',
      usageWeekdays: ['一', '二', '三', '四', '五', '六', '日'],
    },
  };
  const WEEKS = 53;
  const COUNTERS = ['uncached', 'cacheRead', 'cacheWrite', 'output'];
  const pad = value => String(value).padStart(2, '0');
  // Calendar days are moved around as UTC dates, so a daylight-saving change never shifts one.
  const toDate = day => new Date(Date.UTC(Number(day.slice(0, 4)), Number(day.slice(5, 7)) - 1, Number(day.slice(8, 10))));
  const toDay = date => `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;
  const addDays = (day, count) => {
    const date = toDate(day);
    date.setUTCDate(date.getUTCDate() + count);
    return toDay(date);
  };
  const weekStart = day => addDays(day, -((toDate(day).getUTCDay() + 6) % 7)); // weeks start on Monday
  function localDay(epochMs = Date.now()) {
    const date = new Date(epochMs);
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  }
  const emptyParts = () => ({ requests: 0, uncached: 0, cacheRead: 0, cacheWrite: 0, output: 0 });
  const addParts = (target, source = {}) => {
    target.requests += source.requests || 0;
    for (const key of COUNTERS) target[key] += source[key] || 0;
  };
  const tokensOf = (bucket = {}) => (bucket.uncached || 0) + (bucket.cacheRead || 0) + (bucket.cacheWrite || 0) + (bucket.output || 0);
  const exact = value => Number(value || 0).toLocaleString('en-US');
  const requestsText = (count, t) => t.usageRequests.replace('{n}', exact(count));
  const breakdownRows = (bucket, t) => [
    { label: t.usageUncached, value: exact(bucket.uncached) },
    { label: t.usageCacheRead, value: exact(bucket.cacheRead) },
    ...(bucket.cacheWrite > 0 ? [{ label: t.usageCacheWrite, value: exact(bucket.cacheWrite) }] : []),
    { label: t.usageOutput, value: exact(bucket.output) },
  ];
  const tipAttr = spec => ` data-usage-tip="${escapeHtml(JSON.stringify(spec))}"`;

  function usageTotals(data = {}, today = localDay()) {
    const week = weekStart(today);
    const month = today.slice(0, 7);
    const parts = { today: emptyParts(), week: emptyParts(), month: emptyParts(), all: emptyParts() };
    if (data.undated) addParts(parts.all, data.undated);
    let since = '';
    for (const day of data.days || []) {
      addParts(parts.all, day);
      since ||= day.date;
      if (day.date > today) continue;
      if (day.date === today) addParts(parts.today, day);
      if (day.date >= week) addParts(parts.week, day);
      if (day.date.slice(0, 7) === month) addParts(parts.month, day);
    }
    return {
      today: tokensOf(parts.today),
      week: tokensOf(parts.week),
      month: tokensOf(parts.month),
      all: tokensOf(parts.all),
      requests: parts.all.requests,
      since,
      parts,
    };
  }
  // Four steps on a square-root scale, so that one heavy day does not flatten all the others.
  const heatLevel = (tokens, max) => (tokens > 0 && max > 0 ? Math.max(1, Math.ceil(Math.sqrt(tokens / max) * 4)) : 0);
  // The last weeks as columns, oldest first; the weekly view has one cell per column.
  function activityView(data = {}, { today = localDay(), scale = 'day', weeks = WEEKS } = {}) {
    const byDate = new Map((data.days || []).map(day => [day.date, day]));
    const first = addDays(weekStart(today), -7 * (weeks - 1));
    const columns = [];
    let max = 0;
    for (let week = 0; week < weeks; week++) {
      const from = addDays(first, week * 7);
      const days = Array.from({ length: 7 }, (_, offset) => {
        const date = addDays(from, offset);
        const day = byDate.get(date);
        return {
          from: date, to: date,
          tokens: tokensOf(day),
          requests: day?.requests || 0,
          uncached: day?.uncached || 0,
          cacheRead: day?.cacheRead || 0,
          cacheWrite: day?.cacheWrite || 0,
          output: day?.output || 0,
          future: date > today,
        };
      });
      const sum = key => days.reduce((total, day) => total + day[key], 0);
      const cells = scale === 'week'
        ? [{
          from, to: addDays(from, 6),
          tokens: sum('tokens'), requests: sum('requests'),
          uncached: sum('uncached'), cacheRead: sum('cacheRead'), cacheWrite: sum('cacheWrite'), output: sum('output'),
          future: false,
        }]
        : days;
      for (const cell of cells) max = Math.max(max, cell.tokens);
      // A column is labelled with a month when its week is the first to start in it.
      columns.push({ month: week > 0 && from.slice(0, 7) !== addDays(from, -7).slice(0, 7) ? from.slice(0, 7) : '', cells });
    }
    for (const column of columns) for (const cell of column.cells) cell.level = heatLevel(cell.tokens, max);
    return { scale: scale === 'week' ? 'week' : 'day', columns };
  }
  function activityHtml(data, { today = localDay(), scale = 'day', language = 'en' } = {}) {
    const t = dictionaries[language] || dictionaries.en;
    const head = `<div class="usage-head"><span class="usage-title"${tipAttr({ prose: t.usageScopeTip })}>${escapeHtml(t.usageActivity)}</span><span class="usage-seg" role="group">`
      + [['day', t.usageDaily], ['week', t.usageWeekly]].map(([value, label]) => `<button type="button" data-usage-scale="${value}" aria-pressed="${value === scale}">${escapeHtml(label)}</button>`).join('')
      + '</span></div>';
    if (!data) return head + `<div class="usage-note">${escapeHtml(t.usageLoading)}</div>`;
    // Totals are incomplete while a conversation could not be read; say so instead of hiding it.
    const unread = data.unread > 0 ? `<div class="usage-note">${escapeHtml(t.usageUnread.replace('{n}', exact(data.unread)))}</div>` : '';
    const totals = usageTotals(data, today);
    if (!totals.requests) return head + `<div class="usage-note">${escapeHtml(t.usageEmpty)}</div>` + unread;
    const view = activityView(data, { today, scale });
    const monthName = new Intl.DateTimeFormat(language, { month: 'short', timeZone: 'UTC' });
    const totalTip = (value, part, extra = '') => {
      if (value > 0) {
        return {
          title: `${exact(value)} tokens`,
          meta: requestsText(part.requests, t),
          groups: [breakdownRows(part, t)],
          ...(extra ? { notes: [extra] } : {}),
        };
      }
      return extra ? { title: '0 tokens', notes: [extra] } : { prose: '0 tokens' };
    };
    const total = (key, value, part, extra = '') => `<div class="usage-total"${tipAttr(totalTip(value, part, extra))}><span>${escapeHtml(t[key])}</span><b>${formatTokens(value)}</b></div>`;
    const span = item => (item.from === item.to ? item.from : `${item.from} – ${item.to}`);
    const cellTip = item => (item.tokens
      ? { title: span(item), meta: requestsText(item.requests, t), total: `${exact(item.tokens)} tokens`, groups: [breakdownRows(item, t)] }
      : { prose: span(item) });
    const cell = item => (item.future ? '<i class="usage-cell" data-future></i>'
      : `<i class="usage-cell" data-level="${item.level}"${tipAttr(cellTip(item))}></i>`);
    const since = [totals.since && t.usageSince.replace('{date}', totals.since), requestsText(totals.requests, t)].filter(Boolean).join(' · ');
    return head
      + `<div class="usage-totals">${total('usageToday', totals.today, totals.parts.today)}${total('usageThisWeek', totals.week, totals.parts.week)}${total('usageThisMonth', totals.month, totals.parts.month)}${total('usageAllTime', totals.all, totals.parts.all, t.usageAllTimeNote)}</div>`
      + `<div class="usage-heat" data-scale="${view.scale}" role="img" aria-label="${escapeHtml(t.usageActivity)}">`
      + view.columns.map(column => `<div class="usage-heat-col">${column.month ? `<span class="usage-heat-month">${escapeHtml(monthName.format(toDate(column.month + '-01')))}</span>` : ''}${column.cells.map(cell).join('')}</div>`).join('')
      + '</div>'
      + `<div class="usage-foot"><span>${escapeHtml(since)}</span><span class="usage-legend">${escapeHtml(t.usageLess)}${[0, 1, 2, 3, 4].map(level => `<i class="usage-cell" data-level="${level}"></i>`).join('')}${escapeHtml(t.usageMore)}</span></div>`
      + unread;
  }

  const PALETTE = ['#388bfd', '#e86a24', '#00b386', '#d4940a', '#a371f7', '#e06c75'];
  const SPANS = { day: 14, week: 12, month: 12 };
  const TIER_LABEL = { off: 'Off', minimal: 'Minimal', low: 'Low', medium: 'Medium', high: 'High', xhigh: 'XHigh', extra: 'Extra', max: 'Max', thinking: 'Thinking' };
  const PAREN_TIER_RE = /^(.*?)\s*\((?:thinking[\s,/-]+)?(off|minimal|low|medium|high|xhigh|extra|max)(?:\s+thinking)?\)$/i;
  const PAREN_THINK_RE = /^(.*?)\s*\((thinking)\)$/i;
  const SLUG_TIER_RE = /^([^\s()]+?)(?:-thinking)?-(off|minimal|low|medium|high|xhigh|extra|max)(?:-thinking)?$/i;
  const SLUG_THINK_RE = /^([^\s()]+)-(thinking)$/i;

  // Groups effort variants under their model family while keeping the tier for hover details.
  // Also strips trailing effort tiers from fallback response_model slugs and aligns their key
  // with display names when both appear in the history.
  function splitModelName(raw) {
    const trimmed = String(raw || '').trim().replace(/^models\//i, '').trim();
    if (!trimmed) return { key: '', family: '', tier: '', isDisplay: false };
    let family = trimmed;
    let tier = '';
    let match = PAREN_TIER_RE.exec(trimmed) || PAREN_THINK_RE.exec(trimmed);
    if (match && match[1].trim()) {
      family = match[1].trim();
      tier = TIER_LABEL[match[2].toLowerCase()] || match[2];
    } else if (!/\s/.test(trimmed)) {
      match = SLUG_TIER_RE.exec(trimmed) || SLUG_THINK_RE.exec(trimmed);
      if (match && match[1].length >= 2) {
        family = match[1];
        tier = TIER_LABEL[match[2].toLowerCase()] || match[2];
      }
    }
    const key = family.toLowerCase().replace(/[\s._-]+/g, '-');
    const isDisplay = /\s|[A-Z]/.test(family);
    return { key, family, tier, isDisplay };
  }

  const MIN_DAY = '2000-01-01';
  const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;
  const MONTH_RE = /^\d{4}-\d{2}$/;
  const addMonths = (month, count) => {
    const date = toDate(month + '-01');
    date.setUTCMonth(date.getUTCMonth() + count);
    return toDay(date).slice(0, 7);
  };
  const monthEnd = month => addDays(addMonths(month, 1) + '-01', -1);
  function clampAnchor(anchor, today = localDay()) {
    if (!DAY_RE.test(String(anchor || ''))) return today;
    if (anchor > today) return today;
    if (anchor < MIN_DAY) return MIN_DAY;
    return anchor;
  }
  function stepAnchor(anchor, period, delta, today = localDay()) {
    const unit = SPANS[period] ? period : 'day';
    const count = SPANS[unit];
    const base = clampAnchor(anchor, today);
    const dir = Number(delta) || 0;
    if (!dir) return base;
    if (unit === 'month') {
      const target = addMonths(base.slice(0, 7), count * dir);
      if (target >= today.slice(0, 7)) return today;
      const end = monthEnd(target);
      return end < MIN_DAY ? MIN_DAY : end;
    }
    const step = unit === 'week' ? 7 : 1;
    const next = addDays(base, step * count * dir);
    if (unit === 'week' && weekStart(next) >= weekStart(today)) return today;
    return clampAnchor(next, today);
  }
  // One page of bars, oldest first: 14 days, 12 weeks or 12 months, ending at `anchor` (or `shift` pages before it).
  function usagePeriods(today, period, shift = 0, anchor = null) {
    const unit = SPANS[period] ? period : 'day';
    const count = SPANS[unit];
    const effective = clampAnchor(anchor, today);
    const pageShift = Math.min(0, shift || 0);
    if (unit === 'month') {
      const last = addMonths(effective.slice(0, 7), count * pageShift);
      return Array.from({ length: count }, (_, index) => {
        const month = addMonths(last, index - count + 1);
        return { from: month + '-01', to: monthEnd(month), name: month, label: String(Number(month.slice(5))) };
      });
    }
    const step = unit === 'week' ? 7 : 1;
    const last = addDays(unit === 'week' ? weekStart(effective) : effective, step * count * pageShift);
    return Array.from({ length: count }, (_, index) => {
      const from = addDays(last, step * (index - count + 1));
      const to = addDays(from, step - 1);
      return { from, to, name: from === to ? from : `${from} – ${to}`, label: unit === 'week' ? `${Number(from.slice(5, 7))}/${Number(from.slice(8))}` : String(Number(from.slice(8))) };
    });
  }
  // Stacked bars for one page and the model families behind them. A family's colour follows its
  // all-time rank so it stays the same from page to page; families beyond the palette share the
  // last slot, while effort tiers stay available for hover details.
  function modelView(data = {}, { today = localDay(), period = 'day', shift = 0, anchor = null } = {}) {
    const unit = SPANS[period] ? period : 'day';
    const days = (data.days || []).filter(day => !(day.date > today));
    const allTime = new Map();
    const familyLabel = new Map();
    for (const day of days) {
      for (const model of day.models || []) {
        const parsed = splitModelName(model.name);
        allTime.set(parsed.key, (allTime.get(parsed.key) || 0) + tokensOf(model));
        const existing = familyLabel.get(parsed.key);
        if (!existing || (parsed.isDisplay && !existing.isDisplay) || (parsed.isDisplay === existing.isDisplay && parsed.family < existing.family)) {
          familyLabel.set(parsed.key, { name: parsed.family, isDisplay: parsed.isDisplay });
        }
      }
    }
    const ranked = [...allTime].sort(([a, x], [b, y]) => y - x || (a < b ? -1 : 1)).map(([key]) => key);
    const slotOf = new Map(ranked.map((key, index) => [key, Math.min(index, PALETTE.length)]));
    const series = [...PALETTE, 'rgba(142, 142, 147, 0.55)'].map((color, index) => {
      const key = index < PALETTE.length ? ranked[index] : null;
      return {
        key,
        name: key === null ? null : (key === undefined ? undefined : familyLabel.get(key)?.name ?? ''),
        color,
        ...emptyParts(),
        tiersMap: new Map(),
        familiesMap: new Map(),
      };
    });
    const bars = usagePeriods(today, unit, Math.min(0, shift), anchor).map(span => ({ ...span, tokens: 0, requests: 0, parts: series.map(() => 0) }));
    const pageParts = emptyParts();
    for (const day of days) {
      const bar = bars.find(span => span.from <= day.date && day.date <= span.to);
      if (!bar) continue;
      for (const model of day.models || []) {
        const parsed = splitModelName(model.name);
        const slot = slotOf.get(parsed.key);
        const tokens = tokensOf(model);
        bar.parts[slot] += tokens;
        bar.tokens += tokens;
        bar.requests += model.requests || 0;
        addParts(pageParts, model);
        const entry = series[slot];
        addParts(entry, model);
        if (slot < PALETTE.length) {
          const tierBucket = entry.tiersMap.get(parsed.tier) ?? entry.tiersMap.set(parsed.tier, emptyParts()).get(parsed.tier);
          addParts(tierBucket, model);
        } else {
          const famName = familyLabel.get(parsed.key)?.name ?? '';
          const famBucket = entry.familiesMap.get(parsed.key) ?? entry.familiesMap.set(parsed.key, { name: famName, ...emptyParts() }).get(parsed.key);
          addParts(famBucket, model);
        }
      }
    }
    const finalize = entry => {
      const tiers = [...entry.tiersMap.entries()]
        .map(([tier, bucket]) => ({ tier, tokens: tokensOf(bucket), ...bucket }))
        .filter(item => item.tokens > 0)
        .sort((a, b) => b.tokens - a.tokens || (a.tier < b.tier ? -1 : a.tier > b.tier ? 1 : 0));
      const families = [...entry.familiesMap.values()]
        .map(bucket => ({ ...bucket, tokens: tokensOf(bucket) }))
        .filter(item => item.tokens > 0)
        .sort((a, b) => b.tokens - a.tokens || (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
      return {
        key: entry.key, name: entry.name, color: entry.color,
        requests: entry.requests, uncached: entry.uncached, cacheRead: entry.cacheRead, cacheWrite: entry.cacheWrite, output: entry.output,
        tokens: tokensOf(entry),
        tiers,
        families,
      };
    };
    const [first, last] = [bars[0], bars.at(-1)];
    const [start, end] = unit === 'month' ? [first.name, last.name] : [first.from, last.to];
    const range = unit === 'month' && start.slice(0, 4) === end.slice(0, 4) && start.endsWith('-01') && end.endsWith('-12')
      ? start.slice(0, 4)
      : `${start} – ${end.slice(0, 4) === start.slice(0, 4) ? end.slice(5) : end}`;
    const finalized = series.map(finalize);
    const newer = unit === 'month'
      ? last.name < today.slice(0, 7)
      : unit === 'week'
        ? last.from < weekStart(today)
        : last.to < today;
    return {
      bars,
      series: finalized,
      max: Math.max(...bars.map(bar => bar.tokens)),
      tokens: tokensOf(pageParts),
      requests: pageParts.requests,
      parts: pageParts,
      models: finalized
        .filter(entry => entry.tokens > 0)
        .sort((a, b) => (a.name === null) - (b.name === null) || b.tokens - a.tokens),
      range,
      startDate: first.from,
      endDate: last.to,
      anchor: newer ? clampAnchor(last.to, today) : today,
      older: days.length > 0 && first.from > days[0].date,
      newer,
    };
  }
  function modelsHtml(data, { today = localDay(), period = 'day', shift = 0, anchor = null, calendarOpen = false, language = 'en', showUnread = true } = {}) {
    const unit = SPANS[period] ? period : 'day';
    const t = dictionaries[language] || dictionaries.en;
    const head = `<div class="usage-head"><span class="usage-title"${tipAttr({ prose: t.usageScopeTip })}>${escapeHtml(t.usageByModel)}</span><span class="usage-seg" role="group">`
      + [['day', t.usageDay], ['week', t.usageWeek], ['month', t.usageMonth]].map(([value, label]) => `<button type="button" data-usage-period="${value}" aria-pressed="${value === unit}">${escapeHtml(label)}</button>`).join('')
      + '</span></div>';
    const note = text => `<div class="usage-note">${escapeHtml(text)}</div>`;
    if (!data) return head + note(t.usageLoading);
    const unread = showUnread && data.unread > 0 ? note(t.usageUnread.replace('{n}', exact(data.unread))) : '';
    if (!(data.days || []).length) return head + note(t.usageEmpty) + unread;
    const view = modelView(data, { today, period: unit, shift, anchor });
    const nameOf = entry => (entry.name === null ? t.usageOtherModels : entry.name || t.usageUnknownModel);
    const step = (delta, label, enabled) => `<button type="button" data-usage-shift="${delta}" aria-label="${escapeHtml(label)}"${enabled ? '' : ' disabled'}>${delta < 0 ? '‹' : '›'}</button>`;
    // Week labels are wider than a bar, so every other one is left out.
    const stride = unit === 'week' ? 2 : 1;
    const bar = (item, index) => {
      const weight = view.max > 0 ? Math.round(item.tokens / view.max * 1000) : 0;
      const barTip = item.tokens
        ? {
          title: item.name,
          meta: requestsText(item.requests, t),
          total: `${exact(item.tokens)} tokens`,
          groups: [item.parts.map((tokens, slot) => (tokens
            ? { label: nameOf(view.series[slot]), value: exact(tokens), color: view.series[slot].color }
            : null)).filter(Boolean)],
        }
        : { prose: item.name };
      return `<div class="usage-bar"${tipAttr(barTip)}><span style="flex:${1000 - weight} 0 0"></span>`
        + (item.tokens ? `<span class="usage-bar-stack" style="flex:${weight} 0 0">${item.parts.map((tokens, slot) => (tokens ? `<i style="flex:${Math.max(1, Math.round(tokens / item.tokens * 1000))} 0 0;background:${view.series[slot].color}"></i>` : '')).join('')}</span>` : '')
        + ((view.bars.length - 1 - index) % stride === 0 ? `<span class="usage-bar-x">${escapeHtml(item.label)}</span>` : '')
        + '</div>';
    };
    const rowTip = entry => {
      const groups = [breakdownRows(entry, t)];
      if (entry.name === null && entry.families.length) {
        groups.push(entry.families.map(fam => ({
          label: fam.name || t.usageUnknownModel,
          value: `${exact(fam.tokens)} (${Math.round(fam.tokens / entry.tokens * 100)}%) · ${requestsText(fam.requests, t)}`,
        })));
      } else if (entry.tiers.some(item => item.tier)) {
        groups.push(entry.tiers.map(item => ({
          label: item.tier || t.usageDefaultTier,
          value: `${exact(item.tokens)} (${Math.round(item.tokens / entry.tokens * 100)}%) · ${requestsText(item.requests, t)}`,
        })));
      }
      return { meta: requestsText(entry.requests, t), groups };
    };
    const row = entry => `<div class="usage-model"${tipAttr(rowTip(entry))}>`
      + `<span class="usage-dot" style="background:${entry.color}"></span><span class="usage-model-name">${escapeHtml(nameOf(entry))}</span>`
      + `<span class="usage-model-share">${Math.round(entry.tokens / view.tokens * 100)}%</span><span class="usage-model-tokens">${formatTokens(entry.tokens)}</span></div>`;
    const totalTip = view.tokens > 0
      ? { title: `${exact(view.tokens)} tokens`, meta: requestsText(view.requests, t), groups: [breakdownRows(view.parts, t)] }
      : { prose: '0 tokens' };
    const rangeControl = unit === 'month'
      ? `<span class="usage-range" title="${escapeHtml(view.range)}">${escapeHtml(view.range)}</span>`
      : `<button type="button" class="usage-range" data-usage-calendar-toggle aria-haspopup="dialog" aria-expanded="${calendarOpen ? 'true' : 'false'}" title="${escapeHtml(`${t.usagePickDate} · ${view.range}`)}"><span class="usage-range-text">${escapeHtml(view.range)}</span><span class="usage-range-caret" aria-hidden="true">▾</span></button>`;
    return head
      + `<div class="usage-nav">${step(-1, t.usageOlder, view.older)}${rangeControl}${step(1, t.usageNewer, view.newer)}`
      + `<span class="usage-nav-total"${tipAttr(totalTip)}>${formatTokens(view.tokens)} · ${escapeHtml(requestsText(view.requests, t))}</span></div>`
      + `<div class="usage-bars" role="img" aria-label="${escapeHtml(t.usageByModel)}">${view.bars.map(bar).join('')}</div>`
      + (view.models.length ? `<div class="usage-models">${view.models.map(row).join('')}</div>` : note(t.usageNoneInRange))
      + unread;
  }
  function calendarHtml(data, { today = localDay(), period = 'day', anchor = null, cursor = null, language = 'en' } = {}) {
    const unit = SPANS[period] ? period : 'day';
    if (unit === 'month') return '';
    const t = dictionaries[language] || dictionaries.en;
    const effective = clampAnchor(anchor, today);
    const bars = usagePeriods(today, unit, 0, effective);
    const [first, last] = [bars[0], bars.at(-1)];
    const isLatest = unit === 'week' ? last.from >= weekStart(today) : last.to >= today;
    const activeDays = new Set();
    const activeMonths = new Set();
    let earliestDay = '';
    for (const day of data?.days || []) {
      if (!day?.date || day.date > today) continue;
      if (!earliestDay || day.date < earliestDay) earliestDay = day.date;
      if (tokensOf(day) <= 0) continue;
      activeDays.add(day.date);
      activeMonths.add(day.date.slice(0, 7));
    }
    const footer = `<div class="usage-cal-foot"><span class="usage-cal-legend"><i class="usage-cal-dot" aria-hidden="true"></i>${escapeHtml(t.usageHasData)}</span>`
      + `<button type="button" class="usage-cal-today" data-usage-cal-today${isLatest ? ' disabled' : ''}>${escapeHtml(t.usageJumpLatest)}</button></div>`;
    if (unit === 'week') {
      const maxYear = Number(today.slice(0, 4));
      const minYear = Math.min(maxYear, Number((earliestDay || MIN_DAY).slice(0, 4)));
      const rawYear = Number(String(cursor || effective.slice(0, 4)).slice(0, 4));
      const year = Math.max(minYear, Math.min(maxYear, Number.isFinite(rawYear) ? rawYear : maxYear));
      const monthFmt = new Intl.DateTimeFormat(language, { month: 'short', timeZone: 'UTC' });
      const head = `<div class="usage-cal-head">`
        + `<button type="button" class="usage-cal-nav" data-usage-cal-nav="-1" aria-label="${escapeHtml(t.usagePrevYear)}"${year <= minYear ? ' disabled' : ''}>‹</button>`
        + `<span class="usage-cal-title">${year}</span>`
        + `<button type="button" class="usage-cal-nav" data-usage-cal-nav="1" aria-label="${escapeHtml(t.usageNextYear)}"${year >= maxYear ? ' disabled' : ''}>›</button>`
        + `</div>`;
      const rangeStartYm = first.from.slice(0, 7);
      const rangeEndYm = last.to.slice(0, 7);
      const selectedYm = effective.slice(0, 7);
      const cells = Array.from({ length: 12 }, (_, index) => {
        const ym = `${year}-${pad(index + 1)}`;
        const future = ym > today.slice(0, 7);
        const inRange = ym >= rangeStartYm && ym <= rangeEndYm;
        const selected = ym === selectedYm;
        const isCurrent = ym === today.slice(0, 7);
        const hasData = activeMonths.has(ym);
        const pick = isCurrent ? today : monthEnd(ym);
        const label = monthFmt.format(toDate(ym + '-01'));
        return `<button type="button" class="usage-cal-cell usage-cal-month" data-usage-cal-pick="${pick}"`
          + `${inRange ? ' data-in-range' : ''}${selected ? ' data-selected' : ''}${isCurrent ? ' data-today' : ''}${hasData ? ' data-has-data' : ''}${future ? ' disabled' : ''}>`
          + `<span>${escapeHtml(label)}</span>${hasData ? '<i class="usage-cal-dot" aria-hidden="true"></i>' : ''}</button>`;
      }).join('');
      return head + `<div class="usage-cal-months">${cells}</div>` + footer;
    }
    const maxYm = today.slice(0, 7);
    const minYm = earliestDay ? (earliestDay.slice(0, 7) < maxYm ? earliestDay.slice(0, 7) : maxYm) : MIN_DAY.slice(0, 7);
    let ym = MONTH_RE.test(String(cursor || '')) ? String(cursor) : effective.slice(0, 7);
    if (ym > maxYm) ym = maxYm;
    if (ym < minYm) ym = minYm;
    const titleFmt = new Intl.DateTimeFormat(language, { year: 'numeric', month: 'short', timeZone: 'UTC' });
    const head = `<div class="usage-cal-head">`
      + `<button type="button" class="usage-cal-nav" data-usage-cal-nav="-1" aria-label="${escapeHtml(t.usagePrevMonth)}"${ym <= minYm ? ' disabled' : ''}>‹</button>`
      + `<span class="usage-cal-title">${escapeHtml(titleFmt.format(toDate(ym + '-01')))}</span>`
      + `<button type="button" class="usage-cal-nav" data-usage-cal-nav="1" aria-label="${escapeHtml(t.usageNextMonth)}"${ym >= maxYm ? ' disabled' : ''}>›</button>`
      + `</div>`;
    const weekdays = `<div class="usage-cal-weekdays">${t.usageWeekdays.map(label => `<span>${escapeHtml(label)}</span>`).join('')}</div>`;
    const gridStart = weekStart(ym + '-01');
    const lastOfMonth = monthEnd(ym);
    const totalDays = Math.round((toDate(lastOfMonth) - toDate(gridStart)) / 86_400_000) + 1;
    const cellCount = Math.ceil(totalDays / 7) * 7;
    const cells = Array.from({ length: cellCount }, (_, index) => {
      const date = addDays(gridStart, index);
      const outside = date.slice(0, 7) !== ym;
      const future = date > today;
      const inRange = date >= first.from && date <= last.to;
      const selected = date === effective;
      const isToday = date === today;
      const hasData = activeDays.has(date);
      return `<button type="button" class="usage-cal-cell" data-usage-cal-pick="${date}"`
        + `${outside ? ' data-outside' : ''}${inRange ? ' data-in-range' : ''}${selected ? ' data-selected' : ''}${isToday ? ' data-today' : ''}${hasData ? ' data-has-data' : ''}${future ? ' disabled' : ''}>`
        + `<span>${Number(date.slice(8))}</span>${hasData ? '<i class="usage-cal-dot" aria-hidden="true"></i>' : ''}</button>`;
    }).join('');
    return head + weekdays + `<div class="usage-cal-days">${cells}</div>` + footer;
  }
  const SAFE_COLOR_RE = /^(?:#[0-9a-f]{3,8}|rgba?\([\d.,\s%]+\))$/i;
  function parseTooltipSpec(input) {
    if (!input) return null;
    if (typeof input === 'object') return input;
    const raw = String(input).trim();
    if (!raw) return null;
    if (raw.startsWith('{')) {
      try {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) return parsed;
      } catch {}
    }
    return { prose: raw };
  }
  function tooltipHtml(input) {
    const spec = parseTooltipSpec(input);
    if (!spec) return '';
    const chunks = [];
    const renderRows = rows => `<div class="usage-tip-rows">${rows.map(row => {
      const color = row?.color && SAFE_COLOR_RE.test(String(row.color).trim()) ? String(row.color).trim() : '';
      return `<div class="usage-tip-row"><span class="usage-tip-k">${color ? `<i class="usage-tip-dot" style="background:${color}"></i>` : ''}${escapeHtml(row?.label ?? '')}</span><span class="usage-tip-v">${escapeHtml(row?.value ?? '')}</span></div>`;
    }).join('')}</div>`;
    const groups = Array.isArray(spec.groups) ? spec.groups.filter(g => Array.isArray(g) && g.length) : [];
    const notes = Array.isArray(spec.notes) ? spec.notes.filter(Boolean) : [];
    if (spec.prose && !spec.title && !spec.meta && !spec.total && !groups.length && !notes.length) {
      return `<div class="usage-tip-prose">${escapeHtml(spec.prose)}</div>`;
    }
    if (spec.title || spec.meta) {
      chunks.push(`<div class="usage-tip-head">${spec.title ? `<span class="usage-tip-title">${escapeHtml(spec.title)}</span>` : ''}${spec.meta ? `<span class="usage-tip-meta">${escapeHtml(spec.meta)}</span>` : ''}</div>`);
    }
    if (spec.total) chunks.push(`<div class="usage-tip-total">${escapeHtml(spec.total)}</div>`);
    if (spec.prose) chunks.push(`<div class="usage-tip-prose">${escapeHtml(spec.prose)}</div>`);
    for (const group of groups) chunks.push(renderRows(group));
    for (const note of notes) chunks.push(`<div class="usage-tip-foot">${escapeHtml(note)}</div>`);
    return chunks.join('');
  }
  return { dictionaries, localDay, addMonths, stepAnchor, usageTotals, activityView, activityHtml, splitModelName, modelView, modelsHtml, calendarHtml, tooltipHtml };
}

const QUOTA_BASE_INTERVAL_MS = 60_000;
const QUOTA_JITTER_MS = 15_000;
const QUOTA_MIN_INTERVAL_MS = 30_000;
const QUOTA_FOCUS_COOLDOWN_MS = 30_000;
const QUOTA_DEBOUNCE_MS = 1_000;
const QUOTA_COMPLETION_DELAY_MIN_MS = 1_500;
const QUOTA_COMPLETION_DELAY_MAX_MS = 2_500;
const QUOTA_RATE_LIMIT_BACKOFF_MS = 15 * 60_000;
const QUOTA_ERROR_BACKOFF_STEPS_MS = Object.freeze([2 * 60_000, 5 * 60_000, 10 * 60_000]);

// Self-contained so buildRuntimeBundle can serialize it into renderer contexts.
function classifyQuotaFailure(input = {}) {
  const status = Number(input?.status || input?.error?.status || input?.error?.httpStatus || 0);
  if (status === 403 || status === 429) return 'rate_limited';
  const rawCode = String(
    input?.body?.code ?? input?.body?.error?.code ?? input?.body?.error?.status ??
    input?.error?.code ?? input?.error?.rawCode ?? ''
  ).toLowerCase();
  if (rawCode === 'permission_denied' || rawCode === 'resource_exhausted' || rawCode === '403' || rawCode === '429') {
    return 'rate_limited';
  }
  const message = String(
    input?.body?.message ?? input?.body?.error?.message ?? input?.error?.message ?? ''
  );
  if (/\b(?:403|429)\b|permission_denied|resource_exhausted|too many requests|rate.?limit/i.test(message)) {
    return 'rate_limited';
  }
  return 'transient';
}

// Self-contained recursive-setTimeout quota scheduler shared by Node sidecar and IDE renderer.
// Guarantees:
// - Never uses setInterval; computes 60s +/- 15s (clamped >= 30s) per cycle.
// - Cancels pending timers immediately when inactive (hidden/blurred); schedules nothing while inactive.
// - Focus/visible return triggers 1 fetch if >= 30s since last success, otherwise resumes fallback timer.
// - Single in-flight lock; 1s debounce on rapid triggers; 1.5s-2.5s delay on completion hooks.
// - 403/429 pauses automatic polling for 15m (manual refresh can recover); transient errors back off 2m -> 5m -> 10m.
function createQuotaScheduler(options = {}) {
  const fetcher = options.fetcher;
  const now = options.now || Date.now;
  const random = options.random || Math.random;
  const setTimer = options.setTimer || ((fn, ms) => setTimeout(fn, ms));
  const clearTimer = options.clearTimer || (id => clearTimeout(id));
  const minIntervalMs = Math.max(30_000, Number(options.minIntervalMs) || 30_000);
  const baseIntervalMs = Math.max(minIntervalMs, Number(options.baseIntervalMs) || 60_000);
  const jitterMs = Math.max(0, Math.min(baseIntervalMs - minIntervalMs, Number.isFinite(options.jitterMs) ? options.jitterMs : 15_000));
  const focusCooldownMs = Math.max(0, Number.isFinite(options.focusCooldownMs) ? options.focusCooldownMs : 30_000);
  const debounceMs = Math.max(0, Number.isFinite(options.debounceMs) ? options.debounceMs : 1_000);
  const completionDelayMinMs = Math.max(0, Number.isFinite(options.completionDelayMinMs) ? options.completionDelayMinMs : 1_500);
  const completionDelayMaxMs = Math.max(completionDelayMinMs, Number.isFinite(options.completionDelayMaxMs) ? options.completionDelayMaxMs : 2_500);
  const rateLimitBackoffMs = Math.max(minIntervalMs, Number(options.rateLimitBackoffMs) || 15 * 60_000);
  const errorBackoffStepsMs = Array.isArray(options.errorBackoffStepsMs) && options.errorBackoffStepsMs.length > 0
    ? options.errorBackoffStepsMs
    : [2 * 60_000, 5 * 60_000, 10 * 60_000];
  const onUpdate = typeof options.onUpdate === 'function' ? options.onUpdate : null;

  let disposed = false;
  let active = Boolean(options.initialActive);
  let inFlight = null;
  let pollTimer = null;
  let triggerTimer = null;
  let lastSuccessAt = 0;
  let lastManualAt = 0;
  let nextDueAt = 0;
  let consecutiveErrors = 0;
  let pausedUntil = 0;
  let pausedReason = null;

  const sampleFallbackDelay = () => {
    const r = Math.min(1, Math.max(0, Number(random()) || 0));
    const offset = (r * 2 - 1) * jitterMs;
    return Math.max(minIntervalMs, Math.round(baseIntervalMs + offset));
  };

  const sampleCompletionDelay = () => {
    const r = Math.min(1, Math.max(0, Number(random()) || 0));
    return Math.round(completionDelayMinMs + r * (completionDelayMaxMs - completionDelayMinMs));
  };

  const clearPollTimer = () => {
    if (pollTimer !== null) {
      clearTimer(pollTimer);
      pollTimer = null;
    }
  };

  const clearTriggerTimer = () => {
    if (triggerTimer !== null) {
      clearTimer(triggerTimer);
      triggerTimer = null;
    }
  };

  const clearAllTimers = () => {
    clearPollTimer();
    clearTriggerTimer();
  };

  const isPaused = () => pausedUntil > now();

  const emitUpdate = () => {
    if (onUpdate) {
      try { onUpdate(getState()); } catch {}
    }
  };

  const scheduleFallback = (overrideDelayMs = null) => {
    clearPollTimer();
    if (disposed || !active) return;
    if (isPaused()) {
      // During 403/429 pause, do not poll; re-check only after pause expires.
      const waitMs = Math.max(1_000, pausedUntil - now());
      nextDueAt = now() + waitMs;
      pollTimer = setTimer(() => {
        pollTimer = null;
        if (disposed || !active) return;
        if (isPaused()) {
          scheduleFallback();
          return;
        }
        pausedUntil = 0;
        pausedReason = null;
        emitUpdate();
        void executeFetch('pause-expired');
      }, waitMs);
      if (typeof pollTimer?.unref === 'function') pollTimer.unref();
      return;
    }
    const delayMs = Number.isFinite(overrideDelayMs) && overrideDelayMs >= 0
      ? Math.round(overrideDelayMs)
      : sampleFallbackDelay();
    nextDueAt = now() + delayMs;
    pollTimer = setTimer(() => {
      pollTimer = null;
      if (disposed || !active || isPaused()) return;
      void executeFetch('fallback');
    }, delayMs);
    if (typeof pollTimer?.unref === 'function') pollTimer.unref();
  };

  const executeFetch = async (reason = 'manual', { force = false } = {}) => {
    if (disposed) return null;
    if (!force && !active) return null;
    if (!force && isPaused()) return null;
    if (inFlight) return inFlight;

    clearPollTimer();
    clearTriggerTimer();

    const run = (async () => {
      let result;
      try {
        result = await fetcher({ reason, force });
      } catch (error) {
        result = { ok: false, kind: classifyQuotaFailure({ error }), error };
      }
      if (disposed) return result;

      const ts = now();
      if (result && result.ok) {
        lastSuccessAt = ts;
        consecutiveErrors = 0;
        pausedUntil = 0;
        pausedReason = null;
        const nextDelay = sampleFallbackDelay();
        nextDueAt = ts + nextDelay;
        if (active) scheduleFallback(nextDelay);
        emitUpdate();
        return result;
      }

      const kind = result?.kind || classifyQuotaFailure(result);
      if (kind === 'rate_limited') {
        pausedUntil = ts + rateLimitBackoffMs;
        pausedReason = 'rate_limited';
        nextDueAt = pausedUntil;
        consecutiveErrors += 1;
        if (active) scheduleFallback();
        emitUpdate();
        return result;
      }

      consecutiveErrors += 1;
      const stepIdx = Math.min(consecutiveErrors - 1, errorBackoffStepsMs.length - 1);
      const backoffMs = errorBackoffStepsMs[stepIdx];
      nextDueAt = ts + backoffMs;
      if (active) scheduleFallback(backoffMs);
      emitUpdate();
      return result;
    })();

    inFlight = run;
    try {
      return await run;
    } finally {
      if (inFlight === run) inFlight = null;
    }
  };

  const setActive = (nextActive) => {
    const flag = Boolean(nextActive);
    if (disposed || flag === active) return;
    active = flag;
    if (!active) {
      clearAllTimers();
      return;
    }
    // Became active (focused/visible).
    if (isPaused()) {
      scheduleFallback();
      return;
    }
    const ts = now();
    if (pausedUntil > 0 && pausedUntil <= ts) {
      pausedUntil = 0;
      pausedReason = null;
      emitUpdate();
    }
    if (consecutiveErrors > 0 && nextDueAt > ts) {
      scheduleFallback(nextDueAt - ts);
      return;
    }
    if (lastSuccessAt === 0 || ts - lastSuccessAt >= focusCooldownMs) {
      void executeFetch('focus');
      return;
    }
    const remaining = nextDueAt > ts ? nextDueAt - ts : sampleFallbackDelay();
    scheduleFallback(Math.min(remaining, baseIntervalMs + jitterMs));
  };

  const scheduleDebounced = (delayMs, reason, { force = false } = {}) => {
    if (disposed) return;
    if (!force && (!active || isPaused())) return;
    clearTriggerTimer();
    triggerTimer = setTimer(() => {
      triggerTimer = null;
      if (disposed) return;
      if (!force && (!active || isPaused())) return;
      void executeFetch(reason, { force });
    }, Math.max(0, Math.round(delayMs)));
    if (typeof triggerTimer?.unref === 'function') triggerTimer.unref();
  };

  const notifyCompletion = () => {
    if (disposed || !active || isPaused()) return;
    scheduleDebounced(sampleCompletionDelay(), 'completion');
  };

  const requestManualRefresh = () => {
    if (disposed) return;
    const ts = now();
    // Manual refresh explicitly clears a 403/429 pause so the user has a recovery path.
    if (pausedUntil > 0) {
      pausedUntil = 0;
      pausedReason = null;
      consecutiveErrors = 0;
      emitUpdate();
    }
    if (inFlight) return;
    const elapsed = ts - lastManualAt;
    if (debounceMs > 0 && lastManualAt > 0 && elapsed < debounceMs) {
      scheduleDebounced(debounceMs - elapsed, 'manual', { force: true });
      return;
    }
    lastManualAt = ts;
    void executeFetch('manual', { force: true });
  };

  const getState = () => ({
    active,
    disposed,
    inFlight: Boolean(inFlight),
    lastSuccessAt,
    nextDueAt,
    consecutiveErrors,
    paused: isPaused(),
    pausedUntil: isPaused() ? pausedUntil : 0,
    pausedReason: isPaused() ? pausedReason : null,
  });

  const dispose = () => {
    if (disposed) return;
    disposed = true;
    active = false;
    clearAllTimers();
  };

  if (active) {
    void executeFetch('init');
  }

  return {
    setActive,
    notifyCompletion,
    requestManualRefresh,
    refreshNow: (opts = {}) => executeFetch(opts.reason || 'direct', { force: Boolean(opts.force) }),
    getState,
    dispose,
  };
}

  var __presentation = createPresentation(createTurnPresentation);
  if (!root.__agyCapsulePresentation || root.__agyCapsulePresentation.version !== __presentation.version) {
    root.__agyCapsulePresentation = __presentation;
  }
  var escapeHtml = __presentation.escapeHtml;
  var appearance = __presentation.appearance;
  var cacheView = __presentation.cacheView;
  var contextBreakdown = __presentation.contextBreakdown;
  var quotaView = __presentation.quotaView;
  var quotaStaleNote = __presentation.quotaStaleNote;
  var makeRingSvg = __presentation.makeRingSvg;

  function getEffortBarCss() {
    if (root && root.__dsCapsuleEffortBar && typeof root.__dsCapsuleEffortBar.EFFORT_BAR_CSS === 'string') {
      return root.__dsCapsuleEffortBar.EFFORT_BAR_CSS;
    }
    return '';
  }

  function getAgentEntryCss() {
    if (root && root.__dsCapsuleModelPicker && typeof root.__dsCapsuleModelPicker.AGENT_ENTRY_CSS === 'string') {
      return root.__dsCapsuleModelPicker.AGENT_ENTRY_CSS;
    }
    return '';
  }

  var EFFORT_BAR_CSS = getEffortBarCss();
  var AGENT_ENTRY_CSS = getAgentEntryCss();

  function effortEffects() {
    if (root && root.__dsCapsuleEffortBar && typeof root.__dsCapsuleEffortBar.effortEffects === 'function') {
      return root.__dsCapsuleEffortBar.effortEffects();
    }
    return {
      readSettings: function () { return {}; },
      writeSettings: function () { return {}; },
      onSettingsChange: function () { return function () {}; },
      applySidecarPrefs: function () { return false; },
      valueColorFor: function () { return '#6b94bf'; }
    };
  }

  function syncModelPicker(shadowRoot, footer, prefsOrEnabled, labels, findFooterLeftFn, settingsLabels) {
    if (root && root.__dsCapsuleModelPicker && typeof root.__dsCapsuleModelPicker.syncModelPicker === 'function') {
      return root.__dsCapsuleModelPicker.syncModelPicker(shadowRoot, footer, prefsOrEnabled, labels, findFooterLeftFn, settingsLabels);
    }
    return undefined;
  }

  function resetHeader(s, language, esc, now) {
    if (!s) return '';
    var en = language === 'en';
    var tw = language === 'zh-TW';
    var tr = function (cn, traditional, english) { return en ? english : tw ? traditional : cn; };
    var tsNow = Number.isFinite(now) ? now : Date.now();
    var locale = en ? 'en-US' : tw ? 'zh-TW' : 'zh-CN';
    var hintActive = !s.scheduled && s.until > tsNow;
    var timestamp = hintActive ? s.observed : s.at;
    if (!s.scheduled && !hintActive && !s.at) return '';
    var stamp = timestamp ? new Date(timestamp).toLocaleString(locale) : '';
    var mins = Math.max(1, Math.floor((tsNow - (timestamp || tsNow)) / 60000));
    var amount = mins >= 1440 ? Math.floor(mins / 1440) : mins >= 60 ? Math.floor(mins / 60) : mins;
    var unit = mins >= 1440 ? tr('天', '天', 'd') : mins >= 60 ? tr('小时', '小時', 'h') : tr('分钟', '分鐘', 'm');
    var age = en ? amount + unit + ' ago' : amount + ' ' + unit + '前';
    var label = '';
    if (s.scheduled) {
      var date = new Date(s.scheduled);
      var time = date.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
      label = s.waiting || s.scheduled <= tsNow
        ? tr('预告时间已到，暂无后续', '預告時間已到，暫無後續', 'Scheduled time reached')
        : (en ? 'Reset expected ' + time : tr('预计 ', '預計 ', '') + time + tr(' 重置', ' 重設', ''));
    } else if (hintActive) {
      label = tr('社区推测', '社群推測', 'Community speculation') + ' · ' + age;
    } else if (mins < 1440) {
      label = s.all ? tr('全员重置', '全員重設', 'Reset for everyone') : tr('已宣布重置', '已宣布重設', 'Reset announced');
    } else {
      label = en ? 'Reset ' + age : age + tr('重置', '重設', '');
    }
    var safeEsc = typeof esc === 'function' ? esc : escapeHtml;
    return '<div class="dk-reset-news"><span title="' + safeEsc(stamp) + '">' + safeEsc(label) + '</span></div>';
  }

function findMainFooters(allowHidden = false) {
  const items = [];
  const nonMain = '[data-side-panel-composer], [data-testid="side-question-tab-content"], [data-testid="subagent-tab-composer"], [data-testid="voice-dock-composer"]';
  for (const el of document.querySelectorAll('.agy-composer-footer > div:first-child')) {
    if (el.closest(nonMain)) continue;
    const view = el.closest('[data-testid="conversation-view"]');
    // New-conversation surfaces have the host's input and media scope, but
    // no conversation-view until the conversation starts.
    if (!view && !el.closest('[data-testid="agent-input-box"]')?.closest('[data-media-drop-scope]')) continue;
    if (!allowHidden) {
      // Mount during the host's first fade-in frame, but skip parked transparent panes.
      if (!el.checkVisibility({ opacityProperty: !el.closest('.animate-fade-in'), visibilityProperty: true })) continue;
      const r = el.getBoundingClientRect();
      if (Math.min(r.bottom, innerHeight) <= Math.max(r.top, 0) ||
          Math.min(r.right, innerWidth) <= Math.max(r.left, 0)) continue;
    }
    const pane = view?.closest('[data-pane-id]') || el.closest('[data-pane-id]') || null;
    items.push({ footer: el, view: view || null, pane, hasView: Boolean(view), focused: !(pane && pane.hasAttribute('data-pane-unfocused')) });
  }
  if (!items.length) return [];
  const hasExplicitFocus = items.some(item => item.pane && !item.pane.hasAttribute('data-pane-unfocused'));
  let primaryIdx = hasExplicitFocus
    ? items.findIndex(item => item.pane && !item.pane.hasAttribute('data-pane-unfocused'))
    : items.findIndex(item => item.hasView);
  if (primaryIdx < 0) primaryIdx = 0;
  return items.map((item, idx) => ({ ...item, primary: idx === primaryIdx }));
}

function findFooterLeft(targetFooter = null) {
  const entries = findMainFooters();
  if (targetFooter) return entries.some(item => item.footer === targetFooter) ? targetFooter : null;
  return (entries.find(item => item.primary) || entries[0])?.footer ?? null;
}

function conversationIdOf(el) {
  const id = el?.getAttribute('data-cascade-id');
  return /^[0-9a-f-]{36}$/i.test(id || '') ? id : '';
}

// A split view can have a different checkout in every pane. Read only the
// provider for the visible composer's own conversation.
function readConversationState(footer, conversationId) {
  if (!footer || !conversationId) return null;
  const key = Object.keys(footer).find(key => key.startsWith('__reactFiber$'));
  for (let fiber = key && footer[key], depth = 0; fiber && depth < 100; fiber = fiber.return, depth++) {
    const contexts = [fiber.memoizedProps?.value];
    for (let dep = fiber.dependencies?.firstContext; dep; dep = dep.next) contexts.push(dep.memoizedValue);
    for (const value of contexts) {
      const state = value?.getAgentStates?.()?.get?.(conversationId)?.provider?.getState?.();
      if (state?.conversationId === conversationId) return state;
    }
  }
  return null;
}

function readCompactionEstimate(footer, conversationId, state = readConversationState(footer, conversationId)) {
  const usage = state?.contextWindowUsage;
  if (usage?.estimatedAfterCompaction !== true) return null;
  const { estimatedTokensUsed: tokens, maxContextTokens: limit, generatorMetadataIndex } = usage;
  if (Number.isSafeInteger(tokens) && tokens > 0 && Number.isSafeInteger(limit) && limit > 0
    && Number.isSafeInteger(generatorMetadataIndex) && generatorMetadataIndex >= 0) {
    return { tokens, limit, generatorMetadataIndex };
  }
  return null;
}

function conversationFolder(state) {
  const slice = state?.trajectorySlice;
  if (!slice || slice.conversationId !== state.conversationId) return null;
  const { workspaces, workspaceUris } = slice.metadata || {};
  if (workspaces?.length > 1 || workspaceUris?.length > 1) return null;
  // The Git root and the branch recorded at conversation creation can both
  // differ from the checkout the agent is actually working in.
  const uri = workspaces?.[0]?.workspaceFolderAbsoluteUri || workspaceUris?.[0];
  return typeof uri === 'string' && uri.startsWith('file:') ? uri : null;
}

// The child transcript and the child composer share a wrapper. The composer
// wrapper survives even when the host omits the input or native model button.
function findSubagentAnchors(mainEntries, includeSideChat = false) {
  const anchors = new Map();
  const visible = el => {
    if (!el?.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return false;
    const r = el.getBoundingClientRect();
    return Math.min(r.right, innerWidth) > Math.max(r.left, 0) && Math.min(r.bottom, innerHeight) > Math.max(r.top, 0);
  };
  const add = (el, id) => { if (id && visible(el)) anchors.set(el, id); };
  const mainList = Array.isArray(mainEntries)
    ? mainEntries
    : (mainEntries ? [{ footer: mainEntries, view: mainEntries.closest('[data-testid="conversation-view"]') }] : []);
  const mainViews = new Set(mainList.map(item => item.view).filter(Boolean));
  const mainIds = new Set(mainList.map(item => conversationIdOf(item.view)).filter(Boolean));
  // Side chat tabs host a full (non-subagent) conversation with the same
  // transcript + composer sibling layout as subagent tabs.
  const transcripts = '[data-testid="subagent-tab-conversation"][data-cascade-id]'
    + (includeSideChat ? ', [data-testid="side-question-tab-conversation"][data-cascade-id]' : '');
  for (const transcript of document.querySelectorAll(transcripts)) {
    const composer = transcript.nextElementSibling;
    const id = conversationIdOf(transcript);
    const sideChat = transcript.matches('[data-testid="side-question-tab-conversation"]');
    if (id && !(sideChat && mainIds.has(id)) && composer?.matches('[data-testid="subagent-tab-composer"], [data-testid="side-question-tab-composer"]') && visible(transcript)) {
      // The wrapper can have zero height before we add the strip.
      if (composer.checkVisibility({ opacityProperty: true, visibilityProperty: true })) anchors.set(composer, id);
    }
  }
  for (const el of document.querySelectorAll('[data-testid="conversation-view"][data-cascade-id]')) {
    if (!mainViews.has(el)) add(el, conversationIdOf(el));
  }
  return anchors;
}

function pageMount(d, childAnchor = null, mainOptions = null) {
  if (window.__deckOwnerTs && d.instanceTs && d.instanceTs < window.__deckOwnerTs) {
    return 'superseded';
  }
  if (d.instanceTs) {
    window.__deckOwnerTs = d.instanceTs;
  }
  const footerLeft = childAnchor || mainOptions?.footer || findFooterLeft();
  if (!footerLeft) {
    if (!childAnchor && !mainOptions) window.__agyCapsuleCleanup?.();
    return 'no-footer';
  }
  const isMain = !childAnchor;
  const isPrimary = isMain && (mainOptions ? mainOptions.primary !== false : true);
  const childSidebar = childAnchor?.matches('[data-testid="subagent-tab-composer"], [data-testid="side-question-tab-composer"]');
  // Side chat: sit inside the native footer next to the model button, like the main composer.
  const sideAnchor = !!childAnchor?.matches('[data-testid="side-question-tab-composer"]');
  const sideFooter = sideAnchor ? childAnchor.querySelector('.agy-composer-footer > div:first-child') : null;
  const presentation = globalThis.__agyCapsulePresentation;

  const clearFooterLayout = (node) => {
    node._turboTarget?.removeAttribute('data-deck-turbo-collapsed');
    const footer = childAnchor ? null : node._observedFooterLeft || node.closest('.agy-composer-footer > div:first-child');
    if (!footer) return;
    const classes = ['dk-fl-squeezed', 'dk-model-squeezed', 'dk-model-squeezed-hard', 'dk-squeeze-box', 'dk-squeeze-item'];
    for (const element of [footer, ...footer.querySelectorAll(classes.map(c => '.' + c).join(','))]) element.classList.remove(...classes);
  };
  const release = (node) => {
    if (!node) return;
    document.removeEventListener('click', node._onOutsideClick, true);
    document.removeEventListener('keydown', node._onEscape);
    if (node._onResize) window.removeEventListener('resize', node._onResize);
    node._modelPicker?.dispose();
    node._modelObserver?.disconnect();
    node._resizeObserver?.disconnect();
    if (node._layoutRaf) cancelAnimationFrame(node._layoutRaf);
    node._layoutRaf = 0;
    if (node._usageState?.tipTimer) { clearTimeout(node._usageState.tipTimer); node._usageState.tipTimer = null; }
    clearFooterLayout(node);
  };
  // A late legacy injector may recreate its light-DOM strip after migration.
  // Remove it on every pass, not only when initializing the shadow host.
  const legacy = document.getElementById('deck-metrics-strip');
  if (legacy && isMain) { release(legacy); legacy.remove(); }
  let host = childAnchor
    ? childAnchor.querySelector(sideAnchor ? '[data-agy-capsule-subagent]' : ':scope > [data-agy-capsule-subagent]')
    : (mainOptions ? footerLeft.querySelector(':scope > [data-agy-capsule-main]') : (footerLeft.querySelector(':scope > [data-agy-capsule-main]') || document.getElementById('agy-capsule-host')));
  let root = host?.shadowRoot?.getElementById('deck-metrics-strip');
  if (!root) {
    if (isMain && !mainOptions) window.__agyCapsuleCleanup?.();
    host?.remove();
    host = document.createElement('div');
    if (childAnchor) {
      host.setAttribute('data-agy-capsule-subagent', '');
      host.style.cssText = 'display:block;align-self:center;width:100%;max-width:100%;box-sizing:border-box;flex:none;position:sticky;bottom:0;z-index:2';
    } else {
      host.setAttribute('data-agy-capsule-main', '');
      host.style.display = 'contents';
    }
    const shadow = host.attachShadow({ mode: 'open' });
    root = document.createElement('div');
    root.id = 'deck-metrics-strip';
    shadow.appendChild(root);
  }
  if (isMain) {
    if (!host.hasAttribute('data-agy-capsule-main')) host.setAttribute('data-agy-capsule-main', '');
    if (isPrimary) {
      for (const other of document.querySelectorAll('#agy-capsule-host')) {
        if (other !== host) other.removeAttribute('id');
      }
      if (host.id !== 'agy-capsule-host') host.id = 'agy-capsule-host';
    } else if (host.id === 'agy-capsule-host') {
      host.removeAttribute('id');
    }
  }
  // The capsule localizes this shadow tree itself, independently of the host.
  if (host.getAttribute('translate') !== 'no') host.setAttribute('translate', 'no');

  // Upgrade or initialize DOM structure in-place
  if (root.getAttribute('data-deck-ver') !== '157') {
    release(root);
    root._pinnedGroup = null;
    root.removeAttribute('data-pinned');
    root.setAttribute('data-deck-ver', '157');
    root._speedActivity = null;
    root._motionPrev = null;
    root.style.cssText = [
      'display: inline-flex',
      'align-items: center',
      'flex-shrink: 0',
      'gap: 0px',
      'margin-left: 6px',
      'margin-right: 6px',
      'font-size: 12.5px',
      // Match Noto Sans SC / Source Han Sans by default, with local-only cross-platform fallbacks.
      'font-family: var(--agy-font-family, "Noto Sans SC", "Source Han Sans CN", "思源黑体 CN", "Source Han Sans SC", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", "Microsoft YaHei UI", "Microsoft YaHei", "PingFang SC", Arial, sans-serif)',
      'font-weight: 400',
      'font-variation-settings: normal',
      'font-variant-ligatures: normal',
      'line-height: normal',
      'color: var(--secondary-foreground, var(--foreground, #3f3f46))',
      'user-select: none',
      'position: relative',
      '-webkit-font-smoothing: antialiased',
    ].join(';');

    root.innerHTML = `
      <style>
        #deck-metrics-strip button.dk-pill[data-el="modelPicker"],
        .dk-model-options,
        .dk-model-sub,
        .dk-model-tiers,
        .dk-model-tip {
          font-family: "Google Sans Flex", "Google Sans", "Noto Sans SC", "Source Han Sans CN", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
          font-size: 12px; font-weight: 350; line-height: 16px;
          font-variation-settings: "ROND" 0, "slnt" 0, "wdth" 92;
          -webkit-font-smoothing: auto;
        }
        #deck-metrics-strip button.dk-pill[data-el="modelPicker"] {
          display: inline-flex; align-items: center; gap: 4px;
          max-width: 18em; padding: 3px 4px 3px 6px; margin-right: 6px; border-radius: 6px;
          cursor: pointer; white-space: nowrap;
          color: var(--secondary-foreground, var(--foreground, inherit));
        }
        #deck-metrics-strip button.dk-pill[data-el="modelPicker"] .dk-mp-text {
          min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
        }
        #deck-metrics-strip button.dk-pill[data-el="modelPicker"] .dk-mp-name { color: inherit; }
        #deck-metrics-strip button.dk-pill[data-el="modelPicker"] .dk-mp-effort { color: inherit; opacity: 0.7; font-weight: 350; }
        #deck-metrics-strip button.dk-pill[data-el="modelPicker"] .dk-mp-orch-ico { width: 13px; height: 13px; flex-shrink: 0; display: block; opacity: 0.68; }
        #deck-metrics-strip button.dk-pill[data-el="modelPicker"] .dk-mp-down { width: 14px; height: 14px; flex-shrink: 0; display: block; }
        #deck-metrics-strip .dk-vscode-row > [data-el="grpCtx"] { margin-right: auto; }
        #deck-metrics-strip:has(> .dk-vscode-row) button.dk-pill[data-el="modelPicker"] {
          min-width: 0; flex: 0 1 auto; margin-right: 0; overflow: hidden;
        }
        #deck-metrics-strip button[data-compact-effort] .dk-mp-effort { display: none; }
        #deck-metrics-strip button.dk-pill[data-el="modelPicker"][data-compact-effort] {
          padding-inline: 2px; gap: 2px;
        }
        #deck-metrics-strip button.dk-pill[data-el="modelPicker"]:hover,
        #deck-metrics-strip button.dk-pill[data-el="modelPicker"]:focus-visible,
        #deck-metrics-strip button.dk-pill[data-el="modelPicker"][aria-expanded="true"] {
          background: var(--secondary, rgba(128, 128, 128, 0.12));
          color: var(--secondary-foreground, var(--foreground, #0a0a0c));
          outline: none;
        }
        :host {
          --dk-pop-shadow: 0 1px 0 color-mix(in srgb, var(--foreground, #fff) 8%, transparent) inset, 0 16px 36px -10px rgba(0, 0, 0, 0.28), 0 3px 10px -2px rgba(0, 0, 0, 0.16);
          --dk-pop-anim: dk-pop-in 0.16s cubic-bezier(0.16, 1, 0.3, 1);
        }
        :host([data-panel-shadow="none"]) { --dk-pop-shadow: none; }
        :host([data-panel-shadow="subtle"]) { --dk-pop-shadow: 0 4px 12px rgba(0, 0, 0, 0.10), 0 1px 3px rgba(0, 0, 0, 0.06); }
        :host([data-panel-animation="slow"]) { --dk-pop-anim: dk-pop-in 0.30s cubic-bezier(0.16, 1, 0.3, 1); }
        :host([data-panel-animation="none"]) { --dk-pop-anim: none; }
        #deck-metrics-strip[data-panel-contrast="dark"] :is(.dk-pop, .dk-model-options, .dk-model-sub, .dk-model-tiers, .dk-model-tip, .ces-set, .usage-calendar, .usage-tooltip),
        #deck-metrics-strip[data-menu-contrast="dark"] .dk-ae-list {
          --background: #141414;
          --card: #222225;
          --popover: #141414;
          --foreground: #ebebeb;
          --secondary-foreground: #e4e4e7;
          --muted-foreground: #a1a1aa;
          --border: rgba(255, 255, 255, 0.14);
          --secondary: rgba(255, 255, 255, 0.10);
        }
        #deck-metrics-strip[data-panel-contrast="light"] :is(.dk-pop, .dk-model-options, .dk-model-sub, .dk-model-tiers, .dk-model-tip, .ces-set, .usage-calendar, .usage-tooltip),
        #deck-metrics-strip[data-menu-contrast="light"] .dk-ae-list {
          --background: #ffffff;
          --card: #f4f4f5;
          --popover: #ffffff;
          --foreground: #18181b;
          --secondary-foreground: #27272a;
          --muted-foreground: #71717a;
          --border: rgba(20, 24, 32, 0.12);
          --secondary: rgba(20, 24, 32, 0.07);
        }
        #deck-metrics-strip[data-panel-contrast="dark"] .dk-pop,
        #deck-metrics-strip[data-panel-contrast="light"] .dk-pop {
          color: var(--muted-foreground);
        }
        @keyframes dk-pop-in {
          from { opacity: 0; transform: translate3d(0, 6px, 0); }
          to { opacity: 1; transform: translate3d(0, 0, 0); }
        }
        .dk-model-options,
        .dk-model-sub,
        .dk-model-tiers,
        .dk-model-tip {
          position: fixed; inset: auto; margin: 0; padding: 4px;
          border-radius: 12px;
          border: 1px solid color-mix(in srgb, var(--foreground, #fff) 11%, transparent);
          background: var(--agy-panel-bg, var(--card, rgb(19, 19, 23)));
          backdrop-filter: var(--agy-panel-blur, none);
          -webkit-backdrop-filter: var(--agy-panel-blur, none);
          box-shadow: var(--dk-pop-shadow);
          color: var(--foreground, CanvasText);
        }
        .dk-model-options:popover-open,
        .dk-model-sub:popover-open,
        .dk-model-tiers:popover-open {
          will-change: transform, opacity;
          animation: var(--dk-pop-anim);
        }
        .dk-model-options {
          min-width: 148px; width: max-content; max-width: min(320px, calc(100vw - 12px));
          overflow-y: auto; overflow-x: hidden; scrollbar-width: none;
        }
        .dk-model-options::-webkit-scrollbar { display: none; }
        .dk-model-options:has(> .agy-effort) { min-width: min(212px, calc(100vw - 12px)); }
        .dk-model-options > :is(.agy-effort, .dk-orch-slot) { contain: inline-size; }
        .dk-model-options > .agy-effort { margin: 5px 0 1px; }
        ${EFFORT_BAR_CSS}
        ${AGENT_ENTRY_CSS}
        .dk-model-list { display: flex; flex-direction: column; gap: 1px; }
        .dk-model-row,
        .dk-model-sub-item {
          width: 100%; display: flex; align-items: center; justify-content: space-between; gap: 6px;
          padding: 4px 8px; min-height: 24px; border: 0; border-radius: 7px;
          background: transparent; color: var(--secondary-foreground, var(--foreground, CanvasText));
          font: inherit; text-align: left; cursor: pointer; outline: none;
          transition: background 0.1s ease, color 0.1s ease;
        }
        .dk-model-row.dk-model-disabled {
          opacity: 0.5; cursor: not-allowed;
        }
        .dk-model-sub-item { font-size: 13px; line-height: 18.57px; }
        .dk-model-row:not(.dk-model-disabled):hover:not(:disabled),
        .dk-model-row:not(.dk-model-disabled):focus-visible:not(:disabled),
        .dk-model-row[data-sub-open="true"],
        .dk-model-sub-item[data-sub-open="true"],
        .dk-model-sub-item:hover:not(:disabled),
        .dk-model-sub-item:focus-visible:not(:disabled) {
          background: var(--secondary, rgba(128, 128, 128, 0.14));
          color: var(--foreground, CanvasText);
        }
        .dk-model-row[aria-pressed="true"],
        .dk-model-sub-item[aria-pressed="true"] {
          color: var(--foreground, CanvasText);
        }
        .dk-model-options[data-effort-mode="true"] .dk-model-row[aria-pressed="true"] {
          background: var(--secondary, rgba(128, 128, 145, 0.14));
        }
        .dk-model-row:disabled,
        .dk-model-sub-item:disabled { opacity: 0.55; cursor: progress; }
        .dk-model-main { display: inline-flex; align-items: center; gap: 6px; min-width: 0; flex: 1; }
        .dk-mp-dot { width: 5.5px; height: 5.5px; border-radius: 50%; flex-shrink: 0; opacity: 0.72; transition: opacity 0.12s ease, transform 0.12s ease; }
        .dk-model-row:hover .dk-mp-dot,
        .dk-model-row[aria-pressed="true"] .dk-mp-dot { opacity: 1; transform: scale(1.18); }
        .dk-model-main .dk-mp-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        .dk-model-main .dk-mp-effort { flex-shrink: 0; color: inherit; opacity: 0.7; font-weight: 350; }
        .dk-mp-tier { display: inline-grid; white-space: nowrap; }
        .dk-mp-tier > span { grid-area: 1 / 1; }
        .dk-mp-tier > [data-size-tier] { visibility: hidden; }
        .dk-mp-tier > [data-size-tier]::before { content: attr(data-size-tier); }
        .dk-model-options[data-effort-mode="true"] [data-size-tier] { font-weight: 600; }
        .dk-model-main .dk-mp-orchestrator { flex-shrink: 0; }
        .dk-model-main .dk-mp-planner { flex-shrink: 1; min-width: 0; }
        .dk-mp-badge {
          display: inline-flex; align-items: center; gap: 4px;
          flex-shrink: 0; padding: 0 6px; border-radius: 999px;
          background: var(--secondary, rgba(128, 128, 128, 0.16));
          color: inherit; opacity: 0.7; font-size: 12px; font-weight: 350; line-height: 16px;
        }
        .dk-mp-info { display: inline-flex; align-items: center; flex-shrink: 0; color: inherit; opacity: 0.75; }
        .dk-mp-badge .dk-mp-info { opacity: 1; }
        .dk-mp-info:hover { opacity: 1; }
        .dk-mp-info-svg { width: 12px; height: 12px; display: block; }
        .dk-mp-end { display: inline-flex; align-items: center; flex-shrink: 0; color: var(--muted-foreground, #8e8e93); }
        .dk-model-row > .dk-mp-end { width: 14px; }
        .dk-model-row[aria-pressed="true"] .dk-mp-end,
        .dk-model-sub-item[aria-pressed="true"] .dk-mp-end { color: var(--foreground, CanvasText); }
        .dk-mp-check { width: 14px; height: 14px; display: block; }
        .dk-mp-chev { width: 14px; height: 14px; display: block; opacity: 0.7; }
        .dk-model-sub, .dk-model-tiers {
          min-width: min(160px, calc(100vw - 12px)); flex-direction: column; gap: 1px;
          max-width: calc(100vw - 12px);
        }
        .dk-model-sub:has([data-planner]) { min-width: min(205px, calc(100vw - 12px)); }
        .dk-model-sub:popover-open, .dk-model-tiers:popover-open { display: flex; }
        .dk-model-tip {
          max-width: 220px; padding: 6px 10px; border-radius: 10px;
          color: var(--secondary-foreground, var(--foreground, CanvasText));
          pointer-events: none; white-space: normal; overflow-wrap: break-word;
        }
        .dk-model-options [role="status"] { padding: 6px 8px 2px; color: #e06c75; font-size: 12px; }
        .dk-model-options [role="status"]:empty { display: none; }
        #deck-metrics-strip, #deck-metrics-strip * { box-sizing: border-box; }
        #deck-metrics-strip .dk-grp {
          display: inline-flex;
          align-items: center;
          /* Popovers are centered over their own capsule by JS and clamped to
             the visible container bounds. */
          position: relative;
        }
        #deck-metrics-strip .dk-pill {
          font: inherit;
          line-height: 16px;
          color: inherit;
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 3px 5px;
          border-radius: 6px;
          cursor: default;
          position: relative;
          background: transparent;
          border: none;
          white-space: nowrap;
          transition: background 0.12s ease, color 0.12s ease;
        }
        #deck-metrics-strip .dk-grp:hover .dk-pill,
        #deck-metrics-strip .dk-grp[data-pinned="true"] .dk-pill {
          background: var(--secondary, rgba(128, 128, 128, 0.12));
          color: var(--foreground, #0a0a0c);
        }
        #deck-metrics-strip .dk-grp:hover .dk-val,
        #deck-metrics-strip .dk-grp:hover .dk-svg,
        #deck-metrics-strip .dk-grp[data-pinned="true"] .dk-val,
        #deck-metrics-strip .dk-grp[data-pinned="true"] .dk-svg {
          color: var(--foreground, #0a0a0c);
        }
        #deck-metrics-strip .dk-pill-quota[data-stale] { opacity: .7; }
        #deck-metrics-strip .dk-pill-quota {
          gap: 10px;
        }
        #deck-metrics-strip .dk-q-pair[hidden] { display: none; }
        #deck-metrics-strip .dk-grp[hidden] { display: none; }
        #deck-metrics-strip .dk-git-name { max-width: 11em; overflow: hidden; text-overflow: ellipsis; }
        #deck-metrics-strip[data-git-fit="short"] .dk-git-name { max-width: 6em; }
        #deck-metrics-strip[data-git-fit="icon"] .dk-git-name,
        #deck-metrics-strip[data-git-fit="hidden"] [data-el="grpGit"] { display: none; }
        #deck-metrics-strip .dk-git-pop {
          width: max-content; min-width: min(210px, var(--dk-pop-max-width, 100vw));
          max-width: min(340px, var(--dk-pop-max-width, 100vw)); max-height: 60vh; overflow-y: auto;
          white-space: normal; text-align: left;
        }
        .dk-git-label { display: flex; align-items: center; justify-content: space-between; gap: 6px; font-size: 12px; }
        .dk-git-kind { padding: 1px 6px; background: var(--secondary, #8882); border-radius: 5px; font-size: 11px; }
        .dk-git-copy {
          display: flex; align-items: center; justify-content: space-between; gap: 10px;
          width: 100%; padding: 3px 0; border: 0; background: none; cursor: pointer;
          color: var(--foreground, inherit); font: inherit; text-align: left; overflow-wrap: anywhere;
        }
        .dk-git-copy + .dk-git-label { border-top: 1px solid var(--border, #8883); padding-top: 6px; margin-top: 4px; }
        .dk-git-copy svg { opacity: .5; flex: none; }
        .dk-git-copy:is(:hover, :focus-visible) svg { opacity: 1; }
        .dk-git-copy span { user-select: text; }
        #deck-metrics-strip[data-child-turn-only] .dk-ctx-pop :is(.dk-cache-bar, .dk-summary-row, .dk-track, .dk-list, [data-generation-block]) { display: none; }
        #deck-metrics-strip [data-el="childModel"] { display: block; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        #deck-metrics-strip [data-el="childModel"][hidden] { display: none; }
        #deck-metrics-strip [data-el="grpError"] .dk-pill,
        #deck-metrics-strip [data-el="grpError"] .dk-val,
        #deck-metrics-strip [data-el="grpError"] .dk-svg { color: #e06c75; }
        #deck-metrics-strip [data-el="grpError"][data-alert-mode="queue"] .dk-pill,
        #deck-metrics-strip [data-el="grpError"][data-alert-mode="queue"] .dk-val,
        #deck-metrics-strip [data-el="grpError"][data-alert-mode="queue"] .dk-svg { color: light-dark(#d97706, #d4940a); }
        #deck-metrics-strip [data-el="grpError"] [data-alert-icon] { display: none; }
        #deck-metrics-strip [data-el="grpError"][data-alert-mode="error"] [data-alert-icon="error"],
        #deck-metrics-strip [data-el="grpError"][data-alert-mode="queue"] [data-alert-icon="queue"] { display: inline-block; }
        #deck-metrics-strip .dk-error-pop { width: 240px; }
        #deck-metrics-strip .dk-error-heading { font-weight: 600; margin-bottom: 8px; color: var(--foreground, #ddd); }
        #deck-metrics-strip .dk-error-diagnostic { margin-top: 10px; padding-top: 8px; border-top: 1px solid var(--border, #444); white-space: pre-wrap; }
        #deck-metrics-strip .dk-error-diagnostic:empty { display: none; }
        #deck-metrics-strip.dk-hide-error-label [data-el="grpError"] .dk-val,
        #deck-metrics-strip.dk-hide-update-label [data-el="grpUpdate"] .dk-val,
        #deck-metrics-strip.dk-hide-ctx [data-el="grpCtx"] { display: none; }
        #deck-metrics-strip [data-el="grpUpdate"] .dk-pill,
        #deck-metrics-strip [data-el="grpUpdate"] .dk-val,
        #deck-metrics-strip [data-el="grpUpdate"] .dk-svg { color: light-dark(#2563eb, #60a5fa); }
        #deck-metrics-strip [data-el="grpUpdate"]:is([data-update-state="error"], [data-update-state="check-error"]) .dk-pill,
        #deck-metrics-strip [data-el="grpUpdate"]:is([data-update-state="error"], [data-update-state="check-error"]) .dk-val,
        #deck-metrics-strip [data-el="grpUpdate"]:is([data-update-state="error"], [data-update-state="check-error"]) .dk-svg { color: #e06c75; }
        #deck-metrics-strip [data-el="grpUpdate"]:is([data-update-state="updated"], [data-update-state="current"]) .dk-pill,
        #deck-metrics-strip [data-el="grpUpdate"]:is([data-update-state="updated"], [data-update-state="current"]) .dk-val,
        #deck-metrics-strip [data-el="grpUpdate"]:is([data-update-state="updated"], [data-update-state="current"]) .dk-svg { color: light-dark(#15803d, #4ade80); }
        #deck-metrics-strip .dk-update-pop { width: 320px; }
        #deck-metrics-strip .dk-upd-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
        #deck-metrics-strip .dk-upd-head-main { display: flex; align-items: baseline; flex-wrap: wrap; gap: 5px; min-width: 0; font-size: 12.5px; line-height: 1.35; }
        #deck-metrics-strip .dk-upd-title { font-weight: 600; color: var(--foreground, #ddd); font-variant-numeric: tabular-nums; }
        #deck-metrics-strip .dk-upd-release-wrap { font-size: 12px; color: var(--muted-foreground, #8e8e93); }
        #deck-metrics-strip .dk-upd-release-wrap[hidden] { display: none; }
        #deck-metrics-strip .dk-upd-dismiss { all: unset; display: inline-grid; place-items: center; width: 22px; height: 22px; flex: none; border-radius: 6px; color: var(--muted-foreground, #8e8e93); cursor: pointer; }
        #deck-metrics-strip .dk-upd-dismiss:hover:not(:disabled) { color: var(--foreground, #ddd); background: var(--secondary, rgba(128,128,128,.14)); }
        #deck-metrics-strip .dk-upd-dismiss:disabled { opacity: .45; cursor: default; }
        #deck-metrics-strip .dk-upd-dismiss svg { width: 13px; height: 13px; fill: none; stroke: currentColor; stroke-width: 1.9; stroke-linecap: round; stroke-linejoin: round; }
        #deck-metrics-strip .dk-upd-progress { display: none; height: 2px; overflow: hidden; margin-top: 8px; border-radius: 99px; background: color-mix(in srgb, var(--foreground, #ddd) 12%, transparent); }
        #deck-metrics-strip .dk-upd-progress::before { content: ""; display: block; width: 35%; height: 100%; border-radius: inherit; background: var(--muted-foreground, #8e8e93); animation: dk-upd-progress 1.1s linear infinite alternate; }
        #deck-metrics-strip [data-el="grpUpdate"]:is([data-update-state="checking"], [data-update-state="updating"]) .dk-upd-progress { display: block; }
        @keyframes dk-upd-progress { to { transform: translateX(185%); } }
        @media(prefers-reduced-motion: reduce) { #deck-metrics-strip .dk-upd-progress::before { animation: none; } }
        #deck-metrics-strip .dk-upd-summary { margin-top: 7px; }
        #deck-metrics-strip .dk-upd-summary[hidden] { display: none; }
        #deck-metrics-strip .dk-upd-list { margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 6px; max-height: 196px; overflow-y: auto; scrollbar-width: thin; scrollbar-color: color-mix(in srgb, var(--foreground, #888) 22%, transparent) transparent; }
        #deck-metrics-strip .dk-upd-list::-webkit-scrollbar { width: 4px; }
        #deck-metrics-strip .dk-upd-list::-webkit-scrollbar-track { background: transparent; }
        #deck-metrics-strip .dk-upd-list::-webkit-scrollbar-thumb { background: color-mix(in srgb, var(--foreground, #888) 22%, transparent); border-radius: 99px; }
        #deck-metrics-strip .dk-upd-item { display: flex; flex-direction: column; gap: 2px; font-size: 12px; line-height: 1.45; overflow-wrap: anywhere; }
        #deck-metrics-strip .dk-upd-item-title { font-weight: 550; color: var(--foreground, #eee); }
        #deck-metrics-strip .dk-upd-item-detail { color: var(--muted-foreground, #8e8e93); display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
        #deck-metrics-strip .dk-upd-status { margin-top: 8px; font-size: 12px; line-height: 1.45; color: var(--muted-foreground, #a2a2a9); overflow-wrap: anywhere; }
        #deck-metrics-strip .dk-upd-status:empty { display: none; }
        #deck-metrics-strip .dk-upd-primary { border: 1px solid transparent; border-radius: 5px; padding: 0 10px; height: 22px; font: inherit; font-size: 12px; font-weight: 500; line-height: 1; color: var(--background, #141414); background: var(--foreground, #ebebeb); cursor: pointer; white-space: nowrap; flex: none; transition: opacity .12s ease, transform .08s ease; }
        #deck-metrics-strip .dk-upd-primary:hover:not(:disabled) { opacity: .86; }
        #deck-metrics-strip .dk-upd-primary:active:not(:disabled) { transform: scale(.97); }
        #deck-metrics-strip .dk-upd-primary:disabled { opacity: .55; cursor: default; }
        #deck-metrics-strip .dk-upd-primary[hidden] { display: none; }
        #deck-metrics-strip .dk-upd-link { border: 0; padding: 0; background: transparent; font: inherit; font-size: 12px; color: light-dark(#2563eb, #60a5fa); text-decoration: none; cursor: pointer; }
        #deck-metrics-strip .dk-upd-link:hover { text-decoration: underline; text-underline-offset: 2px; }
        #deck-metrics-strip .dk-upd-link[hidden] { display: none; }
        #deck-metrics-strip .dk-upd-diag-links { display: flex; flex-wrap: wrap; gap: 6px 12px; margin-top: 6px; }
        #deck-metrics-strip .dk-upd-diag-links:not(:has(:not([hidden]))) { display: none; }
        #deck-metrics-strip .dk-upd-copy-status { margin-top: 4px; font-size: 11px; color: var(--muted-foreground, #8e8e93); }
        #deck-metrics-strip .dk-upd-copy-status:empty { display: none; }
        #deck-metrics-strip .dk-upd-diag-field { display: block; box-sizing: border-box; width: 100%; margin-top: 6px; padding: 6px; border-radius: 6px; border: 1px solid color-mix(in srgb, var(--foreground, #ddd) 16%, transparent); background: var(--secondary, rgba(128,128,128,.12)); color: inherit; font: 11px/1.4 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; resize: vertical; }
        #deck-metrics-strip .dk-upd-diag-field[hidden] { display: none; }
        #deck-metrics-strip .dk-upd-foot { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-top: 9px; }
        #deck-metrics-strip .dk-upd-foot-left { display: inline-flex; align-items: center; gap: 2px; min-width: 0; }
        #deck-metrics-strip .dk-upd-toggle,
        #deck-metrics-strip .dk-upd-check { display: inline-flex; align-items: center; gap: 4px; border: 0; padding: 0 7px; height: 26px; border-radius: 6px; background: transparent; color: var(--muted-foreground, #8e8e93); font: inherit; font-size: 12px; line-height: 1; cursor: pointer; white-space: nowrap; transition: background .12s ease, color .12s ease, opacity .12s ease, transform .08s ease; }
        #deck-metrics-strip .dk-upd-toggle:hover:not(:disabled),
        #deck-metrics-strip .dk-upd-check:hover:not(:disabled) { background: var(--secondary, rgba(128,128,128,.14)); color: var(--foreground, #ddd); }
        #deck-metrics-strip .dk-upd-toggle:active:not(:disabled),
        #deck-metrics-strip .dk-upd-check:active:not(:disabled) { transform: scale(.97); }
        #deck-metrics-strip .dk-upd-toggle:disabled,
        #deck-metrics-strip .dk-upd-check:disabled { opacity: .5; cursor: default; }
        #deck-metrics-strip .dk-upd-toggle[data-active="false"] { opacity: .65; }
        #deck-metrics-strip .dk-upd-toggle svg { width: 13px; height: 13px; flex: none; fill: none; stroke: currentColor; stroke-width: 2.1; stroke-linecap: round; stroke-linejoin: round; }
        #deck-metrics-strip .dk-upd-toggle[data-active="true"] .dk-upd-ico-off,
        #deck-metrics-strip .dk-upd-toggle[data-active="false"] .dk-upd-ico-on { display: none; }
        #deck-metrics-strip[data-context-tone="warning"] [data-k="pillCtx"] { color: #d4940a !important; }
        #deck-metrics-strip[data-context-tone="error"] [data-k="pillCtx"] { color: #e06c75 !important; }
        #deck-metrics-strip .dk-pill-cache { flex: none; display: inline-flex; align-items: center; gap: 5px; font-variant-numeric: tabular-nums; }
        #deck-metrics-strip .dk-pill-cache::before { content: '·'; font-family: system-ui, -apple-system, "Segoe UI", sans-serif; line-height: 1; }
        #deck-metrics-strip .dk-pill-cache[hidden],
        #deck-metrics-strip.dk-hide-cache-hit .dk-pill-cache { display: none; }
        #deck-metrics-strip .dk-speed { padding-left: 2px; font-variant-numeric: tabular-nums; }
        #deck-metrics-strip > .dk-speed { flex: none; padding: 3px 5px; white-space: nowrap; }
        #deck-metrics-strip .dk-speed-dot { display: none; }
        #deck-metrics-strip .dk-speed[data-motion] { display: inline-flex; align-items: center; gap: 4px; transition: color .35s ease; }
        #deck-metrics-strip .dk-speed[data-motion] .dk-speed-dot { display: inline-block; width: 5px; height: 5px; flex-shrink: 0; border-radius: 50%; background: currentColor; }
        #deck-metrics-strip .dk-speed[data-tier="green"] { color: light-dark(#16a34a, #4ea84e); }
        #deck-metrics-strip .dk-speed[data-tier="yellow"] { color: light-dark(#d97706, #d4940a); }
        #deck-metrics-strip .dk-speed[data-tier="red"] { color: light-dark(#dc2626, #e06c75); }
        #deck-metrics-strip .dk-speed[data-motion="idle"] { color: var(--muted-foreground, #8e8e93); }
        #deck-metrics-strip .dk-pill:hover .dk-speed[data-motion="idle"],
        #deck-metrics-strip .dk-grp[data-pinned="true"] .dk-speed[data-motion="idle"] { color: var(--foreground, #ebebeb); }
        #deck-metrics-strip .dk-speed[data-motion="active"] .dk-speed-dot { animation: dk-speed-breathe 1.2s ease-in-out infinite; }
        #deck-metrics-strip .dk-speed[data-motion="recent"] .dk-speed-dot { opacity: .9; }
        #deck-metrics-strip .dk-speed[data-motion="idle"] .dk-speed-dot { opacity: .48; }
        /* Same motion language as the settings previews: colors ease over .18s. */
        #deck-metrics-strip [data-k="pillCtx"], #deck-metrics-strip [data-el="ctxIconSvg"],
        #deck-metrics-strip .dk-cache-pct, #deck-metrics-strip .dk-cache-k { transition: color .18s ease, opacity .18s ease; }
        @keyframes dk-speed-breathe { 0%,100% { opacity: 1; transform: scale(1); } 50% { opacity: .35; transform: scale(.78); } }
        @media (prefers-reduced-motion: reduce) {
          #deck-metrics-strip .dk-speed[data-motion="active"] .dk-speed-dot { animation: none; }
          #deck-metrics-strip .dk-speed[data-motion] { transition: none; }
          #deck-metrics-strip [data-k="pillCtx"], #deck-metrics-strip [data-el="ctxIconSvg"],
          #deck-metrics-strip .dk-cache-pct, #deck-metrics-strip .dk-cache-k, #deck-metrics-strip .dk-cache-meter > span, #deck-metrics-strip .dk-q-group, #deck-metrics-strip .dk-q-active { transition: none; }
        }
        #deck-metrics-strip .dk-speed[hidden],
        #deck-metrics-strip.dk-hide-speed .dk-speed { display: none; }
        #deck-metrics-strip .dk-generation { margin-top: 10px; padding-top: 9px; border-top: 1px solid var(--border, rgba(142,142,147,.24)); font-variant-numeric: tabular-nums; }
        #deck-metrics-strip .generation-grid { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: var(--agy-row-gap, 5px) 10px; align-items: baseline; }
        #deck-metrics-strip .generation-row { display: inline-flex; align-items: baseline; gap: 4px; min-width: 0; font-size: 13.5px; font-weight: 400; color: var(--muted-foreground, #8e8e93); }
        #deck-metrics-strip [data-generation-row="speed"] { justify-self: end; }
        #deck-metrics-strip .generation-row > :first-child { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        #deck-metrics-strip .generation-row > :last-child { flex-shrink: 0; white-space: nowrap; font-weight: 500; color: var(--foreground, #18181b); color: color-mix(in srgb, var(--foreground, #18181b) 88%, transparent); }
        #deck-metrics-strip [data-generation-row="timing"] > :last-child { font-weight: 400; color: var(--muted-foreground, #8e8e93); }
        #deck-metrics-strip .generation-heading { margin-bottom: 8px; font-size: 13.5px; font-weight: 500; color: var(--foreground, #18181b); color: color-mix(in srgb, var(--foreground, #18181b) 88%, transparent); }
        #deck-metrics-strip .generation-row[hidden], #deck-metrics-strip [data-generation-group][hidden] { display: none; }
        #deck-metrics-strip.dk-hide-wk [data-el="pairWk"],
        #deck-metrics-strip.dk-hide-5h [data-el="pair5h"] {
          display: none;
        }
        #deck-metrics-strip.dk-hide-wk .dk-pill-quota,
        #deck-metrics-strip.dk-hide-5h .dk-pill-quota {
          gap: 0;
        }
        #deck-metrics-strip.dk-hide-qval [data-el="grpQuota"] .dk-val {
          display: none;
        }
        #deck-metrics-strip.dk-hide-qval [data-el="grpQuota"] .dk-q-pair {
          gap: 0;
        }
        #deck-metrics-strip.dk-hide-cval [data-el="grpCtx"] .dk-val {
          display: none;
        }
        #deck-metrics-strip.dk-hide-cval [data-el="grpCtx"] .dk-pill {
          gap: 0;
        }
        #deck-metrics-strip.dk-hide-quota [data-el="grpQuota"] {
          display: none;
        }
        #deck-metrics-strip.dk-hide-usage [data-el="grpUsage"] {
          display: none;
        }
        #deck-metrics-strip.dk-hide-all {
          display: none !important;
        }
        #deck-metrics-strip .dk-q-pair {
          display: inline-flex;
          align-items: center;
          gap: 5px;
        }
        #deck-metrics-strip .dk-svg {
          width: 13px;
          height: 13px;
          color: var(--muted-foreground, rgba(142, 142, 147, 0.85));
          flex-shrink: 0;
          transition: color 0.12s ease;
        }
        #deck-metrics-strip .dk-val {
          font-weight: 500;
          color: var(--muted-foreground, #71717a);
          font-variant-numeric: tabular-nums;
          transition: color 0.12s ease;
        }
        #deck-metrics-strip .dk-pop {
          display: none;
          position: absolute;
          bottom: calc(100% + 8px);
          left: 0;
          background: var(--agy-panel-bg, var(--card, rgb(19, 19, 23)));
          backdrop-filter: var(--agy-panel-blur, none);
          -webkit-backdrop-filter: var(--agy-panel-blur, none);
          border: 1px solid color-mix(in srgb, var(--foreground, #fff) 11%, transparent);
          border-radius: 10px;
          padding: var(--agy-pad-y, 10px) var(--agy-pad-x, 12px);
          max-width: var(--dk-pop-max-width, calc(100vw - 16px));
          overflow-wrap: anywhere;
          box-shadow: var(--dk-pop-shadow);
          z-index: 999999;
          color: var(--muted-foreground, #8e8e93);
          font-size: 13.5px;
          line-height: 1.35;
          pointer-events: none;
        }
        #deck-metrics-strip .dk-grp:hover .dk-pop,
        #deck-metrics-strip .dk-grp[data-pinned="true"] .dk-pop,
        #deck-metrics-strip .dk-grp .dk-pop[popover]:popover-open {
          will-change: transform, opacity;
          animation: var(--dk-pop-anim);
        }
        @media (prefers-reduced-motion: reduce) {
          :host { --dk-pop-anim: none; }
        }
        #deck-metrics-strip .dk-grp:hover .dk-pop {
          display: block;
        }
        #deck-metrics-strip .dk-grp[data-pinned="true"] .dk-pop { display: block; pointer-events: auto; }
        #deck-metrics-strip[data-pinned] .dk-grp:not([data-pinned="true"]):hover .dk-pop { display: none; }
        #deck-metrics-strip .dk-grp[data-dismissed="true"] .dk-pop { display: none; }
        #deck-metrics-strip .dk-pop[hidden] { display: none !important; }
        #deck-metrics-strip .dk-grp .dk-pop[popover] { position: fixed; inset: auto; margin: 0; }
        #deck-metrics-strip .dk-grp .dk-pop[popover]:not(:popover-open) { display: none; }
        /* Context Popover (matches plugin UI) */
        #deck-metrics-strip .dk-ctx-pop {
          width: 228px;
        }
        #deck-metrics-strip .dk-cache-bar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 8px;
          font-size: 13.5px;
          line-height: 1.35;
          padding-bottom: 5px;
          margin-bottom: 7.5px;
          border-bottom: 1px solid var(--border, rgba(142, 142, 147, 0.24));
        }
        #deck-metrics-strip .dk-cache-left {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          font-weight: 500;
          color: var(--foreground, #18181b);
          color: color-mix(in srgb, var(--foreground, #18181b) 88%, transparent);
          white-space: nowrap;
        }
        #deck-metrics-strip .dk-cache-left > .dk-dot {
          width: 10px;
          height: 10px;
          flex-shrink: 0;
        }
        #deck-metrics-strip[data-cache-indicator="ring"] .dk-cache-left > .dk-dot {
          width: 14px;
          height: 14px;
        }
        #deck-metrics-strip .dk-cache-left > .dk-dot:empty {
          display: none !important;
        }
        #deck-metrics-strip .dk-cache-meter {
          flex: 1;
          min-width: 32px;
          height: 4px;
          border-radius: 999px;
          background: rgba(142, 142, 147, 0.24);
          overflow: hidden;
        }
        #deck-metrics-strip .dk-cache-meter[hidden] {
          display: none;
        }
        #deck-metrics-strip .dk-cache-meter > span {
          display: block;
          height: 100%;
          width: 0%;
          border-radius: inherit;
          transition: width 0.35s linear, background-color 0.25s ease;
        }
        #deck-metrics-strip .dk-cache-pct {
          margin-left: 0;
          font-variant-numeric: tabular-nums;
          font-size: 13.5px;
          white-space: nowrap;
        }
        #deck-metrics-strip .dk-cache-k {
          text-align: right;
          color: var(--muted-foreground, #8e8e93);
          white-space: nowrap;
          font-variant-numeric: tabular-nums;
          font-size: 13.5px;
          font-weight: 400;
        }
        #deck-metrics-strip .dk-cache-k:empty {
          display: none;
        }
        #deck-metrics-strip .dk-summary-row {
          display: flex;
          justify-content: space-between;
          align-items: baseline;
          gap: 6px;
          margin-bottom: 6.5px;
        }
        #deck-metrics-strip .dk-used-pct {
          font-size: 13.5px;
          font-weight: 400;
          color: var(--muted-foreground, #8e8e93);
        }
        #deck-metrics-strip .dk-used-pct > [data-k="usedPctText"] {
          font-weight: 500;
          color: var(--foreground, #18181b);
          color: color-mix(in srgb, var(--foreground, #18181b) 88%, transparent);
        }
        #deck-metrics-strip .dk-used-frac {
          font-size: 13.5px;
          font-weight: 400;
          color: var(--muted-foreground, #8e8e93);
          font-variant-numeric: tabular-nums;
        }
        #deck-metrics-strip .dk-track {
          position: relative;
          width: 100%;
          height: 4px;
          background: rgba(142, 142, 147, 0.24);
          border-radius: 999px;
          display: flex;
          gap: 1.5px;
          overflow: hidden;
          margin-bottom: 8.5px;
        }
        #deck-metrics-strip .dk-seg {
          height: 100%;
          border-radius: 999px;
          transition: width 0.25s ease;
        }
        #deck-metrics-strip .dk-list,
        #deck-metrics-strip .turn-bar-list {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          align-items: start;
          gap: 4px;
        }
        #deck-metrics-strip .turn-bar-list {
          grid-template-columns: minmax(calc((100% - 12px) / 4), max-content) minmax(0, 1fr) calc((100% - 12px) / 4) calc((100% - 12px) / 4);
        }
        #deck-metrics-strip .dk-item-row,
        #deck-metrics-strip .turn-bar-item {
          display: grid;
          grid-template-columns: auto minmax(0, 1fr);
          align-items: center;
          column-gap: 5px;
          row-gap: 2px;
          min-width: 0;
        }
        #deck-metrics-strip .dk-item-body {
          display: flex;
          flex-direction: column;
          gap: 2px;
          min-width: 0;
        }
        #deck-metrics-strip .dk-item-label,
        #deck-metrics-strip .turn-bar-label,
        #deck-metrics-strip .turn-bar-short {
          color: var(--muted-foreground, #8e8e93);
          font-size: 13.5px;
          line-height: 1.25;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        #deck-metrics-strip .turn-bar-item[data-turn-row="requests"] {
          container-type: inline-size;
        }
        #deck-metrics-strip .turn-bar-short {
          display: none;
        }
        @container (max-width: 39px) {
          #deck-metrics-strip .turn-bar-item[data-turn-row="requests"] .turn-bar-label {
            display: none;
          }
          #deck-metrics-strip .turn-bar-item[data-turn-row="requests"] .turn-bar-short {
            display: block;
          }
        }
        #deck-metrics-strip .dk-item-row > .dk-dot,
        #deck-metrics-strip .turn-bar-line {
          grid-row: 1 / span 2;
          align-self: stretch;
          width: 2.5px;
          margin: 2px 0;
          border-radius: 99px;
          flex-shrink: 0;
        }
        #deck-metrics-strip .turn-bar-line {
          background: rgba(142, 142, 147, 0.42);
          background: color-mix(in srgb, var(--muted-foreground, #8e8e93) 55%, transparent);
        }
        #deck-metrics-strip .dk-item-row > .dk-dot { grid-row: 1; }
        #deck-metrics-strip .dk-item-k,
        #deck-metrics-strip .dk-item-pct,
        #deck-metrics-strip .turn-bar-val {
          grid-column: 2;
          color: var(--muted-foreground, #8e8e93);
          white-space: nowrap;
          font-variant-numeric: tabular-nums;
          font-size: 13.5px;
          font-weight: 400;
          line-height: 1.25;
        }
        /* Quota Popover (matches plugin UI) */
        #deck-metrics-strip .dk-quota-pop {
          width: max-content;
        }
        #deck-metrics-strip[data-quota-indicator="bar"] .dk-quota-pop {
          min-width: min(228px, var(--dk-pop-max-width, calc(100vw - 16px)));
        }
        /* One grid for the whole popover; groups, rows and the pct+indicator
           cell are subgrids, so every column lines up across all groups. */
        #deck-metrics-strip .dk-quota-pop > .dk-panel-content {
          display: grid;
          grid-template-columns: minmax(54px, max-content) max-content max-content minmax(0, max-content);
          column-gap: 8px;
          align-content: start;
        }
        #deck-metrics-strip[data-quota-indicator="bar"] .dk-quota-pop > .dk-panel-content {
          grid-template-columns: minmax(54px, max-content) max-content minmax(48px, 1fr) minmax(0, max-content);
        }
        #deck-metrics-strip[data-language^="zh"] .dk-quota-pop > .dk-panel-content {
          grid-template-columns: minmax(42px, max-content) max-content max-content minmax(0, max-content);
        }
        #deck-metrics-strip[data-language^="zh"][data-quota-indicator="bar"] .dk-quota-pop > .dk-panel-content {
          grid-template-columns: minmax(42px, max-content) max-content minmax(48px, 1fr) minmax(0, max-content);
        }
        #deck-metrics-strip .dk-reset-news {
          grid-column: 1 / -1;
          /* Let the quota rows alone size the popover. */
          contain: inline-size;
          min-width: 0;
          overflow-wrap: anywhere;
          text-align: left;
          white-space: normal;
          font-size: 12px;
          line-height: 1.5;
          padding-bottom: 6px;
          margin-bottom: 6px;
          border-bottom: 1px solid color-mix(in srgb, currentColor 25%, transparent);
        }
        #deck-metrics-strip .dk-reset-news a { color: var(--link, #508cde); text-decoration: none; cursor: pointer; }
        #deck-metrics-strip .dk-reset-news a:hover { text-decoration: underline; }
        #deck-metrics-strip .dk-reset-news .dk-reset-source { color: inherit; font-size: 11px; }
        #deck-metrics-strip .dk-q-group,
        #deck-metrics-strip .dk-q-row {
          grid-column: 1 / -1;
          display: grid;
          grid-template-columns: subgrid;
          align-items: center;
        }
        #deck-metrics-strip .dk-q-title {
          grid-column: 1 / -1;
          font-size: 13.5px;
          font-weight: 500;
          line-height: 1.25;
          color: var(--foreground, #18181b);
          color: color-mix(in srgb, var(--foreground, #18181b) 88%, transparent);
        }
        #deck-metrics-strip .dk-q-row {
          font-size: 13.5px;
          font-variant-numeric: tabular-nums;
        }
        #deck-metrics-strip .dk-q-label {
          color: var(--muted-foreground, #8e8e93);
        }
        #deck-metrics-strip .dk-q-mid {
          grid-column: 4;
          text-align: left;
          color: var(--muted-foreground, #8e8e93);
        }
        #deck-metrics-strip .dk-q-right {
          grid-column: 2 / 4;
          display: grid;
          grid-template-columns: subgrid;
          align-items: center;
          column-gap: 5px;
          color: var(--muted-foreground, #8e8e93);
          white-space: nowrap;
        }
        /* Optional presentation inspired by z21100644/agy-capsule PR #1.
           Both styles use the existing four-category telemetry, unchanged. */
        #deck-metrics-strip .dk-q-group { transition: opacity .2s ease; }
        #deck-metrics-strip[data-highlight-active-model="true"] .dk-q-group[data-active="false"] { opacity: .7; }
        #deck-metrics-strip .dk-q-pct { justify-self: end; }
        #deck-metrics-strip .dk-q-meter { min-width: 24px; height: 4px; border-radius: 99px; overflow: hidden; background: rgba(142,142,147,.24); }
        #deck-metrics-strip .dk-q-meter > span { display: block; height: 100%; border-radius: inherit; }
        #deck-metrics-strip .dk-q-active { display: inline-block; width: 0; height: 4px; flex-shrink: 0; border-radius: 50%; background: currentColor; margin-left: 0; vertical-align: middle; align-self: center; opacity: 0; transform: scale(.5); transition: opacity .2s ease, transform .2s ease, width .2s ease, margin-left .2s ease; }
        #deck-metrics-strip[data-highlight-active-model="true"] .dk-q-group[data-active="true"] .dk-q-active { width: 4px; margin-left: 4px; opacity: 1; transform: scale(1); }
        /* Shared spacing rules; indicator and marker are independent. */
        #deck-metrics-strip .dk-list { row-gap: var(--agy-row-gap); }
        #deck-metrics-strip .dk-cache-bar { padding-bottom: var(--agy-section-gap); margin-bottom: var(--agy-section-gap); }
        #deck-metrics-strip .dk-generation { margin-top: var(--agy-section-gap); padding-top: var(--agy-section-gap); }
        #deck-metrics-strip .generation-avg-row { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; margin-top: var(--agy-row-gap); font-size: 13.5px; color: var(--muted-foreground, #8e8e93); }
        #deck-metrics-strip .generation-avg-row[hidden] { display: none; }
        #deck-metrics-strip .generation-avg-row > span:last-child { color: color-mix(in srgb, var(--foreground, #18181b) 88%, transparent); font-weight: 500; font-variant-numeric: tabular-nums; }
        #deck-metrics-strip .conv-usage-block { margin-top: var(--agy-section-gap); padding-top: var(--agy-section-gap); border-top: 1px solid color-mix(in srgb, var(--border, rgba(142,142,147,.22)) 65%, transparent); font-size: 13.5px; }
        #deck-metrics-strip .conv-usage-block[hidden] { display: none; }
        #deck-metrics-strip .conv-usage-head { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; margin-bottom: 4px; }
        #deck-metrics-strip .conv-usage-label { color: var(--muted-foreground, #8e8e93); }
        #deck-metrics-strip .conv-usage-total { font-weight: 500; font-variant-numeric: tabular-nums; }
        #deck-metrics-strip .conv-usage-bar { display: flex; gap: 1px; height: 4px; border-radius: 99px; overflow: hidden; background: rgba(142,142,147,.18); }
        #deck-metrics-strip .cu-seg { height: 100%; }
        #deck-metrics-strip .cu-read { background: #93c5fd; }
        #deck-metrics-strip .cu-uncached { background: #1d4ed8; }
        #deck-metrics-strip .cu-out { background: #e86a24; }
        /* Usage Capsule Popover */
        #deck-metrics-strip .dk-usage-pop { width: 320px; overflow: visible; font-size: 12.5px; }
        #deck-metrics-strip .dk-usage-pop[data-usage-cols="2"] { width: 620px; }
        #deck-metrics-strip .dk-usage-scroll { max-height: min(520px, calc(100vh - 96px)); overflow-y: auto; overflow-x: hidden; scrollbar-width: none; container-type: inline-size; container-name: usage-pop; }
        #deck-metrics-strip .dk-usage-scroll::-webkit-scrollbar { display: none; }
        #deck-metrics-strip .dk-usage-panels { display: grid; grid-template-columns: minmax(0, 1fr); align-items: stretch; gap: 14px; min-width: 0; }
        #deck-metrics-strip .dk-usage-pop[data-usage-cols="2"] .dk-usage-panels { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); }
        #deck-metrics-strip .dk-usage-pop[data-usage-cols="2"] .usage-block[data-usage-block="models"] { padding-left: 14px; border-left: 1px solid color-mix(in srgb, var(--border, rgba(142, 142, 147, 0.24)) 70%, transparent); }
        @container usage-pop (width < 480px) {
          #deck-metrics-strip .dk-usage-pop[data-usage-cols="2"] .dk-usage-panels { grid-template-columns: minmax(0, 1fr); }
          #deck-metrics-strip .dk-usage-pop[data-usage-cols="2"] .usage-block[data-usage-block="models"] { padding-left: 0; border-left: 0; padding-top: 12px; border-top: 1px solid color-mix(in srgb, var(--border, rgba(142, 142, 147, 0.24)) 70%, transparent); }
        }
        #deck-metrics-strip .usage-block[hidden] { display: none; }
        #deck-metrics-strip .usage-block { display: flex; flex-direction: column; gap: var(--agy-section-gap, 6px); min-width: 0; height: 100%; container-type: inline-size; container-name: usage; font-variant-numeric: tabular-nums; }
        #deck-metrics-strip .usage-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
        #deck-metrics-strip .usage-title { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: 500; color: var(--foreground, #ebebeb); color: color-mix(in srgb, var(--foreground, #ebebeb) 88%, transparent); }
        #deck-metrics-strip .usage-seg { display: inline-flex; flex-shrink: 0; gap: 2px; padding: 2px; border-radius: 6px; background: color-mix(in srgb, var(--foreground, #ebebeb) 6%, transparent); border: 1px solid color-mix(in srgb, var(--foreground, #ebebeb) 12%, transparent); }
        #deck-metrics-strip .usage-seg button { padding: 1px 7px; border: 0; border-radius: 4px; background: transparent; color: var(--muted-foreground, #8e8e93); font: inherit; font-size: 11.5px; cursor: pointer; }
        #deck-metrics-strip .usage-seg button:hover, #deck-metrics-strip .usage-seg button[aria-pressed="true"] { color: var(--foreground, #ebebeb); }
        #deck-metrics-strip .usage-seg button[aria-pressed="true"] { background: color-mix(in srgb, var(--foreground, #ebebeb) 14%, var(--card, #222225)); }
        #deck-metrics-strip .usage-note, #deck-metrics-strip .usage-foot, #deck-metrics-strip .usage-total > span { font-size: 11.5px; color: var(--muted-foreground, #8e8e93); }
        #deck-metrics-strip .usage-totals { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 6px; }
        #deck-metrics-strip .usage-total { display: flex; flex-direction: column; min-width: 0; }
        #deck-metrics-strip .usage-total > span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        #deck-metrics-strip .usage-total > b { overflow: hidden; text-overflow: ellipsis; font-weight: 500; white-space: nowrap; color: var(--foreground, #ebebeb); color: color-mix(in srgb, var(--foreground, #ebebeb) 88%, transparent); }
        #deck-metrics-strip .usage-heat { --usage-cell: 9px; display: flex; justify-content: space-between; gap: 2px; width: 100%; max-width: 100%; margin: auto 0; padding: 14px 2px 2px 2px; overflow: hidden; }
        #deck-metrics-strip .usage-heat-col { position: relative; flex: none; display: flex; flex-direction: column; gap: 2px; }
        #deck-metrics-strip .usage-heat-month { position: absolute; left: 0; top: -14px; font-size: 10px; line-height: 12px; white-space: nowrap; color: var(--muted-foreground, #8e8e93); }
        #deck-metrics-strip .usage-heat-col:nth-last-child(-n+2) .usage-heat-month { left: auto; right: 0; }
        #deck-metrics-strip .usage-cell { display: block; flex: none; width: var(--usage-cell, 9px); height: var(--usage-cell, 9px); border-radius: 2px; background: color-mix(in srgb, var(--foreground, #ebebeb) 9%, transparent); }
        #deck-metrics-strip .usage-heat[data-scale="week"] .usage-cell { height: calc(7 * var(--usage-cell) + 12px); }
        #deck-metrics-strip .usage-cell[data-level="1"] { background: color-mix(in srgb, #388bfd 30%, transparent); }
        #deck-metrics-strip .usage-cell[data-level="2"] { background: color-mix(in srgb, #388bfd 52%, transparent); }
        #deck-metrics-strip .usage-cell[data-level="3"] { background: color-mix(in srgb, #388bfd 76%, transparent); }
        #deck-metrics-strip .usage-cell[data-level="4"] { background: #388bfd; }
        #deck-metrics-strip .usage-cell[data-future] { visibility: hidden; }
        @container usage (width < 580px) { #deck-metrics-strip .usage-heat-col:nth-last-child(n+40) { display: none; } }
        @container usage (width < 440px) { #deck-metrics-strip .usage-heat-col:nth-last-child(n+27) { display: none; } }
        @container usage (width < 310px) { #deck-metrics-strip .usage-heat-col:nth-last-child(n+24) { display: none; } }
        @container usage (width < 260px) { #deck-metrics-strip .usage-heat-col:nth-last-child(n+20) { display: none; } }
        #deck-metrics-strip .usage-foot { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-top: auto; }
        #deck-metrics-strip .usage-foot > :first-child { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        #deck-metrics-strip .usage-legend { display: inline-flex; flex-shrink: 0; align-items: center; gap: 3px; }
        #deck-metrics-strip .usage-nav { display: flex; align-items: center; gap: 4px; min-height: 20px; font-size: 11.5px; color: var(--muted-foreground, #8e8e93); }
        #deck-metrics-strip .usage-nav button[data-usage-shift] { flex: none; width: 18px; height: 18px; padding: 0; border: 0; border-radius: 4px; background: transparent; color: inherit; font: inherit; font-size: 14px; line-height: 1; cursor: pointer; }
        #deck-metrics-strip .usage-nav button[data-usage-shift]:hover:enabled { color: var(--foreground, #ebebeb); background: color-mix(in srgb, var(--foreground, #ebebeb) 8%, transparent); }
        #deck-metrics-strip .usage-nav button[data-usage-shift]:disabled { opacity: .35; cursor: default; }
        #deck-metrics-strip .usage-range { flex: 0 1 auto; min-width: 0; display: inline-flex; align-items: center; height: 20px; padding: 0 5px; font-size: 11.5px; line-height: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        #deck-metrics-strip button.usage-range { gap: 3px; border: 0; border-radius: 4px; background: transparent; color: inherit; font: inherit; cursor: pointer; }
        #deck-metrics-strip button.usage-range:hover, #deck-metrics-strip button.usage-range[aria-expanded="true"] { color: var(--foreground, #ebebeb); background: color-mix(in srgb, var(--foreground, #ebebeb) 8%, transparent); }
        #deck-metrics-strip .usage-range-text { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        #deck-metrics-strip .usage-range-caret { flex: none; font-size: 9px; opacity: .7; transition: transform .14s ease; }
        #deck-metrics-strip .usage-range[aria-expanded="true"] .usage-range-caret { transform: rotate(180deg); }
        #deck-metrics-strip .usage-nav-total { flex: 0 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; margin-left: auto; white-space: nowrap; color: var(--foreground, #ebebeb); color: color-mix(in srgb, var(--foreground, #ebebeb) 88%, transparent); }
        #deck-metrics-strip .usage-bars { display: flex; gap: 3px; height: 72px; margin-bottom: 14px; border-bottom: 1px solid var(--border, rgba(142, 142, 147, 0.24)); }
        #deck-metrics-strip .usage-bar { position: relative; flex: 1 1 0; min-width: 0; display: flex; flex-direction: column; align-items: center; }
        #deck-metrics-strip .usage-bar-stack { display: flex; flex-direction: column-reverse; width: 100%; max-width: 16px; min-height: 2px; border-radius: 2px 2px 0 0; overflow: hidden; }
        #deck-metrics-strip .usage-bar-x { position: absolute; top: 100%; left: 50%; transform: translateX(-50%); font-size: 9.5px; line-height: 14px; white-space: nowrap; color: var(--muted-foreground, #8e8e93); }
        #deck-metrics-strip .usage-models { display: flex; flex-direction: column; gap: var(--agy-row-gap, 4px); }
        #deck-metrics-strip .usage-model { display: grid; grid-template-columns: 10px minmax(0, 1fr) auto auto; align-items: center; column-gap: 8px; }
        #deck-metrics-strip .usage-dot { width: 10px; height: 10px; border-radius: 3px; }
        #deck-metrics-strip .usage-model-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        #deck-metrics-strip .usage-model-share { min-width: 30px; text-align: right; color: var(--muted-foreground, #8e8e93); }
        #deck-metrics-strip .usage-model-tokens { min-width: 40px; text-align: right; white-space: nowrap; font-weight: 500; color: var(--foreground, #ebebeb); color: color-mix(in srgb, var(--foreground, #ebebeb) 88%, transparent); }
        #deck-metrics-strip .usage-title[data-usage-tip] { cursor: help; }
        #deck-metrics-strip .usage-total[data-usage-tip], #deck-metrics-strip .usage-model[data-usage-tip], #deck-metrics-strip .usage-nav-total[data-usage-tip] { border-radius: 4px; transition: background .1s ease; }
        #deck-metrics-strip .usage-total[data-usage-tip]:hover, #deck-metrics-strip .usage-total[data-usage-tip][data-tip-active],
        #deck-metrics-strip .usage-model[data-usage-tip]:hover, #deck-metrics-strip .usage-model[data-usage-tip][data-tip-active],
        #deck-metrics-strip .usage-nav-total[data-usage-tip]:hover, #deck-metrics-strip .usage-nav-total[data-usage-tip][data-tip-active] { background: color-mix(in srgb, var(--foreground, #ebebeb) 6%, transparent); }
        #deck-metrics-strip .usage-cell[data-usage-tip]:hover, #deck-metrics-strip .usage-cell[data-usage-tip][data-tip-active] { position: relative; z-index: 1; box-shadow: 0 0 0 1.5px color-mix(in srgb, var(--foreground, #ebebeb) 72%, transparent); }
        #deck-metrics-strip .usage-bar[data-usage-tip] { border-radius: 3px 3px 0 0; transition: background .1s ease; }
        #deck-metrics-strip .usage-bar[data-usage-tip]:hover, #deck-metrics-strip .usage-bar[data-usage-tip][data-tip-active] { background: color-mix(in srgb, var(--foreground, #ebebeb) 7%, transparent); }
        #deck-metrics-strip .usage-calendar { position: fixed; inset: auto; margin: 0; top: 0; left: 0; z-index: 1000002; box-sizing: border-box; width: 224px; max-width: calc(100vw - 16px); padding: 8px; border-radius: 8px; border: 1px solid color-mix(in srgb, var(--border, rgba(142, 142, 147, 0.32)) 90%, transparent); background: var(--agy-panel-bg, color-mix(in srgb, var(--card, #222225) 97%, var(--background, #141414))); color: var(--foreground, #ebebeb); box-shadow: 0 8px 24px rgba(0, 0, 0, .38), 0 1px 3px rgba(0, 0, 0, .22); font-size: 11.5px; font-variant-numeric: tabular-nums; backdrop-filter: var(--agy-panel-blur, blur(8px)); -webkit-backdrop-filter: var(--agy-panel-blur, blur(8px)); }
        #deck-metrics-strip .usage-calendar[hidden], #deck-metrics-strip .usage-calendar[popover]:not(:popover-open) { display: none; }
        #deck-metrics-strip .usage-cal-head { display: flex; align-items: center; justify-content: space-between; gap: 6px; margin-bottom: 6px; }
        #deck-metrics-strip .usage-cal-title { font-weight: 600; font-size: 12px; color: var(--foreground, #ebebeb); }
        #deck-metrics-strip .usage-cal-nav { flex: none; width: 22px; height: 22px; padding: 0; border: 0; border-radius: 4px; background: transparent; color: var(--muted-foreground, #8e8e93); font: inherit; font-size: 14px; line-height: 1; cursor: pointer; }
        #deck-metrics-strip .usage-cal-nav:hover:enabled { color: var(--foreground, #ebebeb); background: color-mix(in srgb, var(--foreground, #ebebeb) 8%, transparent); }
        #deck-metrics-strip .usage-cal-nav:disabled { opacity: .3; cursor: default; }
        #deck-metrics-strip .usage-cal-weekdays { display: grid; grid-template-columns: repeat(7, 1fr); gap: 2px; margin-bottom: 3px; text-align: center; font-size: 10px; color: var(--muted-foreground, #8e8e93); }
        #deck-metrics-strip .usage-cal-days { display: grid; grid-template-columns: repeat(7, 1fr); gap: 2px; }
        #deck-metrics-strip .usage-cal-months { display: grid; grid-template-columns: repeat(3, 1fr); gap: 4px; }
        #deck-metrics-strip .usage-cal-cell { position: relative; display: flex; flex-direction: column; align-items: center; justify-content: center; height: 26px; padding: 0; border: 0; border-radius: 5px; background: transparent; color: var(--foreground, #ebebeb); font: inherit; font-size: 11px; line-height: 1; cursor: pointer; }
        #deck-metrics-strip .usage-cal-month { height: 30px; font-size: 11.5px; }
        #deck-metrics-strip .usage-cal-cell:hover:enabled { background: color-mix(in srgb, var(--foreground, #ebebeb) 10%, transparent); }
        #deck-metrics-strip .usage-cal-cell[data-outside] { color: var(--muted-foreground, #8e8e93); opacity: .55; }
        #deck-metrics-strip .usage-cal-cell[data-in-range] { background: color-mix(in srgb, #388bfd 16%, transparent); }
        #deck-metrics-strip .usage-cal-cell[data-today] { box-shadow: inset 0 0 0 1px color-mix(in srgb, #388bfd 65%, transparent); }
        #deck-metrics-strip .usage-cal-cell[data-selected] { background: #388bfd; color: #fff; font-weight: 600; opacity: 1; }
        #deck-metrics-strip .usage-cal-cell:disabled { opacity: .28; cursor: default; }
        #deck-metrics-strip .usage-cal-dot { width: 4px; height: 4px; border-radius: 50%; background: #388bfd; margin-top: 2px; flex: none; }
        #deck-metrics-strip .usage-cal-cell[data-selected] .usage-cal-dot { background: #fff; }
        #deck-metrics-strip .usage-cal-foot { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-top: 6px; padding-top: 6px; border-top: 1px solid color-mix(in srgb, var(--border, rgba(142, 142, 147, 0.24)) 70%, transparent); font-size: 10.5px; color: var(--muted-foreground, #8e8e93); }
        #deck-metrics-strip .usage-cal-legend { display: inline-flex; align-items: center; gap: 4px; }
        #deck-metrics-strip .usage-cal-legend .usage-cal-dot { margin-top: 0; }
        #deck-metrics-strip .usage-cal-today { padding: 2px 6px; border: 0; border-radius: 4px; background: color-mix(in srgb, var(--foreground, #ebebeb) 8%, transparent); color: var(--foreground, #ebebeb); font: inherit; font-size: 10.5px; cursor: pointer; }
        #deck-metrics-strip .usage-cal-today:hover:enabled { background: color-mix(in srgb, var(--foreground, #ebebeb) 14%, transparent); }
        #deck-metrics-strip .usage-cal-today:disabled { opacity: .35; cursor: default; }
        #deck-metrics-strip .usage-tooltip { position: fixed; inset: auto; margin: 0; top: 0; left: 0; z-index: 1000003; pointer-events: none; box-sizing: border-box; width: max-content; max-width: min(296px, calc(100vw - 16px)); padding: 8px 10px; border-radius: 8px; border: 1px solid color-mix(in srgb, var(--border, rgba(142, 142, 147, 0.32)) 90%, transparent); background: var(--agy-panel-bg, color-mix(in srgb, var(--card, #222225) 96%, var(--background, #141414))); color: var(--foreground, #ebebeb); box-shadow: 0 6px 20px rgba(0, 0, 0, .38), 0 1px 3px rgba(0, 0, 0, .22); font-size: 11.5px; line-height: 1.45; font-variant-numeric: tabular-nums; backdrop-filter: var(--agy-panel-blur, blur(8px)); -webkit-backdrop-filter: var(--agy-panel-blur, blur(8px)); }
        #deck-metrics-strip .usage-tooltip[hidden], #deck-metrics-strip .usage-tooltip[popover]:not(:popover-open) { display: none; }
        #deck-metrics-strip .usage-tip-head { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; }
        #deck-metrics-strip .usage-tip-title { font-weight: 600; color: var(--foreground, #ebebeb); white-space: nowrap; }
        #deck-metrics-strip .usage-tip-meta { font-size: 11px; color: var(--muted-foreground, #8e8e93); white-space: nowrap; }
        #deck-metrics-strip .usage-tip-total { margin-top: 2px; font-size: 12.5px; font-weight: 600; color: var(--foreground, #ebebeb); }
        #deck-metrics-strip .usage-tip-rows { display: flex; flex-direction: column; gap: 2px; margin-top: 6px; padding-top: 6px; border-top: 1px solid color-mix(in srgb, var(--border, rgba(142, 142, 147, 0.24)) 70%, transparent); }
        #deck-metrics-strip .usage-tip-rows:first-child { margin-top: 0; padding-top: 0; border-top: 0; }
        #deck-metrics-strip .usage-tip-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
        #deck-metrics-strip .usage-tip-k { display: inline-flex; align-items: center; gap: 6px; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--muted-foreground, #8e8e93); }
        #deck-metrics-strip .usage-tip-dot { width: 7px; height: 7px; border-radius: 2px; flex: none; }
        #deck-metrics-strip .usage-tip-v { flex: none; font-weight: 500; color: color-mix(in srgb, var(--foreground, #ebebeb) 92%, transparent); white-space: nowrap; }
        #deck-metrics-strip .usage-tip-foot { margin-top: 6px; padding-top: 5px; border-top: 1px solid color-mix(in srgb, var(--border, rgba(142, 142, 147, 0.24)) 70%, transparent); font-size: 10.5px; color: var(--muted-foreground, #8e8e93); overflow-wrap: anywhere; }
        #deck-metrics-strip .usage-tip-prose { color: color-mix(in srgb, var(--foreground, #ebebeb) 90%, transparent); overflow-wrap: anywhere; }
        #deck-metrics-strip [data-generation-block]:not([hidden]) + [data-turn-metrics-block] { border-top: 0; padding-top: 0; margin-top: var(--agy-section-gap); }
        #deck-metrics-strip .generation-heading { margin-bottom: var(--agy-row-gap); }
        #deck-metrics-strip .dk-q-group { margin: 0; }
        #deck-metrics-strip .dk-q-group + .dk-q-group { margin-top: calc(var(--agy-section-gap) + 4px); padding-top: 0; border-top: 0; }
        #deck-metrics-strip .dk-q-title { margin-bottom: var(--agy-row-gap); }
        #deck-metrics-strip .dk-q-row { margin-bottom: var(--agy-row-gap); }
        #deck-metrics-strip .dk-q-row:last-child { margin-bottom: 0; }
        #deck-metrics-strip[data-panel-layout="matched"] .dk-ctx-pop > .dk-panel-content { height: 100%; display: flex; flex-direction: column; justify-content: space-between; }
        #deck-metrics-strip[data-panel-layout="matched"] .dk-quota-pop > .dk-panel-content { height: 100%; align-content: space-between; }
        #deck-metrics-strip[data-label-case="lowercase"] .dk-cache-left,
        #deck-metrics-strip[data-label-case="lowercase"] .dk-used-pct,
        #deck-metrics-strip[data-label-case="lowercase"] .dk-item-label,
        #deck-metrics-strip[data-label-case="lowercase"] .turn-bar-label,
        #deck-metrics-strip[data-label-case="lowercase"] .turn-bar-short,
        #deck-metrics-strip[data-label-case="lowercase"] .dk-q-label { text-transform: lowercase; }
        /* Context breakdown / turn metrics: columns (vertical lines) or rows (marker + label + values). */
        #deck-metrics-strip:not([data-context-layout="rows"]) .dk-item-pct { display: none; }
        #deck-metrics-strip[data-column-percent="true"]:not([data-context-layout="rows"]) .dk-item-pct { display: block; }
        #deck-metrics-strip[data-column-label="false"]:not([data-context-layout="rows"]) .dk-item-label,
        #deck-metrics-strip[data-column-value="false"]:not([data-context-layout="rows"]) .dk-item-k { display: none; }
        #deck-metrics-strip[data-context-layout="rows"] .dk-list { grid-template-columns: auto minmax(0, 1fr) auto auto; column-gap: 8px; align-items: center; }
        #deck-metrics-strip[data-context-layout="rows"] .dk-item-row,
        #deck-metrics-strip[data-turn-layout="rows"] .turn-bar-item { grid-column: 1 / -1; display: grid; grid-template-columns: subgrid; align-items: center; }
        #deck-metrics-strip[data-context-layout="rows"] .dk-item-body { grid-column: 2 / -1; display: grid; grid-template-columns: subgrid; align-items: center; }
        #deck-metrics-strip[data-context-layout="rows"] .dk-item-label { grid-column: 1; grid-row: 1; }
        #deck-metrics-strip[data-context-layout="rows"] .dk-item-pct { grid-column: 2; grid-row: 1; justify-self: end; }
        #deck-metrics-strip[data-context-layout="rows"] .dk-item-k { grid-column: 3; grid-row: 1; justify-self: end; }
        #deck-metrics-strip[data-turn-layout="rows"] .turn-bar-list { grid-template-columns: auto minmax(0, 1fr) auto; column-gap: 8px; row-gap: var(--agy-row-gap); align-items: center; }
        #deck-metrics-strip[data-turn-layout="rows"] .turn-bar-label { grid-column: 2; grid-row: 1; display: block; }
        #deck-metrics-strip[data-turn-layout="rows"] .turn-bar-short { display: none; }
        #deck-metrics-strip[data-turn-layout="rows"] .turn-bar-item[data-turn-row="requests"] { container-type: normal; }
        #deck-metrics-strip[data-context-layout="rows"] .dk-item-pct { margin-right: 4px; }
        #deck-metrics-strip[data-turn-layout="rows"] .turn-bar-val { grid-column: 3; grid-row: 1; justify-self: end; }
        #deck-metrics-strip[data-context-layout="rows"] .dk-item-row > .dk-dot,
        #deck-metrics-strip[data-turn-layout="rows"] .turn-bar-line { grid-column: 1; grid-row: 1; align-self: center; width: 10px; height: 10px; margin: 0; border-radius: 3px; }
        #deck-metrics-strip[data-context-marker="dot"][data-context-layout="rows"] .dk-item-row > .dk-dot,
        #deck-metrics-strip[data-turn-marker="dot"][data-turn-layout="rows"] .turn-bar-line { border-radius: 50%; }
        #deck-metrics-strip[data-show-context-breakdown="false"] .dk-list { display: none; }
        #deck-metrics-strip[data-context-estimated] :is(.dk-cache-bar, .dk-list) { display: none; }
        #deck-metrics-strip .dk-item-label { order: var(--agy-order-label, 0); }
        #deck-metrics-strip .dk-item-k { order: var(--agy-order-value, 1); }
        #deck-metrics-strip .dk-item-pct { order: var(--agy-order-percent, 2); }
      </style>

      ${childAnchor ? '<span class="dk-pill" data-el="childModel" hidden></span>' : ''}
      ${childAnchor || mainOptions?.vscodeSidebar ? '' : `
      <div class="dk-grp" data-el="grpGit" hidden>
        <button type="button" class="dk-pill" aria-expanded="false">
          <svg class="dk-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 3v12m12-6a9 9 0 0 1-9 9"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="6" r="3"/></svg>
          <span class="dk-val dk-git-name" data-k="gitName"></span>
        </button>
        <div class="dk-pop dk-git-pop">
          <div class="dk-git-label"><span data-k="gitLabel"></span><span class="dk-git-kind" data-k="gitKind"></span></div>
          <button class="dk-git-copy" type="button"><span data-k="gitRef"></span></button>
          <div class="dk-git-label"><span data-i18n="gitPath"></span><span role="status"></span></div>
          <button class="dk-git-copy" type="button"><span data-k="gitPath"></span></button>
        </div>
      </div>`}
      <!-- Context Capsule + Popover -->
      <div class="dk-grp" data-el="grpCtx">
        <button type="button" class="dk-pill" aria-expanded="false">
          <svg class="dk-svg" data-el="ctxIconSvg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14c0 1.66 4.03 3 9 3s9-1.34 9-3V5"/><path d="M3 12c0 1.66 4.03 3 9 3s9-1.34 9-3"/></svg>
          <span class="dk-val" data-k="pillCtx">--%</span>
          <span class="dk-pill-cache" data-el="pillCacheHit" hidden><span><span data-i18n="cache"></span> <span data-k="pillCacheHitPct"></span></span></span>
          <span class="dk-speed" data-el="pillSpeed" hidden><span class="dk-speed-dot" aria-hidden="true"></span><span data-generation="speed"></span></span>
        </button>
        <div class="dk-pop dk-ctx-pop">
          <div class="dk-panel-content">
          <div class="dk-cache-bar" data-el="rowCacheHit">
            <div class="dk-cache-left"><span data-i18n="cache">Cache</span><span class="dk-cache-pct" data-k="valCacheHit" data-el="valCacheHitEl">0%</span><span class="dk-dot" data-el="dotCached" style="display:inline-flex;align-items:center;justify-content:center;background:transparent"></span></div>
            <span class="dk-cache-meter" data-el="cacheMeter" hidden><span data-el="cacheMeterFill"></span></span>
            <div class="dk-cache-k" data-k="valCacheHitK"></div>
          </div>
          <div class="dk-summary-row">
            <div class="dk-used-pct" data-context-tip="overview"><span data-k="usedPctText">0%</span> <span data-i18n="used">used</span></div>
            <div class="dk-used-frac" data-k="usedFrac" data-context-tip="overview">0 / --</div>
          </div>
          <div class="dk-track" data-context-tip="overview">
            <div class="dk-seg" data-el="segTurn0" style="width: 0%; background: #d4940a"></div>
            <div class="dk-seg" data-el="segRead" style="width: 0%; background: #388bfd"></div>
            <div class="dk-seg" data-el="segThink" style="width: 0%; background: #00b386"></div>
            <div class="dk-seg" data-el="segOut" style="width: 0%; background: #e86a24"></div>
            <div class="dk-seg" data-el="segEstimate" style="width: 0%; background: #8b949e"></div>
          </div>
          <div class="dk-list">
            <div class="dk-item-row" data-context-tip="turn0">
              <span class="dk-dot" style="background:#d4940a"></span>
              <div class="dk-item-body"><span class="dk-item-label" data-i18n="turn0">Turn0</span><span class="dk-item-k" data-k="valTurn0K">0</span><span class="dk-item-pct" data-k="valTurn0Pct">0%</span></div>
            </div>
            <div class="dk-item-row" data-context-tip="read">
              <span class="dk-dot" style="background:#388bfd"></span>
              <div class="dk-item-body"><span class="dk-item-label" data-i18n="read">Read</span><span class="dk-item-k" data-k="valReadK">0</span><span class="dk-item-pct" data-k="valReadPct">0%</span></div>
            </div>
            <div class="dk-item-row" data-context-tip="think">
              <span class="dk-dot" style="background:#00b386"></span>
              <div class="dk-item-body"><span class="dk-item-label" data-i18n="think">Think</span><span class="dk-item-k" data-k="valThinkK">0</span><span class="dk-item-pct" data-k="valThinkPct">0%</span></div>
            </div>
            <div class="dk-item-row" data-context-tip="write">
              <span class="dk-dot" style="background:#e86a24"></span>
              <div class="dk-item-body"><span class="dk-item-label" data-i18n="write">Write</span><span class="dk-item-k" data-k="valOutK">0</span><span class="dk-item-pct" data-k="valOutPct">0%</span></div>
            </div>
          </div>
          <div class="dk-generation" data-generation-block>
            ${presentation.generationMarkup()}
          </div>
          ${presentation.turnMetricsMarkup('dk-generation')}
          ${presentation.conversationUsageMarkup()}
          </div>
        </div>
      </div>

      <!-- Merged Quota Capsule (5h + Weekly) + Popover -->
      <div class="dk-grp" data-el="grpQuota">
        <button type="button" class="dk-pill dk-pill-quota" aria-expanded="false">
          <span class="dk-q-pair" data-el="pair5h">
            <svg class="dk-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.5 14"/></svg>
            <span class="dk-val" data-k="pill5h">--%</span>
          </span>
          <span class="dk-q-pair" data-el="pairWk">
            <svg class="dk-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
            <span class="dk-val" data-k="pillWk">--%</span>
          </span>
        </button>
        <div class="dk-pop dk-quota-pop" data-el="quotaPop"></div>
      </div>
      <!-- Optional Usage Capsule + Popover -->
      <div class="dk-grp" data-el="grpUsage" hidden>
        <button type="button" class="dk-pill dk-pill-usage" aria-expanded="false">
          <svg class="dk-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 19V11"/><path d="M12 19V5"/><path d="M19 19V14"/></svg>
          <span class="dk-val" data-k="pillUsage">--</span>
        </button>
        <div class="dk-pop dk-usage-pop" data-el="usagePop" hidden>
          <div class="dk-usage-scroll" data-el="usageScroll">
            <div class="dk-panel-content dk-usage-panels">
              <div class="usage-block" data-usage-block="activity" hidden></div>
              <div class="usage-block" data-usage-block="models" hidden></div>
            </div>
          </div>
        </div>
      </div>
      <div class="dk-grp" data-el="grpError" data-alert-mode="none" hidden>
        <button type="button" class="dk-pill" aria-expanded="false">
          <svg class="dk-svg" data-alert-icon="error" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v6"/><circle cx="12" cy="17" r=".6" fill="currentColor"/></svg>
          <svg class="dk-svg" data-alert-icon="queue" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.5 14"/></svg>
          <span class="dk-val" data-request-error="label"></span>
        </button>
        <div class="dk-pop dk-error-pop">
          <div class="dk-error-heading" data-request-error="heading"></div>
          <div data-request-error="detail"></div>
          <div class="dk-error-diagnostic" data-request-error="diagnostic"></div>
        </div>
      </div>
      <!-- Update Reminder Capsule + Popover (logically rightmost) -->
      <div class="dk-grp" data-el="grpUpdate" data-update-state="none" hidden>
        <button type="button" class="dk-pill dk-pill-update" aria-expanded="false">
          <svg class="dk-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 16V8"/><path d="m8.5 11.5 3.5-3.5 3.5 3.5"/></svg>
          <span class="dk-val" data-k="pillUpdate"></span>
        </button>
        <div class="dk-pop dk-update-pop" data-el="updatePop">
          <div class="dk-panel-content">
            <div class="dk-upd-head">
              <div class="dk-upd-head-main">
                <span class="dk-upd-title" data-upd="title"></span>
                <span class="dk-upd-release-wrap" data-upd="release-wrap" hidden>(<a class="dk-upd-link" data-upd="release" target="_blank" rel="noopener noreferrer">Release</a>)</span>
              </div>
              <button type="button" class="dk-upd-dismiss" data-upd="dismiss"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg></button>
            </div>
            <div class="dk-upd-progress" aria-hidden="true"></div>
            <div class="dk-upd-summary" data-upd="summary" hidden>
              <ul class="dk-upd-list" data-upd="summary-list"></ul>
            </div>
            <div class="dk-upd-status" data-upd="status"></div>
            <div class="dk-upd-diag-links">
              <a class="dk-upd-link" data-upd="release-fallback" target="_blank" rel="noopener noreferrer" hidden></a>
              <button type="button" class="dk-upd-link" data-upd="copy-diagnostics" hidden></button>
              <button type="button" class="dk-upd-link" data-upd="copy-prompt" hidden></button>
            </div>
            <div class="dk-upd-copy-status" data-upd="copy-status"></div>
            <textarea class="dk-upd-diag-field" data-upd="diagnostics" rows="5" readonly hidden></textarea>
            <div class="dk-upd-foot">
              <div class="dk-upd-foot-left">
                <button type="button" class="dk-upd-toggle" data-upd="notify" data-active="true" aria-pressed="true"><span data-upd="notify-label"></span><svg class="dk-upd-ico-on" viewBox="0 0 24 24" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg><svg class="dk-upd-ico-off" viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg></button>
                <button type="button" class="dk-upd-check" data-upd="check"></button>
              </div>
              <button type="button" class="dk-upd-primary" data-upd="update" hidden></button>
            </div>
          </div>
        </div>
      </div>
      <div class="usage-tooltip" data-el="usageTip" role="tooltip" hidden></div>
      <div class="usage-calendar" data-el="usageCal" role="dialog" aria-modal="false" hidden></div>
    `;

    // Keep the optional replacement model picker at the native trigger position.
    // Only the metrics get their own row above the VS Code composer toolbar.
    if (mainOptions?.vscodeSidebar) {
      const row = document.createElement('div');
      row.className = 'dk-vscode-row';
      row.style.cssText = 'position:absolute;inset:0 4px auto;display:flex;align-items:center;height:26px';
      row.append(...root.querySelectorAll(':scope > .dk-grp'));
      root.append(row);
      root.style.display = 'contents';
    }

    // Only native layout integration stays outside the shadow boundary.
    let nativeStyle = null;
    if (!childAnchor) {
    nativeStyle = document.getElementById('agy-capsule-native-layout');
    if (!nativeStyle) {
      nativeStyle = document.createElement('style');
      nativeStyle.id = 'agy-capsule-native-layout';
      document.head.appendChild(nativeStyle);
    }
    nativeStyle.textContent = `
        .agy-composer-footer:has(> div:first-child > [data-agy-metrics-row]) {
          position: relative; padding-top: 26px !important; height: auto !important;
        }
        .agy-composer-footer > div:first-child:has(> [data-agy-metrics-row]) {
          position: static !important; overflow: visible !important;
        }
        .agy-composer-footer button[data-deck-model-bubble="bubble"] {
          position: relative; width: 22px !important; min-width: 22px !important; max-width: 22px !important;
          overflow: hidden; padding: 0 !important; font-size: 0 !important; border-radius: 999px;
        }
        .agy-composer-footer button[data-deck-model-bubble="bubble"] > * { opacity: 0 !important; }
        [data-deck-agent-tag="on"] [data-testid="selected-agent-chip"] { display: none !important; }
        .agy-composer-footer button[data-deck-model-bubble="bubble"]::after { content: '⋯'; position: absolute; inset: 0; display: grid; place-items: center; font-size: 14px; pointer-events: none; }
        .agy-composer-footer button[data-deck-model-bubble="hidden"] {
          position: absolute !important; width: 0 !important; min-width: 0 !important; max-width: 0 !important;
          height: 0 !important; overflow: hidden !important; padding: 0 !important; margin: 0 !important;
          border: 0 !important; opacity: 0 !important; pointer-events: none !important;
        }
        .agy-composer-footer button[data-deck-turbo-collapsed="true"] {
          width: 28px !important; min-width: 28px !important; max-width: 28px !important;
          padding: 6px !important; gap: 0 !important; justify-content: center !important;
        }
        .agy-composer-footer button[data-deck-turbo-collapsed="true"] > :not(:first-child) { display: none !important; }
        .agy-composer-footer button[data-deck-turbo-collapsed="true"] > svg:first-child { width: 16px !important; height: 16px !important; flex-shrink: 0 !important; }
        .agy-composer-footer .dk-fl-squeezed {
          min-width: 0 !important;
          flex-shrink: 1 !important;
        }
        .agy-composer-footer .dk-model-squeezed {
          min-width: 0 !important;
          flex: 0 1 auto !important;
          overflow: hidden !important;
          max-width: 100% !important;
        }
        .agy-composer-footer .dk-model-squeezed .dk-squeeze-box,
        .agy-composer-footer .dk-model-squeezed .dk-squeeze-item {
          min-width: 0 !important;
          max-width: 100% !important;
          overflow: hidden !important;
          text-overflow: ellipsis !important;
          white-space: nowrap !important;
        }
        .agy-composer-footer .dk-model-squeezed .dk-squeeze-box,
        .agy-composer-footer .dk-model-squeezed-hard .dk-squeeze-item {
          flex-shrink: 1 !important;
        }
        .agy-composer-footer .dk-model-squeezed svg {
          flex-shrink: 0 !important;
        }
    `;
    }
    root._dispose = () => {
      release(root);
      host.remove();
      if (isMain && !document.querySelector('[data-agy-capsule-main]')) {
        document.getElementById('agy-capsule-native-layout')?.remove();
      }
      if (window.__agyCapsuleCleanup === root._dispose) delete window.__agyCapsuleCleanup;
    };
    host._dispose = root._dispose;
    if (!childAnchor && !mainOptions) window.__agyCapsuleCleanup = root._dispose;

    const groups = [...root.querySelectorAll('.dk-grp')];
    const overlays = groups.map(grp => grp.querySelector('.dk-pop')).filter(Boolean);
    const useTopLayer = overlays.length > 0 && overlays.every(pop => typeof pop.showPopover === 'function');
    if (useTopLayer) {
      for (const pop of overlays) pop.popover = 'manual';
    }
    const closePinned = root._closePinned = (dismiss = false) => {
      const pinned = root._pinnedGroup;
      if (pinned) {
        pinned.removeAttribute('data-pinned');
        if (dismiss) pinned.dataset.dismissed = 'true';
        pinned.querySelector('.dk-pill').setAttribute('aria-expanded', 'false');
        const pop = pinned.querySelector('.dk-pop');
        if (useTopLayer && pop.matches(':popover-open')) pop.hidePopover();
      }
      root._hideUsageOverlays?.();
      root._pinnedGroup = null;
      root.removeAttribute('data-pinned');
    };
    root._layoutPopovers = (grp = root._pinnedGroup || root.querySelector('.dk-grp:hover')) => {
      const candidate = grp && !grp.hidden && !grp.dataset.dismissed && !root.classList.contains('dk-hide-all')
        ? grp.querySelector('.dk-pop') : null;
      const pop = candidate && !candidate.hidden ? candidate : null;
      // Composer strips can sit in a stacking context below sibling overlays
      // such as the native Queued Messages tray or sidebar composer. Promote
      // the open panel into the browser's top layer so it renders above them.
      if (useTopLayer) {
        for (const overlay of overlays) {
          if (overlay !== pop && overlay.matches(':popover-open')) overlay.hidePopover();
        }
      }
      if (!pop && root.dataset.panelLayout !== 'matched') {
        root._fitPanelHeights?.();
        return;
      }
      // Constrain width before measuring heights or positioning; moving a panel
      // alone cannot make it fit inside a narrower clipping ancestor.
      let minLeft = 8;
      let maxRight = window.innerWidth - 8;
      for (let el = root; el && el !== document.documentElement; el = el.parentElement || el.getRootNode().host) {
        const cs = getComputedStyle(el);
        if (cs.overflowX === 'visible' && !/paint|strict|content/.test(cs.contain)) continue;
        const innerLeft = el.getBoundingClientRect().left + el.clientLeft;
        minLeft = Math.max(minLeft, innerLeft + 4);
        maxRight = Math.min(maxRight, innerLeft + el.clientWidth - 4);
      }
      const limit = `${Math.max(0, maxRight - minLeft)}px`;
      if (root.style.getPropertyValue('--dk-pop-max-width') !== limit) root.style.setProperty('--dk-pop-max-width', limit);
      root._fitPanelHeights?.();
      if (pop && useTopLayer && !pop.matches(':popover-open')) pop.showPopover();
      const width = pop?.getBoundingClientRect().width;
      if (!width) return;
      const pill = grp.querySelector('.dk-pill').getBoundingClientRect();
      const centeredLeft = pill.left + (pill.width - width) / 2;
      const left = Math.max(minLeft, Math.min(centeredLeft, maxRight - width));
      pop.style.left = Math.round(useTopLayer ? left : left - grp.getBoundingClientRect().left) + 'px';
      if (useTopLayer) pop.style.bottom = (innerHeight - pill.top + 8) + 'px';
    };
    for (const grp of groups) {
      grp.addEventListener('mouseenter', () => {
        root._refreshCacheTooltip?.();
        grp.removeAttribute('data-dismissed');
        const pop = grp.querySelector('.dk-pop');
        if (pop?.hidden) return;
        if (!root._pinnedGroup || root._pinnedGroup === grp) grp.querySelector('.dk-pill').setAttribute('aria-expanded', 'true');
        root._layoutPopovers(root._pinnedGroup || grp);
      });
      grp.addEventListener('mouseleave', () => {
        grp.removeAttribute('data-dismissed');
        if (root._pinnedGroup === grp) return;
        grp.querySelector('.dk-pill').setAttribute('aria-expanded', 'false');
        const pop = grp.querySelector('.dk-pop');
        if (pop) {
          if (useTopLayer && pop.matches(':popover-open')) pop.hidePopover();
          pop.style.left = '';
          pop.style.bottom = '';
        }
      });
      grp.querySelector('.dk-pill').addEventListener('click', (event) => {
        event.stopPropagation();
        root._refreshCacheTooltip?.();
        if (grp.dataset.el === 'grpQuota') {
          try { window.__agyCapsuleQuotaManualRefresh?.(); } catch {}
        }
        const pop = grp.querySelector('.dk-pop');
        if (pop?.hidden) return;
        const wasPinned = root._pinnedGroup === grp;
        closePinned();
        if (wasPinned) {
          grp.dataset.dismissed = 'true';
          root._layoutPopovers(grp);
        } else {
          grp.removeAttribute('data-dismissed');
          grp.dataset.pinned = 'true';
          root.dataset.pinned = 'true';
          root._pinnedGroup = grp;
          grp.querySelector('.dk-pill').setAttribute('aria-expanded', 'true');
          root._layoutPopovers(grp);
        }
      });
    }
    const gitPop = root.querySelector('.dk-git-pop');
    if (gitPop) {
      for (const button of root.querySelectorAll('.dk-git-copy')) {
        button.insertAdjacentHTML('beforeend', '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="8" y="8" width="13" height="13" rx="2"/><path d="M15 5V3H3v12h2"/></svg>');
        button.addEventListener('click', async () => {
          const status = gitPop.querySelector('[role="status"]');
          const labels = presentation.dictionaries[root.dataset.language] || presentation.dictionaries.en;
          try {
            await navigator.clipboard.writeText(button.querySelector('span').textContent);
            status.textContent = labels.gitCopied;
          } catch { status.textContent = labels.gitCopyFailed; }
          clearTimeout(gitPop._feedback);
          gitPop._feedback = setTimeout(() => { status.textContent = ''; }, 1500);
        });
      }
    }
    root._updateUi = { copyState: '', copyKind: '', copiedInstallKey: '', copyRequest: 0, latestData: null, latestLabels: null };
    const grpUpdateInit = root.querySelector('[data-el="grpUpdate"]');
    if (grpUpdateInit) {
      const updGet = name => grpUpdateInit.querySelector(`[data-upd="${name}"]`);
      const copyUpdateFailure = async (kind) => {
        const ui = root._updateUi;
        const u = ui.latestData;
        const t = ui.latestLabels || {};
        const install = u?.install;
        const upd = u?.update;
        if (!install || install.status !== 'error' || !upd) return;
        const req = ++ui.copyRequest;
        const installKey = JSON.stringify(install);
        const { step = 'footer-request', code, path, restored } = install.diagnostics || {};
        const diagnostics = 'agy-capsule update diagnostics\n' + JSON.stringify({
          system: u.diagnosticSystem, currentVersion: upd.currentVersion, targetVersion: upd.latestVersion,
          reason: install.reason, step, code, path, restored,
        }, null, 2);
        let text = diagnostics;
        if (kind === 'prompt') {
          const script = u.diagnosticSystem?.startsWith('win32') ? 'update.bat' : 'sh update.sh';
          const prompt = (t.versionUpdatePrompt || '')
            .replace('{release}', upd.releaseUrl || u.releasesUrl || '')
            .replace('{script}', script);
          const handoff = install.reason === 'locked' ? (t.versionPromptLocked || '').replace('{script}', script) : '';
          text = [prompt, handoff, diagnostics].filter(Boolean).join('\n\n');
        }
        let nextState = 'copied';
        try { await navigator.clipboard.writeText(text); }
        catch { nextState = 'manual'; }
        if (req !== ui.copyRequest) return;
        ui.copiedInstallKey = installKey;
        ui.copyKind = kind;
        ui.copyState = nextState;
        root._renderUpdateCopy?.(text);
      };
      updGet('update')?.addEventListener('click', (e) => {
        e.stopPropagation();
        const state = grpUpdateInit.dataset.updateState;
        const u = root._updateUi.latestData;
        if (state === 'check-error') window.__agyCapsuleUpdateAction?.({ type: 'check' });
        else if (u?.update?.latestVersion) window.__agyCapsuleUpdateAction?.({ type: 'install', version: u.update.latestVersion });
      });
      updGet('dismiss')?.addEventListener('click', (e) => {
        e.stopPropagation();
        const u = root._updateUi.latestData;
        window.__agyCapsuleUpdateAction?.({ type: 'dismiss', version: u?.update?.latestVersion || '' });
        closePinned(true);
      });
      updGet('check')?.addEventListener('click', (e) => {
        e.stopPropagation();
        window.__agyCapsuleUpdateAction?.({ type: 'check' });
      });
      updGet('notify')?.addEventListener('click', (e) => {
        e.stopPropagation();
        const enabled = root._updateUi.latestData?.notifyUpdates === true;
        window.__agyCapsuleUpdateAction?.({ type: 'toggleNotify', enabled: !enabled });
      });
      updGet('copy-diagnostics')?.addEventListener('click', (e) => { e.stopPropagation(); void copyUpdateFailure('diagnostics'); });
      updGet('copy-prompt')?.addEventListener('click', (e) => { e.stopPropagation(); void copyUpdateFailure('prompt'); });
    }
    const usageUi = createUsagePresentation(presentation.formatTokens, presentation.escapeHtml);
    const usageState = root._usageState = {
      ui: usageUi, scale: 'day', period: 'day', anchor: null, calendarOpen: false, calendarCursor: null,
      keys: { activity: '', models: '' }, tipTarget: null, tipPending: null, tipTimer: null, data: null, prefs: null, language: 'en',
    };
    const usagePopEl = root.querySelector('[data-el="usagePop"]');
    const usageScrollEl = root.querySelector('[data-el="usageScroll"]');
    const usageTipEl = root.querySelector('[data-el="usageTip"]');
    const usageCalEl = root.querySelector('[data-el="usageCal"]');
    if (useTopLayer) {
      if (usageTipEl) usageTipEl.popover = 'manual';
      if (usageCalEl) usageCalEl.popover = 'manual';
    }
    const clearUsageTipTimer = () => {
      if (usageState.tipTimer) { clearTimeout(usageState.tipTimer); usageState.tipTimer = null; }
      usageState.tipPending = null;
    };
    const hideUsageTip = () => {
      clearUsageTipTimer();
      if (usageState.tipTarget) {
        usageState.tipTarget.removeAttribute('data-tip-active');
        usageState.tipTarget = null;
      }
      if (usageTipEl) {
        if (useTopLayer && usageTipEl.matches(':popover-open')) usageTipEl.hidePopover();
        usageTipEl.hidden = true;
      }
    };
    const positionUsageTip = (target) => {
      if (!usageTipEl || usageTipEl.hidden) return;
      const anchor = target.getBoundingClientRect();
      const box = usageTipEl.getBoundingClientRect();
      const pad = 8, gap = 8;
      const vw = window.innerWidth || 320, vh = window.innerHeight || 500;
      let top = anchor.top - box.height - gap;
      if (top < pad && anchor.bottom + gap + box.height <= vh - pad) top = anchor.bottom + gap;
      top = Math.max(pad, Math.min(vh - box.height - pad, top));
      let left = anchor.left + anchor.width / 2 - box.width / 2;
      left = Math.max(pad, Math.min(vw - box.width - pad, left));
      usageTipEl.style.left = Math.round(left) + 'px';
      usageTipEl.style.top = Math.round(top) + 'px';
    };
    const showUsageTip = (target) => {
      if (!usageTipEl) return;
      const raw = target.getAttribute('data-usage-tip');
      if (!raw) { hideUsageTip(); return; }
      if (usageState.tipTarget !== target) {
        if (usageState.tipTarget) usageState.tipTarget.removeAttribute('data-tip-active');
        usageState.tipTarget = target;
        target.setAttribute('data-tip-active', '');
        usageTipEl.innerHTML = usageUi.tooltipHtml(raw);
      }
      usageTipEl.hidden = false;
      if (useTopLayer && !usageTipEl.matches(':popover-open')) usageTipEl.showPopover();
      positionUsageTip(target);
    };
    const scheduleUsageTip = (target) => {
      if (usageState.prefs?.usageTooltipDelay !== true) {
        clearUsageTipTimer();
        showUsageTip(target);
        return;
      }
      if (target === usageState.tipTarget && usageTipEl && !usageTipEl.hidden) {
        positionUsageTip(target);
        return;
      }
      if (target === usageState.tipPending) return;
      hideUsageTip();
      usageState.tipPending = target;
      usageState.tipTimer = setTimeout(() => {
        usageState.tipTimer = null;
        if (usageState.tipPending === target) {
          usageState.tipPending = null;
          showUsageTip(target);
        }
      }, 1000);
    };
    const positionUsageCal = () => {
      const anchor = usagePopEl?.querySelector('[data-usage-calendar-toggle]');
      if (!usageCalEl || usageCalEl.hidden || !anchor) return;
      const rect = anchor.getBoundingClientRect();
      const box = usageCalEl.getBoundingClientRect();
      const pad = 8, gap = 6;
      const vw = window.innerWidth || 320, vh = window.innerHeight || 500;
      let top = rect.bottom + gap;
      if (top + box.height > vh - pad && rect.top - gap - box.height >= pad) top = rect.top - box.height - gap;
      top = Math.max(pad, Math.min(vh - box.height - pad, top));
      let left = rect.left;
      left = Math.max(pad, Math.min(vw - box.width - pad, left));
      usageCalEl.style.left = Math.round(left) + 'px';
      usageCalEl.style.top = Math.round(top) + 'px';
    };
    const renderUsageCal = () => {
      if (!usageCalEl) return;
      if (!usageState.calendarOpen || !usageState.data || usageState.prefs?.showModelUsage !== true || usageState.period === 'month') {
        if (useTopLayer && usageCalEl.matches(':popover-open')) usageCalEl.hidePopover();
        usageCalEl.hidden = true;
        return;
      }
      usageCalEl.innerHTML = usageUi.calendarHtml(usageState.data, {
        today: usageUi.localDay(Date.now()),
        period: usageState.period,
        anchor: usageState.anchor,
        cursor: usageState.calendarCursor,
        language: usageState.language,
      });
      usageCalEl.hidden = false;
      if (useTopLayer && !usageCalEl.matches(':popover-open')) usageCalEl.showPopover();
      positionUsageCal();
    };
    const closeUsageCal = (redraw = true) => {
      if (!usageState.calendarOpen) return;
      usageState.calendarOpen = false;
      usageState.calendarCursor = null;
      if (usageCalEl) {
        if (useTopLayer && usageCalEl.matches(':popover-open')) usageCalEl.hidePopover();
        usageCalEl.hidden = true;
      }
      if (redraw) root._renderUsagePanels?.();
    };
    root._hideUsageOverlays = () => {
      hideUsageTip();
      closeUsageCal(false);
    };
    root._renderUsagePanels = () => {
      if (!usagePopEl) return;
      const showActivity = usageState.prefs?.showUsageActivity === true;
      const showModels = usageState.prefs?.showModelUsage === true;
      const hasPop = showActivity || showModels;
      usagePopEl.hidden = !hasPop;
      usagePopEl.dataset.usageCols = showActivity && showModels ? '2' : '1';
      if (!hasPop) {
        hideUsageTip();
        closeUsageCal(false);
        return;
      }
      if (!showModels) closeUsageCal(false);
      const common = { today: usageUi.localDay(Date.now()), language: usageState.language };
      const views = {
        activity: { ...common, scale: usageState.scale },
        models: { ...common, period: usageState.period, anchor: usageState.anchor, calendarOpen: usageState.calendarOpen, showUnread: !showActivity },
      };
      for (const [name, enabled] of [['activity', showActivity], ['models', showModels]]) {
        const block = usagePopEl.querySelector(`[data-usage-block="${name}"]`);
        if (!block) continue;
        if (block.hidden === enabled) block.hidden = !enabled;
        if (!enabled) continue;
        const key = JSON.stringify([usageState.data, views[name]]);
        if (key === usageState.keys[name]) continue;
        usageState.keys[name] = key;
        hideUsageTip();
        block.innerHTML = name === 'activity'
          ? usageUi.activityHtml(usageState.data, views.activity)
          : usageUi.modelsHtml(usageState.data, views.models);
      }
      if (usageState.calendarOpen) renderUsageCal();
    };
    usageCalEl?.addEventListener('click', (event) => {
      event.stopPropagation();
      const calControl = event.target?.closest?.('[data-usage-cal-nav], [data-usage-cal-pick], [data-usage-cal-today]');
      if (!calControl || calControl.disabled) return;
      const today = usageUi.localDay(Date.now());
      const earliest = (usageState.data?.days || []).find(item => item?.date && item.date <= today)?.date || '2000-01-01';
      if (calControl.dataset.usageCalNav) {
        const delta = Number(calControl.dataset.usageCalNav) || 0;
        if (usageState.period === 'week') {
          const maxYear = Number(today.slice(0, 4));
          const minYear = Math.min(maxYear, Number(earliest.slice(0, 4)));
          const cur = Number(String(usageState.calendarCursor || (usageState.anchor || today).slice(0, 4)).slice(0, 4));
          usageState.calendarCursor = String(Math.max(minYear, Math.min(maxYear, cur + delta)));
        } else {
          const maxYm = today.slice(0, 7);
          const minYm = earliest.slice(0, 7) < maxYm ? earliest.slice(0, 7) : maxYm;
          const cur = usageState.calendarCursor || (usageState.anchor || today).slice(0, 7);
          const next = usageUi.addMonths(cur, delta);
          usageState.calendarCursor = next > maxYm ? maxYm : next < minYm ? minYm : next;
        }
        renderUsageCal();
        return;
      }
      if (calControl.dataset.usageCalPick) {
        const picked = calControl.dataset.usageCalPick;
        usageState.anchor = picked >= today ? null : picked;
        closeUsageCal(false);
        root._renderUsagePanels();
        return;
      }
      if ('usageCalToday' in calControl.dataset) {
        usageState.anchor = null;
        closeUsageCal(false);
        root._renderUsagePanels();
      }
    });
    usagePopEl?.addEventListener('click', (event) => {
      event.stopPropagation();
      const control = event.target?.closest?.('[data-usage-scale], [data-usage-period], [data-usage-shift], [data-usage-calendar-toggle]');
      if (!control || control.disabled) {
        if (usageState.calendarOpen) closeUsageCal();
        return;
      }
      if ('usageCalendarToggle' in control.dataset) {
        if (usageState.calendarOpen) closeUsageCal();
        else if (usageState.data && usageState.prefs?.showModelUsage === true && usageState.period !== 'month') {
          hideUsageTip();
          const today = usageUi.localDay(Date.now());
          const effective = usageState.anchor || today;
          usageState.calendarOpen = true;
          usageState.calendarCursor = usageState.period === 'week' ? effective.slice(0, 4) : effective.slice(0, 7);
          root._renderUsagePanels();
          renderUsageCal();
        }
        return;
      }
      const { usageScale: scale, usagePeriod: period, usageShift: shift } = control.dataset;
      if (scale) usageState.scale = scale;
      if (period) { usageState.period = period; usageState.anchor = null; closeUsageCal(false); }
      if (shift) {
        const today = usageUi.localDay(Date.now());
        const next = usageUi.stepAnchor(usageState.anchor || today, usageState.period, Number(shift), today);
        usageState.anchor = next >= today ? null : next;
        closeUsageCal(false);
      }
      root._renderUsagePanels();
      root._layoutPopovers();
    });
    usagePopEl?.addEventListener('pointerover', (event) => {
      const target = event.target?.closest?.('[data-usage-tip]');
      if (target) scheduleUsageTip(target);
      else hideUsageTip();
    });
    usagePopEl?.addEventListener('pointerleave', hideUsageTip);
    usageScrollEl?.addEventListener('scroll', () => {
      hideUsageTip();
      if (usageState.calendarOpen) closeUsageCal();
    }, { passive: true });
    root._onOutsideClick = (event) => { if (!event.composedPath().includes(root)) closePinned(); };
    root._onEscape = (event) => {
      if (event.key !== 'Escape') return;
      closePinned(true);
      for (const grp of groups) {
        grp.dataset.dismissed = 'true';
        grp.querySelector('.dk-pill').setAttribute('aria-expanded', 'false');
      }
      root._layoutPopovers();
    };
    document.addEventListener('click', root._onOutsideClick, true);
    document.addEventListener('keydown', root._onEscape);
    root._onResize = () => root._scheduleLayout?.();
    window.addEventListener('resize', root._onResize);
    root.querySelector('[data-el="rowCacheHit"]').addEventListener('mouseenter', () => root._refreshCacheTooltip?.());
  }

  if (sideAnchor) {
    const mountAt = sideFooter || footerLeft;
    if (host.parentElement !== mountAt) mountAt.appendChild(host);
    if (sideFooter) host.style.cssText = host.hidden ? 'display:none' : 'display:contents';
  } else if (!footerLeft.contains(host)) {
    footerLeft.appendChild(host);
  }
  const labels = presentation.apply(root, d.prefs);
  if (!childAnchor && typeof presentation.panelSurface === 'function') {
    const surface = presentation.panelSurface(d.prefs, undefined, root);
    const docStyle = document.documentElement?.style;
    if (docStyle) {
      for (const [prop, val] of [
        ['--agy-panel-bg', surface.bg],
        ['--agy-panel-bg-solid', surface.bgSolid],
        ['--agy-panel-bg-menu', surface.bgMenu],
        ['--agy-panel-blur', surface.blur],
        ['--agy-panel-fg', surface.fg],
      ]) {
        if (val) docStyle.setProperty(prop, val);
        else docStyle.removeProperty(prop);
      }
    }
  }
  const showSessionCapsule = d.prefs?.showSessionCapsule !== false;
  const grpGit = root.querySelector('[data-el="grpGit"]');
  if (grpGit) grpGit.hidden = !d.git;
  const grpCtx = root.querySelector('[data-el="grpCtx"]');
  const contextPill = grpCtx.querySelector('.dk-pill');
  const showPillCacheHit = showSessionCapsule && (!childAnchor || !!sideFooter) && d.prefs?.showCacheHitInFooter === true
    && !d.contextEstimated && d.cache.contextTokens > 0 && Number.isFinite(d.cache.cachedIn);
  contextPill.querySelector('[data-el="pillCacheHit"]').hidden = !showPillCacheHit;
  const pillSpeed = root.querySelector('[data-el="pillSpeed"]');
  const tps = d.turnSpeed?.generation?.tps;
  const hasSpeed = Number.isFinite(tps) && tps >= 0;
  const motionEnabled = d.prefs?.speedAnimation === true;
  const cancelBtnVisible = !!(sideFooter || (!childAnchor && footerLeft))?.parentElement?.querySelector('[data-testid="input-cancel-button"]');
  const running = !!d.turnSpeed?.hasActiveStep || cancelBtnVisible;
  const showPillSpeed = showSessionCapsule && d.requestTimingAvailable !== false && d.prefs?.showSpeed !== false
    && (childAnchor && !sideFooter ? hasSpeed || (running && motionEnabled) : !!d.turnSpeed || running);
  pillSpeed.hidden = !showPillSpeed;
  const childTurnOnly = !!(childAnchor && showSessionCapsule && !d.hasContext && d.turnMetrics && d.prefs?.showTurnMetrics !== false);
  let childContext;
  if (childAnchor) {
    root.style.maxWidth = sideFooter ? '' : 'calc(100% - 12px)';
    const model = root.querySelector('[data-el="childModel"]');
    const modelName = d.subagent?.model || '';
    model.hidden = !modelName;
    if (model.textContent !== modelName) model.textContent = modelName;
    model.title = labels.childRequestModel + ': ' + modelName;
    childContext = contextPill.parentElement;
    childContext.hidden = !showSessionCapsule || (!d.hasContext && !childTurnOnly);
    root.toggleAttribute('data-child-turn-only', childTurnOnly);
    // Speed alone needs no context button or empty popover.
    const speedParent = childContext.hidden ? root : contextPill;
    if (pillSpeed.parentElement !== speedParent) {
      if (speedParent === root) root.insertBefore(pillSpeed, childContext);
      else contextPill.appendChild(pillSpeed);
    }
  } else {
    grpCtx.hidden = !showSessionCapsule;
    effortEffects().applySidecarPrefs(d.prefs, window);
    syncModelPicker(root, footerLeft, d.prefs, labels, findFooterLeft,
      presentation.dictionaries[d.prefs?.settingsLanguage] || labels);
  }
  root.toggleAttribute('data-context-estimated', d.contextEstimated);
  presentation.renderContextTooltips(root, d.contextData, labels);
  const now = Date.now();
  const alerts = presentation.renderAlerts(root, { ...d.contextData, requestError: d.requestError, turnQueue: d.turnQueue }, d.prefs, labels, now, cancelBtnVisible || !!d.turnQueue?.hasPendingPlanner);
  const showQuotaCapsule = d.prefs?.showQuotaCapsule !== false;
  root.querySelector('[data-el="grpQuota"]').hidden = !showQuotaCapsule || (!!childAnchor && !sideFooter) || d.cloudPaygo || d.hideQuota;
  const grpUsage = root.querySelector('[data-el="grpUsage"]');
  const showUsageCapsule = !(!!childAnchor && !sideFooter) && d.prefs?.showUsageCapsule === true;
  if (grpUsage) {
    grpUsage.hidden = !showUsageCapsule;
    const uState = root._usageState;
    if (uState) {
      uState.data = d.usageData ?? null;
      uState.prefs = d.prefs || null;
      uState.language = root.dataset.language || d.prefs?.language || 'en';
      if (showUsageCapsule) {
        const pillUsageText = uState.data && Array.isArray(uState.data.days)
          ? presentation.formatTokens(uState.ui.usageTotals(uState.data, uState.ui.localDay(now)).today)
          : '--';
        const pillUsageEl = root.querySelector('[data-k="pillUsage"]');
        if (pillUsageEl && pillUsageEl.textContent !== pillUsageText) pillUsageEl.textContent = pillUsageText;
        const usagePill = grpUsage.querySelector('.dk-pill');
        usagePill?.setAttribute('aria-label', labels.usageCapsule + (pillUsageText !== '--' ? ': ' + pillUsageText : ''));
        root._renderUsagePanels?.();
      } else {
        root._hideUsageOverlays?.();
      }
    }
  }
  if (childAnchor) host.hidden = !alerts.visible && childContext.hidden && !showPillSpeed && root.querySelector('[data-el="childModel"]').hidden
    && root.querySelector('[data-el="grpQuota"]').hidden && (!grpUsage || grpUsage.hidden);
  if (childAnchor) host.style.display = host.hidden ? 'none' : sideFooter ? 'contents' : 'block';
  const grpUpdate = root.querySelector('[data-el="grpUpdate"]');
  let updateCapsuleVisible = false;
  if (grpUpdate) {
    const u = !childAnchor ? d.updateState : null;
    const uUi = root._updateUi;
    if (uUi) { uUi.latestData = u; uUi.latestLabels = labels; }
    const showUpdateCapsule = d.prefs?.notifyUpdates === true && d.prefs?.showUpdateCapsule !== false;
    const showUpdate = Boolean(u?.update);
    const install = u?.install || null;
    const checkResult = u?.checkResult || null;
    const uState = showUpdate ? (install?.status || 'available')
      : u?.checking ? 'checking'
      : checkResult?.status === 'error' ? 'check-error'
      : checkResult?.status === 'current' ? 'current' : '';
    updateCapsuleVisible = Boolean(!childAnchor && showUpdateCapsule && uState);
    grpUpdate.hidden = !updateCapsuleVisible;
    grpUpdate.dataset.updateState = updateCapsuleVisible ? (uState || 'none') : 'none';
    if (updateCapsuleVisible) {
      const updGet = name => grpUpdate.querySelector(`[data-upd="${name}"]`);
      const setTxt = (el, val) => { if (el && el.textContent !== val) el.textContent = val; };
      const busy = ['updating', 'updated'].includes(install?.status);
      const installFailed = uState === 'error';
      const checkFailed = uState === 'check-error';
      const lang = root.dataset.language || d.prefs?.language || 'en';
      const rateLimitMsg = retryAt => {
        if (!Number.isFinite(retryAt)) return labels.versionRateLimit || '';
        const time = new Intl.DateTimeFormat(lang, {
          hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
        }).format(retryAt);
        return (labels.versionRateLimitUntil || '').replace('{time}', time);
      };
      const pillText = uState === 'updating' ? (labels.versionUpdating || 'Updating…')
        : uState === 'updated' ? (labels.versionUpdate || 'Updated')
        : uState === 'checking' ? (labels.versionChecking || 'Checking…')
        : uState === 'check-error' ? (labels.versionCheckFailed || 'Check failed')
        : uState === 'error' ? (labels.versionUpdateFailed || 'Update failed')
        : uState === 'current' ? (labels.versionUpToDate || 'Up to date')
        : ('v' + (u.update?.latestVersion || ''));
      setTxt(grpUpdate.querySelector('[data-k="pillUpdate"]'), pillText);
      const updPill = grpUpdate.querySelector('.dk-pill');
      const downloadFailed = ['timeout', 'download', 'redirect'].includes(install?.reason);
      const titleText = ({
        checking: labels.versionChecking,
        current: labels.versionUpToDate,
        'check-error': labels.versionCheckFailed,
        updating: labels.versionUpdating,
        updated: labels.versionUpdated,
        error: downloadFailed ? labels.versionDownloadFailed : labels.versionUpdateFailed,
        available: showUpdate ? `${u.update.currentVersion} → ${u.update.latestVersion}` : '',
      })[uState] || '';
      setTxt(updGet('title'), titleText);
      updPill?.setAttribute('aria-label', titleText || pillText);
      const summaryBox = updGet('summary');
      const summaryList = updGet('summary-list');
      const summaryMap = u.update?.releaseSummary;
      const summaryItems = summaryMap && typeof summaryMap === 'object'
        ? (lang === 'zh-TW' ? (summaryMap['zh-TW'] || summaryMap.zh || summaryMap.default || summaryMap.en)
          : String(lang).startsWith('zh') ? (summaryMap.zh || summaryMap['zh-TW'] || summaryMap.default || summaryMap.en)
          : (summaryMap.en || summaryMap.default || summaryMap.zh || summaryMap['zh-TW'])) || []
        : [];
      const showSummary = Boolean(showUpdate && Array.isArray(summaryItems) && summaryItems.length > 0);
      if (summaryBox && summaryList) {
        summaryBox.hidden = !showSummary;
        if (showSummary) {
          const html = summaryItems.map(item => {
            const titlePart = item.title ? `<span class="dk-upd-item-title">${escapeHtml(item.title)}</span>` : '';
            const detailPart = item.detail ? `<span class="dk-upd-item-detail">${escapeHtml(item.detail)}</span>` : '';
            return `<li class="dk-upd-item">${titlePart}${detailPart}</li>`;
          }).join('');
          if (summaryList.innerHTML !== html) summaryList.innerHTML = html;
        }
      }
      const updateErrorMap = {
        busy: labels.versionUpdateBusy, timeout: labels.versionUpdateTimeout, releaseChanged: labels.versionUpdateChanged,
        releaseCheck: labels.versionUpdateRelease, download: labels.versionUpdateDownload, redirect: labels.versionUpdateRedirect,
        size: labels.versionUpdateSize, archive: labels.versionUpdateArchive, version: labels.versionUpdateArchive,
        incomplete: labels.versionUpdateArchive, notInstalled: labels.versionUpdateNotInstalled,
        permission: labels.versionUpdatePermission, locked: labels.versionUpdateLocked, pathConflict: labels.versionUpdatePathConflict,
        recovery: labels.versionUpdateRecovery, sidecar: labels.versionSidecar,
      };
      const installReason = install?.reason === 'rateLimit' ? rateLimitMsg(install.retryAt) : (updateErrorMap[install?.reason] || labels.versionUpdateInstall);
      const restored = install?.diagnostics?.restored === true ? ' ' + (labels.versionUpdateRestored || '') : '';
      const checkLimited = checkFailed && checkResult?.reason === 'rateLimit';
      const checkReason = checkLimited ? rateLimitMsg(checkResult.retryAt) : ({
        timeout: labels.versionTimeout, noRelease: labels.versionNoRelease,
        invalidRelease: labels.versionInvalidRelease, localVersion: labels.versionLocalMissing, sidecar: labels.versionSidecar,
        http: (labels.versionHttp || '').replace('{status}', checkResult?.httpStatus),
      }[checkResult?.reason] || labels.versionNetwork);
      setTxt(updGet('status'), checkFailed ? checkReason : installFailed ? installReason + restored : '');
      const updBtn = updGet('update');
      if (updBtn) {
        updBtn.hidden = !checkFailed && !['available', 'updating', 'error'].includes(uState);
        updBtn.disabled = busy;
        setTxt(updBtn, uState === 'updating' ? labels.versionUpdating : (checkFailed || installFailed) ? labels.versionRetry : labels.versionUpdate);
      }
      const relWrap = updGet('release-wrap');
      const relLink = updGet('release');
      const relFallback = updGet('release-fallback');
      const linkUrl = checkLimited ? (u.releasesUrl || '') : (uState === 'available' || installFailed) ? (u.update?.releaseUrl || '') : '';
      const inlineLink = Boolean(uState === 'available' && linkUrl);
      if (relWrap && relLink) {
        relWrap.hidden = !inlineLink;
        setTxt(relLink, 'Release');
        if (inlineLink) relLink.href = linkUrl;
        else relLink.removeAttribute('href');
      }
      if (relFallback) {
        const showFallback = Boolean(linkUrl && !inlineLink);
        relFallback.hidden = !showFallback;
        setTxt(relFallback, (checkLimited || installFailed) ? labels.versionUpdateManual : labels.versionRelease);
        if (showFallback) relFallback.href = linkUrl;
        else relFallback.removeAttribute('href');
      }
      const dismissBtn = updGet('dismiss');
      if (dismissBtn) {
        dismissBtn.disabled = busy || u.checking === true;
        dismissBtn.setAttribute('aria-label', uState === 'available' ? (labels.versionDismiss || 'Not now') : (labels.versionClose || 'Dismiss'));
      }
      const notifyBtn = updGet('notify');
      if (notifyBtn) {
        notifyBtn.disabled = busy;
        setTxt(updGet('notify-label'), labels.notifyUpdates || 'Update alerts');
        notifyBtn.title = labels.notifyUpdatesHelp || '';
        notifyBtn.dataset.active = String(u.notifyUpdates === true);
        notifyBtn.setAttribute('aria-pressed', String(u.notifyUpdates === true));
      }
      const checkBtn = updGet('check');
      if (checkBtn) {
        checkBtn.disabled = u.checking === true || busy;
        setTxt(checkBtn, labels[u.checking ? 'versionChecking' : 'versionCheck'] || 'Check updates');
      }
      const copyBtn = updGet('copy-diagnostics');
      const promptBtn = updGet('copy-prompt');
      if (copyBtn) { copyBtn.hidden = !installFailed; setTxt(copyBtn, labels.versionCopyDiagnostics || ''); }
      if (promptBtn) { promptBtn.hidden = !installFailed; setTxt(promptBtn, labels.versionCopyPrompt || ''); }
      const installKey = install ? JSON.stringify(install) : '';
      if (uUi && (!installFailed || uUi.copiedInstallKey !== installKey)) uUi.copyState = '';
      root._renderUpdateCopy = (manualText) => {
        const copyStatus = updGet('copy-status');
        const diagField = updGet('diagnostics');
        const st = uUi?.copyState || '';
        const copiedMsg = uUi?.copyKind === 'prompt' ? labels.versionPromptCopied : labels.versionDiagnosticsCopied;
        setTxt(copyStatus, st === 'copied' ? (copiedMsg || '') : st === 'manual' ? (labels.versionDiagnosticsManual || '') : '');
        if (diagField) {
          diagField.hidden = st !== 'manual';
          if (diagField.hidden) diagField.value = '';
          else if (typeof manualText === 'string') {
            diagField.value = manualText;
            diagField.focus();
            diagField.select();
          }
        }
      };
      root._renderUpdateCopy();
    }
  }
  const metricsRow = root.querySelector('.dk-vscode-row');
  if (!childAnchor) {
    if (metricsRow) {
      const visible = Array.from(metricsRow.children).some(el => !el.hidden);
      metricsRow.style.display = visible ? 'flex' : 'none';
      metricsRow.hidden = !visible;
      host.toggleAttribute('data-agy-metrics-row', visible);
    }
    const anyVisible = Array.from(root.children).some(el => el.tagName !== 'STYLE' && !el.hidden);
    host.hidden = !anyVisible;
    host.style.display = host.hidden ? 'none' : 'contents';
  }
  if (root._pinnedGroup?.hidden || root._pinnedGroup?.querySelector('.dk-pop')?.hidden) root._closePinned();
  root._refreshCacheTooltip = () => {
    root.querySelector('[data-el="rowCacheHit"]').title = presentation.cacheTooltip(d.cache, labels, Date.now(), d.prefs);
  };
  root._refreshCacheTooltip();
  const ctxPop = root.querySelector('.dk-ctx-pop');
  presentation.renderGeneration(ctxPop, d.generation, labels, d.prefs, { avgTps: d.avgTps, tpsStdDev: d.tpsStdDev, measuredRequests: d.measuredSpeedRequests });
  presentation.renderTurnMetrics(root, d.turnMetrics, labels, d.prefs);
  presentation.renderConversationUsage(ctxPop, d.conversationUsage, labels, d.prefs);
  // A child can execute again without changing either the URL or transcript.
  // Activity and the last completed request's speed are independent signals.
  const turnKey = location.pathname + ':' + ((childAnchor && !sideFooter ? d.turnSpeed?.executionId : d.turnSpeed?.userStepIndex) ?? 'none');
  const requestIndex = d.turnSpeed?.generation?.requestIndex ?? null;
  const speedValue = pillSpeed.querySelector('[data-generation="speed"]');
  const speedText = hasSpeed ? tps.toFixed(1) + ' tok/s' : '—';
  if (speedValue.textContent !== speedText) speedValue.textContent = speedText;
  let activity = root._speedActivity;
  if (!activity || activity.turnKey !== turnKey) {
    activity = root._speedActivity = { turnKey, running: false, requestIndex: null, coolUntil: 0 };
  }
  if (running) activity.coolUntil = 0;
  else if (activity.running) activity.coolUntil = now + 15000;
  else if (requestIndex !== null && requestIndex !== activity.requestIndex) {
    // Use response completion time, not unrelated tool activity.
    const recordedAt = d.turnSpeed?.completedAtMs || 0;
    if (recordedAt > 0 && recordedAt <= now) activity.coolUntil = Math.max(activity.coolUntil, recordedAt + 15000);
  }
  activity.running = running;
  activity.requestIndex = requestIndex;
  if (motionEnabled && !pillSpeed.hidden) {
    pillSpeed.dataset.motion = running ? 'active' : activity.coolUntil > now ? 'recent' : 'idle';
    pillSpeed.dataset.tier = hasSpeed ? (tps >= 25 ? 'green' : tps >= 10 ? 'yellow' : 'red') : 'unknown';
  } else {
    pillSpeed.removeAttribute('data-motion');
    pillSpeed.removeAttribute('data-tier');
  }
  for (const node of [contextPill, ...contextPill.querySelectorAll('[title]')]) node.removeAttribute('title');
  const quotaPill = root.querySelector('[data-el="grpQuota"] .dk-pill');
  quotaPill.setAttribute('aria-label', [labels.quota, d.staleNote].filter(Boolean).join(' · '));
  quotaPill.toggleAttribute('data-stale', !!d.staleNote);

  const setK = (k, val) => {
    const el = root.querySelector(`[data-k="${k}"]`);
    if (el && el.textContent !== val) el.textContent = val;
  };

  if (grpGit && d.git && typeof d.git.ref === 'string') {
    const { ref, path, worktree, detached } = d.git;
    const label = detached ? labels.gitCommit : labels.gitBranch;
    setK('gitName', detached ? ref.slice(0, 8) : ref);
    setK('gitLabel', label);
    setK('gitKind', worktree ? labels.gitWorktree : labels.gitLocal);
    setK('gitRef', ref);
    setK('gitPath', path || '');
    grpGit.querySelector('.dk-pill').setAttribute('aria-label', label + ' ' + ref);
    for (const button of grpGit.querySelectorAll('.dk-git-copy')) button.title = labels.gitCopy;
  }
  setK('pillCtx', childTurnOnly ? labels.turnLabel : d.pillCtx);
  setK('pillCacheHitPct', d.valCacheHit);
  setK('usedPctText', d.pillCtx);
  setK('usedFrac', presentation.compactionPrefix(d.compactionCount, labels, d.prefs) + d.usedFrac);
  setK('valCacheHit', d.valCacheHit);
  setK('valCacheHitK', d.valCacheHitK || '');
  setK('valTurn0K', d.valTurn0K);
  setK('valReadK', d.valReadK);
  setK('valThinkK', d.valThinkK);
  setK('valOutK', d.valOutK);
  setK('valTurn0Pct', d.valTurn0Pct);
  setK('valReadPct', d.valReadPct);
  setK('valThinkPct', d.valThinkPct);
  setK('valOutPct', d.valOutPct);

  // Match active model to quota pills
  root._deckQuotas = d;
  // Reveals reserve their final width before fitting the footer. Animating layout
  // width from zero lets the fit check pass too early and overlap native buttons.
  // Leaving items may shrink; they never need more room than the fitted layout.
  const motion = (key, el, restore) => {
    const state = root._motionPrev || (root._motionPrev = {});
    // Still collapsing: a later re-render hiding it again must not cut the animation short.
    if (el._leaving) {
      if (el.hidden) { el.hidden = false; return; }
      el._leaving.cancel(); el._leaving = null;
    }
    const visible = !el.hidden;
    const text = el.textContent;
    const width = visible ? el.getBoundingClientRect().width : 0;
    const p = state[key];
    state[key] = { visible, text, width };
    if (!p || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (visible === p.visible && (!visible || text === p.text)) return;
    for (const a of el.getAnimations()) a.cancel();
    const gap = parseFloat(getComputedStyle(el.parentElement).columnGap) || 0;
    // Cancel the gap on the side that has a neighbour, so a leading item doesn't slide outside its capsule.
    const prevSib = el.previousElementSibling;
    const side = prevSib && !prevSib.hidden && getComputedStyle(prevSib).display !== 'none' ? 'marginLeft' : 'marginRight';
    const box = (w, o, m) => ({ overflow: 'hidden', whiteSpace: 'nowrap', maxWidth: w + 'px', minWidth: Math.min(w, width || w) + 'px', opacity: o, [side]: m + 'px' });
    const timing = { duration: 220, easing: 'ease' };
    if (visible && !p.visible) {
      el.animate([{ opacity: 0, clipPath: 'inset(0 100% 0 0)' }, { opacity: 1, clipPath: 'inset(0)' }], timing);
    } else if (!visible && p.visible) {
      el.hidden = false;
      restore?.(p.text); // collapse what was shown, not the cleared value
      const out = el.animate([{ ...box(p.width, 1, 0), minWidth: '0px' }, { ...box(0, 0, -gap), minWidth: '0px' }], { ...timing, fill: 'forwards' });
      el._leaving = out;
      out.onfinish = () => { el._leaving = null; el.hidden = true; out.cancel(); root._scheduleLayout?.(); };
    } else if (Math.abs(width - p.width) > 0.5) {
      el.animate([{ opacity: 0.35 }, { opacity: 1 }], { duration: 180, easing: 'ease' });
    }
  };
  const applyModelQuota = () => {
    let mt = '';
    for (const child of (sideFooter || footerLeft).children) {
      if (child !== host && child.textContent) {
        mt += ' ' + child.textContent.trim();
      }
    }
    mt = mt.trim().toLowerCase();
    const q = root._deckQuotas || d;
    const groups = q.quotaSummaryGroups || [];

    let matched = null;
    // 1. Match specific non-generic group titles (e.g. "Gemini 4 Argon", "Gemini 4 Carbon", "Claude and GPT models")
    for (const g of groups) {
      if (g.title === 'Gemini') continue;
      if (
        (g.rawName.includes('claude') || g.rawName.includes('gpt')) &&
        (mt.includes('claude') || mt.includes('sonnet') || mt.includes('opus') || mt.includes('gpt'))
      ) {
        matched = g;
        break;
      }
      const tokens = g.rawName
        .split(/[^a-z0-9]+/)
        .filter((t) => t.length >= 3 && !['gemini', 'model', 'models', 'and', 'the', 'for'].includes(t));
      if (tokens.some((t) => mt.includes(t))) {
        matched = g;
        break;
      }
    }

    // 2. Match explicit "Models within this group: ..." description list
    if (!matched) {
      const modelKeys = ['carbon', 'argon', 'hydrogen', 'helium', 'flash', 'claude', 'sonnet', 'opus', 'gpt'];
      const activeKeys = modelKeys.filter((k) => mt.includes(k));
      if (activeKeys.length > 0) {
        matched = groups.find((g) => activeKeys.some((k) => g.modelsInGroup && g.modelsInGroup.includes(k))) || null;
      }
    }

    // 3. Fallback to main Gemini group (handles Ultra where Argon is part of Gemini Models)
    if (!matched) {
      matched = groups.find((g) => g.title === 'Gemini') || groups[0] || null;
    }
    for (const group of root.querySelectorAll('.dk-q-group')) {
      group.dataset.active = group.dataset.pool === matched?.rawName ? 'true' : 'false';
    }

    const q5hVal = matched ? matched.q5h || '--%' : '--%';
    const qWkVal = matched ? matched.qWk || '--%' : '--%';
    setK('pill5h', q5hVal);
    setK('pillWk', qWkVal);
    const hideAbsent = q.prefs?.hideUnavailableQuota === true;
    const pair5h = root.querySelector('[data-el="pair5h"]');
    const pairWk = root.querySelector('[data-el="pairWk"]');
    pair5h.hidden = hideAbsent && q5hVal === '--%' && qWkVal !== '--%';
    pairWk.hidden = hideAbsent && qWkVal === '--%' && q5hVal !== '--%';
    motion('pair5h', pair5h);
    motion('pairWk', pairWk);
    root.dataset.preferWkOnly = q5hVal === '--%' && qWkVal !== '--%' ? '1' : '0';
    return mt;
  };
  root._applyModelQuota = applyModelQuota;
  const modelText = childAnchor ? '' : applyModelQuota();

  const getNativeVisualInfo = (el) => {
    let maxR = -Infinity;
    let svgClipped = false;
    const walk = (node, parentClip) => {
      const cs = getComputedStyle(node);
      if (cs.display === 'none' || cs.visibility === 'hidden') return;
      if (cs.display === 'contents') {
        for (const child of node.children) walk(child, parentClip);
        return;
      }
      if (node.hasAttribute?.('data-deck-model-bubble')) {
        const r = node.getBoundingClientRect();
        if (r.width > 0 || r.height > 0) {
          const visR = Math.min(r.right, parentClip);
          if (visR > maxR) maxR = visR;
        }
        return;
      }
      const tag = node.tagName ? node.tagName.toLowerCase() : '';
      const r = node.getBoundingClientRect();
      if (r.width > 0 || r.height > 0) {
        if (tag === 'svg') {
          if (parentClip < Infinity && r.width > 0 && r.right > parentClip + 1) {
            svgClipped = true;
          }
          const visR = Math.min(r.right, parentClip);
          if (visR > maxR) maxR = visR;
          return;
        }
        const visR = Math.min(r.right, parentClip);
        if (visR > maxR) maxR = visR;
        const ownClip = cs.overflowX === 'hidden' || cs.overflowX === 'clip' ? r.right : Infinity;
        const nextClip = Math.min(parentClip, ownClip);
        if (cs.overflowX === 'visible' && node.scrollWidth > node.clientWidth + 1) {
          const overflowR = Math.min(r.left + node.scrollWidth, parentClip);
          if (overflowR > maxR) maxR = overflowR;
        }
        for (const child of node.children) walk(child, nextClip);
      } else {
        for (const child of node.children) walk(child, parentClip);
      }
    };
    walk(el, Infinity);
    return { maxR, svgClipped };
  };

  const isClippedEl = (el) => {
    if (el instanceof SVGElement) return false;
    if (el.closest('[data-deck-model-bubble]')) return false;
    const overflow = getComputedStyle(el).overflowX;
    if (overflow !== 'hidden' && overflow !== 'clip') return false;
    if (el.scrollWidth <= el.clientWidth + 2) return false;
    const r = el.getBoundingClientRect();
    return r.height > 0 && el.getClientRects().length > 0;
  };

  const adjustLayout = () => {
    if (root._adjustingLayout) return;
    root._adjustingLayout = true;
    try {
    const footer = footerLeft.parentElement;
    if (!footer || footer.getBoundingClientRect().width <= 0) return;
    root._modelPicker?.setBubble(true);
    if (metricsRow) {
      // The picker still shares its own row with the native add, voice and send controls.
      const picker = root.querySelector('[data-el="modelPicker"]');
      const caption = picker?.querySelector('.dk-mp-text');
      if (caption) {
        const prefix = caption.querySelector('.dk-mp-prefix');
        if (prefix) prefix.hidden = false;
        picker.removeAttribute('data-compact-effort');
        if (caption.scrollWidth > caption.clientWidth) {
          if (prefix) prefix.hidden = true;
          if (caption.scrollWidth > caption.clientWidth) picker.setAttribute('data-compact-effort', '');
          picker.title = caption.textContent.trim();
        } else picker.removeAttribute('title');
      }
      const steps = ['dk-hide-cache-hit', 'dk-hide-speed', 'dk-hide-usage', 'dk-hide-error-label',
        'dk-hide-update-label', root.dataset.preferWkOnly === '1' ? 'dk-hide-5h' : 'dk-hide-wk',
        'dk-hide-qval', 'dk-hide-cval'];
      root.classList.remove(...steps, 'dk-hide-5h', 'dk-hide-wk');
      for (const cls of steps) {
        if (metricsRow.scrollWidth <= metricsRow.clientWidth + 1) break;
        root.classList.add(cls);
      }
      return;
    }
    const visible = el => {
      const style = getComputedStyle(el);
      const rect = el.getBoundingClientRect();
      return style.display !== 'none' && style.visibility !== 'hidden' && rect.width > 0 && rect.height > 0;
    };
    const children = Array.from(footerLeft.children);
    const nativeChildren = children.slice(0, children.indexOf(host)).filter(el => visible(el) || el.classList.contains('dk-model-squeezed'));
    const modelTargets = nativeChildren.filter((c) => c.textContent && c.textContent.trim().length > 0 && !c.hasAttribute('data-deck-model-bubble') && !c.querySelector('[data-deck-model-bubble]'));
    const turbo = footer.querySelector('[data-testid="permissions-selector-trigger"]');
    if (root._turboTarget && root._turboTarget !== turbo) root._turboTarget.removeAttribute('data-deck-turbo-collapsed');
    root._turboTarget = turbo;

    const isNativeSqueezed = () => {
      for (const c of nativeChildren) {
        if (isClippedEl(c)) return true;
        for (const node of c.querySelectorAll('*')) {
          if (isClippedEl(node)) return true;
        }
      }
      return false;
    };

    const syncSqueezeClasses = (compress) => {
      footerLeft.classList.toggle('dk-fl-squeezed', !!compress);
      for (const mt of modelTargets) {
        mt.classList.toggle('dk-model-squeezed', !!compress);
        mt.classList.toggle('dk-model-squeezed-hard', compress === 'hard');
        if (!compress) {
          mt.classList.remove('dk-squeeze-box', 'dk-squeeze-item');
          for (const el of mt.querySelectorAll('.dk-squeeze-box, .dk-squeeze-item')) {
            el.classList.remove('dk-squeeze-box', 'dk-squeeze-item');
          }
          continue;
        }
        const tag = (el) => {
          const txt = el.textContent ? el.textContent.trim() : '';
          if (!txt) {
            el.classList.remove('dk-squeeze-box', 'dk-squeeze-item');
            return;
          }
          const isBoxOrLong = el.children.length > 0 || txt.length > 5;
          el.classList.toggle('dk-squeeze-box', isBoxOrLong);
          el.classList.toggle('dk-squeeze-item', !isBoxOrLong);
        };
        tag(mt);
        for (const el of mt.querySelectorAll('div, span, button, a, p, label')) tag(el);
      }
    };

    const compactCls = root.dataset.preferWkOnly === '1' ? 'dk-hide-5h' : 'dk-hide-wk';
    const modeClasses = ['dk-hide-speed', 'dk-hide-usage', 'dk-hide-wk', 'dk-hide-5h', 'dk-hide-qval', 'dk-hide-cval', 'dk-hide-quota', 'dk-hide-error-label', 'dk-hide-update-label', 'dk-hide-ctx', 'dk-hide-all'];
    const terse = [compactCls, 'dk-hide-usage', 'dk-hide-qval', 'dk-hide-error-label', 'dk-hide-update-label', 'dk-hide-cval'];
    const gitSteps = grpGit && !grpGit.hidden ? ['short', 'icon', 'hidden'] : [];
    const modes = [
      { classes: [], compress: '' },
      ...gitSteps.map(git => ({ classes: [], compress: '', git })),
      ...(showPillCacheHit ? [{ classes: [], compress: '' }] : []),
      // After dropping the cache rate, collapse the native Turbo selector to its shield.
      // Keep it collapsed through ALL capsule stages, never alternate priorities.
      ...(turbo ? [{ classes: [], compress: '' }] : []),
      { classes: ['dk-hide-speed'], compress: '' },
      ...(showUsageCapsule ? [{ classes: ['dk-hide-usage'], compress: '' }] : []),
      ...((alerts.visible || updateCapsuleVisible) ? [{ classes: ['dk-hide-usage', 'dk-hide-error-label', 'dk-hide-update-label'], compress: '' }] : []),
      { classes: [compactCls, 'dk-hide-usage', 'dk-hide-error-label', 'dk-hide-update-label'], compress: '' },
      { classes: [compactCls, 'dk-hide-usage', 'dk-hide-qval', 'dk-hide-error-label', 'dk-hide-update-label'], compress: '' },
      { classes: terse, compress: '' },
      { classes: terse, compress: 'soft' },
      { classes: terse, compress: 'hard' },
      { classes: ['dk-hide-usage', 'dk-hide-cval', 'dk-hide-quota', 'dk-hide-error-label', 'dk-hide-update-label'], compress: 'hard' },
      ...((alerts.visible || updateCapsuleVisible) ? [{ classes: ['dk-hide-usage', 'dk-hide-ctx', 'dk-hide-quota', 'dk-hide-error-label', 'dk-hide-update-label'], compress: 'hard' }] : []),
      { classes: ['dk-hide-all'], compress: '' },
    ];

    for (const [modeIndex, mode] of modes.entries()) {
      if (gitSteps.length) root.dataset.gitFit = mode.git || (modeIndex ? 'hidden' : 'full');
      const step = modeIndex - gitSteps.length;
      root.classList.toggle('dk-hide-cache-hit', showPillCacheHit && step > 0);
      if (turbo) {
        if (step > (showPillCacheHit ? 1 : 0)) turbo.setAttribute('data-deck-turbo-collapsed', 'true');
        else turbo.removeAttribute('data-deck-turbo-collapsed');
      }
      const classes = mode.classes.length > 0 && !mode.classes.includes('dk-hide-speed') ? ['dk-hide-speed', ...mode.classes] : mode.classes;
      for (const cls of modeClasses) {
        root.classList.toggle(cls, classes.includes(cls));
      }
      syncSqueezeClasses(mode.compress);
      if (mode.classes.includes('dk-hide-all')) break;

      const rootRect = root.getBoundingClientRect();
      if (rootRect.width <= 0) continue;

      const rightControls = footer
        ? Array.from(footer.children).filter((el) => {
            if (el === footerLeft || !visible(el) || !(el.textContent.trim() || el.querySelector('button, svg, img, input, a, [role="button"]'))) return false;
            const rect = el.getBoundingClientRect();
            const left = footerLeft.getBoundingClientRect();
            return rect.bottom > left.top + 2 && rect.top < left.bottom - 2;
          })
        : [];
      const rightMinLeft =
        rightControls.length > 0
          ? Math.min(...rightControls.map((el) => el.getBoundingClientRect().left))
          : Infinity;
      const footerCs = footer ? getComputedStyle(footer) : null;
      const footerRightEdge = footer
        ? footer.getBoundingClientRect().right - (parseFloat(footerCs.paddingRight) || 0)
        : Infinity;
      const flCs = getComputedStyle(footerLeft);
      const flClipRight = flCs.overflowX !== 'visible' ? footerLeft.getBoundingClientRect().right + 1 : Infinity;
      const minRightBound = Math.min(rightMinLeft, footerRightEdge, flClipRight);

      let nativeMaxRight = -Infinity;
      let anySvgClipped = false;
      for (const c of nativeChildren) {
        const info = getNativeVisualInfo(c);
        if (info.maxR > nativeMaxRight) nativeMaxRight = info.maxR;
        if (info.svgClipped) anySvgClipped = true;
      }

      const fitsRight =
        rootRect.right <= rightMinLeft - 4 &&
        rootRect.right <= footerRightEdge + 1 &&
        rootRect.right <= flClipRight;
      const fitsLeft = nativeMaxRight === -Infinity || rootRect.left >= nativeMaxRight - 0.5;
      const crowdedModel = !mode.compress && minRightBound - rootRect.right < 24 && isNativeSqueezed();
      if (fitsRight && fitsLeft && !(mode.compress && anySvgClipped) && !crowdedModel) break;
    }
    if (root.dataset.gitFit === 'hidden' && root._pinnedGroup === grpGit) root._closePinned();
    if (root.classList.contains('dk-hide-all')) root._modelPicker?.setBubble(false);
    } finally {
      root._adjustingLayout = false;
    }
  };
  root._adjustLayout = () => {
    if (childAnchor) {
      root.classList.remove('dk-hide-all', 'dk-hide-speed', 'dk-hide-cache-hit');
      const model = root.querySelector('[data-el="childModel"]');
      // Allow a readable ellipsis, but don't show a sliver of the model or
      // clip the non-shrinking pills when the host splits the sidebar again.
      const overflows = () => root.scrollWidth > root.clientWidth + 1 ||
        (!model.hidden && model.clientWidth < Math.min(24, model.scrollWidth));
      if (showPillCacheHit && !host.hidden) {
        const nativeModel = sideFooter.querySelector('[data-testid="model-selector-trigger"]');
        const row = sideFooter.parentElement;
        const clipsModel = nativeModel && [nativeModel, ...nativeModel.querySelectorAll('*')].some(isClippedEl);
        const intrudesOnRight = root.getBoundingClientRect().right > sideFooter.getBoundingClientRect().right + 1;
        if (overflows() || clipsModel || intrudesOnRight || row.scrollWidth > row.clientWidth + 1) {
          root.classList.add('dk-hide-cache-hit');
        }
      }
      if (!host.hidden && overflows() && showPillSpeed && (!childContext.hidden || !model.hidden || alerts.visible)) {
        root.classList.add('dk-hide-speed');
      }
      if (!host.hidden && overflows()) {
        root._closePinned();
        root.classList.add('dk-hide-all');
      }
    } else adjustLayout();
    const contextLabel = childTurnOnly ? labels.turnMetrics : labels.context;
    const cacheVisible = showPillCacheHit && !root.classList.contains('dk-hide-cache-hit');
    contextPill.setAttribute('aria-label', cacheVisible ? `${contextLabel}, ${labels.cacheHitRate} ${d.valCacheHit}` : contextLabel);
    root._layoutPopovers();
  };
  root._scheduleLayout = () => {
    if (root._layoutRaf) return;
    root._layoutRaf = requestAnimationFrame(() => {
      root._layoutRaf = 0;
      if (root.isConnected) root._adjustLayout();
    });
  };

  if (root._observedFooterLeft !== footerLeft) {
    if (root._observedFooterLeft) clearFooterLayout(root);
    if (root._modelObserver) root._modelObserver.disconnect();
    if (root._resizeObserver) root._resizeObserver.disconnect();
    root._observedFooterLeft = footerLeft;

    const obs = new MutationObserver((mutations) => {
      if (mutations.every((m) => root.contains(m.target))) return;
      const lateLegacy = document.getElementById('deck-metrics-strip');
      if (lateLegacy) {
        release(lateLegacy);
        lateLegacy.remove();
        if (globalThis.__agyCapsuleDeck) window.__deckOwnerTs = globalThis.__agyCapsuleDeck.owner;
      }
      root._modelPicker?.sync?.();
      if (root._applyModelQuota) root._applyModelQuota();
      root._scheduleLayout?.();
    });
    if (!childAnchor) {
      obs.observe(footerLeft, { subtree: true, characterData: true, childList: true });
      root._modelObserver = obs;
    }

    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(() => {
        root._scheduleLayout?.();
      });
      if (footerLeft.parentElement) ro.observe(footerLeft.parentElement);
      ro.observe(footerLeft);
      root._resizeObserver = ro;
    }
  }

  // Update progress bar & cache cooling indicator
  const segRead = root.querySelector('[data-el="segRead"]');
  const segOut = root.querySelector('[data-el="segOut"]');
  const segThink = root.querySelector('[data-el="segThink"]');
  const segTurn0 = root.querySelector('[data-el="segTurn0"]');
  const dotCached = root.querySelector('[data-el="dotCached"]');
  const ctxIconSvg = root.querySelector('[data-el="ctxIconSvg"]');

  if (segRead) segRead.style.width = d.segReadW;
  if (segOut) segOut.style.width = d.segOutW;
  if (segThink) segThink.style.width = d.segThinkW;
  if (segTurn0) segTurn0.style.width = d.segTurn0W;
  root.querySelector('[data-el="segEstimate"]').style.width = d.segEstimateW;
  if (ctxIconSvg) ctxIconSvg.style.color = d.contextEstimated ? '' : d.ctxIconColor || '';
  if (dotCached && dotCached.innerHTML !== d.cacheIconSvg) {
    dotCached.innerHTML = d.cacheIconSvg;
  }
  const cacheMeter = root.querySelector('[data-el="cacheMeter"]');
  const cacheMeterFill = root.querySelector('[data-el="cacheMeterFill"]');
  if (cacheMeter && cacheMeterFill) {
    cacheMeter.hidden = d.cacheIndicator !== 'bar';
    if (!cacheMeter.hidden) {
      cacheMeterFill.style.width = d.cacheProgressPct || '0%';
      cacheMeterFill.style.backgroundColor = d.cacheProgressColor || '';
    }
  }
  const valCacheHitEl = root.querySelector('[data-el="valCacheHitEl"]');
  if (valCacheHitEl) {
    valCacheHitEl.style.color = d.cacheValColor;
    valCacheHitEl.style.textDecoration = d.cacheValDeco;
    valCacheHitEl.style.opacity = d.cacheValOp;
  }
  const valCacheHitKEl = root.querySelector('[data-k="valCacheHitK"]');
  if (valCacheHitKEl) {
    valCacheHitKEl.style.color = d.cacheValColor;
  }

  // The child value must clear immediately rather than animate old execution text out.
  if (!childAnchor) motion('speed', pillSpeed, text => { speedValue.textContent = text.trim(); });
  motion('error', root.querySelector('[data-el="grpError"]'));

  // Update Quota Popover HTML
  const quotaPop = root.querySelector('[data-el="quotaPop"]');
  if (quotaPop && quotaPop.innerHTML !== d.quotaHtml) {
    quotaPop.innerHTML = d.quotaHtml;
  }
  presentation.apply(root, d.prefs);
  host.dataset.panelShadow = root.dataset.panelShadow || 'rich';
  host.dataset.panelAnimation = root.dataset.panelAnimation || 'fast';
  if (!childAnchor || sideFooter) applyModelQuota();

  root._fitPanelHeights = () => {
    // Only visible capsules participate in matched panel height.
    const errorPop = root.querySelector('.dk-error-pop');
    const contextPop = root.querySelector('.dk-ctx-pop');
    const pops = contextPop.closest('.dk-grp').hidden ? [] : [contextPop];
    if (!pops.length) contextPop.style.height = '';
    if (!quotaPop.closest('.dk-grp').hidden) pops.push(quotaPop);
    else quotaPop.style.height = '';
    if (errorPop && !errorPop.closest('.dk-grp').hidden) pops.push(errorPop);
    else if (errorPop) errorPop.style.height = '';
    if (root.dataset.panelLayout !== 'matched') {
      for (const pop of pops) pop.style.height = '';
      root._heightKey = '';
      return;
    }
    const key = JSON.stringify(d.prefs) + pops.map(pop => pop.textContent).join('|') + root.style.getPropertyValue('--dk-pop-max-width');
    if (key === root._heightKey) return;
    const previous = pops.map(pop => ({ display: pop.style.display, visibility: pop.style.visibility }));
    root.dataset.panelLayout = 'natural';
    for (const pop of pops) { pop.style.height = ''; pop.style.display = 'block'; pop.style.visibility = 'hidden'; }
    const heights = pops.map(pop => pop.getBoundingClientRect().height);
    root.dataset.panelLayout = 'matched';
    for (const [index, pop] of pops.entries()) {
      pop.style.display = previous[index].display;
      pop.style.visibility = previous[index].visibility;
      if (heights.every(height => height > 0)) pop.style.height = Math.max(...heights) + 'px';
    }
    if (heights.every(height => height > 0)) root._heightKey = key;
  };
  root._adjustLayout();

  return 'ok:' + modelText;
}

function toView(d) {
  const ctx = contextBreakdown(d);
  const cache = cacheView(d, d.prefs);
  const { iconSvg: cacheIconSvg, valColor: cacheValColor, valDeco: cacheValDeco, valOp: cacheValOp, text: valCacheHit, countdown: valCacheHitK, ctxIconColor, indicator: cacheIndicator, progressPct: cacheProgressPct, progressColor: cacheProgressColor } = cache;

  const quotaGroups = d.subagent && !d.subagent.side ? [] : quotaView(d.quotaGroups, d.prefs);
  const quotaSummaryGroups = quotaGroups.map(({ title, rawName, modelsInGroup, q5h, qWk }) => ({ title, rawName, modelsInGroup, q5h, qWk }));
  const useBar = appearance(d.prefs).quotaIndicator === 'bar';
  let quotaHtml = '<div class="dk-panel-content">';
  if (d.prefs?.showGeminiResets && quotaGroups.length) {
    const lang = ['en', 'zh-CN', 'zh-TW'].includes(d.prefs.language) ? d.prefs.language :
      globalThis.__agyCapsulePresentation?.systemLocale(d.prefs) || 'en';
    quotaHtml += resetHeader(d.geminiResets, lang, escapeHtml, Date.now(), d.prefs.showGeminiResetsSource);
  }
  const staleNote = quotaStaleNote(d.quotaStaleAt, d.prefs, d.quotaPaused === true);
  if (staleNote) quotaHtml += '<small>' + escapeHtml(staleNote) + '</small>';
  for (const g of quotaGroups) {
    quotaHtml += '<div class="dk-q-group" data-pool="' + escapeHtml(g.rawName) + '">';
    quotaHtml += '<div class="dk-q-title">' + escapeHtml(g.title) + '<span class="dk-q-active" style="color:' + g.activeColor + '" aria-hidden="true"></span></div>';
    for (const b of g.buckets) {
      quotaHtml += '<div class="dk-q-row" data-quota-tooltip="' + escapeHtml(JSON.stringify(b.tooltip)) + '">';
      const indicator = useBar
        ? '<span class="dk-q-meter"><span style="width:' + b.barWidth + '%;background:' + b.color + '"></span></span>'
        : makeRingSvg(b.remainingFraction);
      quotaHtml += '  <span class="dk-q-label"' + (b.labelKey ? ' data-i18n="' + b.labelKey + '"' : '') + '>' + escapeHtml(b.label) + '</span>';
      quotaHtml += '  <span class="dk-q-right"><span class="dk-q-pct notranslate" translate="no">' + b.pctLeft + '%</span>' + indicator + '</span>';
      quotaHtml += '  <span class="dk-q-mid notranslate" translate="no">' + escapeHtml(b.resetShort) + '</span>';
      quotaHtml += '</div>';
    }
    quotaHtml += '</div>';
  }

  quotaHtml += '</div>';
  return {
    subagent: d.subagent,
    hasContext: Number.isFinite(ctx.ctx) && ctx.ctx > 0 && Number.isFinite(ctx.maxCtx) && ctx.maxCtx > 0,
    contextEstimated: ctx.estimated,
    prefs: d.prefs || { language: 'en' },
    git: d.prefs?.showGitBranch !== false && !d.subagent ? (d.git || null) : null,
    requestTimingAvailable: d.requestTimingAvailable !== false,
    generation: d.requestTimingAvailable === false ? null : (d.generation || null),
    avgTps: d.avgTps ?? null,
    tpsStdDev: d.tpsStdDev ?? null,
    measuredSpeedRequests: d.measuredSpeedRequests || 0,
    compactionCount: d.compactionCount || 0,
    conversationUsage: d.conversationUsage || null,
    turnSpeed: d.turnSpeed || null,
    turnQueue: d.turnQueue || null,
    turnMetrics: d.turnMetrics || null,
    requestError: d.requestError || { kind: 'none' },
    cloudPaygo: d.cloudPaygo === true,
    hideQuota: d.hideQuota === true,
    cache: { contextTokens: d.contextTokens, cachedIn: d.cachedIn, lastStepEpochMs: d.lastStepEpochMs || 0 },
    contextData: { contextTokens: d.contextTokens, maxContextTokens: d.maxContextTokens, cachedIn: d.cachedIn, uncachedIn: d.uncachedIn, turn0Tokens: d.turn0Tokens, totalOutputTokens: d.totalOutputTokens, totalThinkingTokens: d.totalThinkingTokens, contextEstimate: d.contextEstimate },
    pillCtx: d.contextPending ? '--%' : ctx.usedPct,
    ctxIconColor,
    usedPctText: ctx.usedPct + ' used',
    usedFrac: ctx.usedFrac,
    segReadW: ctx.segReadW,
    segOutW: ctx.segOutW,
    segThinkW: ctx.segThinkW,
    segTurn0W: ctx.segTurn0W,
    segEstimateW: ctx.segEstimateW,
    cacheIndicator,
    cacheProgressPct,
    cacheProgressColor,
    cacheIconSvg,
    cacheValColor,
    cacheValDeco,
    cacheValOp,
    valCacheHit,
    valCacheHitK,
    valTurn0Pct: ctx.turn0Pct,
    valTurn0K: ctx.turn0K,
    valReadPct: ctx.readPct,
    valReadK: ctx.readK,
    valThinkPct: ctx.thinkPct,
    valThinkK: ctx.thinkK,
    valOutPct: ctx.outPct,
    valOutK: ctx.outK,
    valRead: ctx.readPct + ' · ' + ctx.readK,
    valOut: ctx.outPct + ' · ' + ctx.outK,
    valThink: ctx.thinkPct + ' · ' + ctx.thinkK,
    valTurn0: ctx.turn0Pct + ' · ' + ctx.turn0K,
    quotaSummaryGroups,
    staleNote, quotaHtml,
    usageData: d.usageData ?? null,
    updateState: d.updateState ?? null,
    instanceTs: INSTANCE_TS,
  };
}

// The IDE's model selector already has an authenticated quota client. Keep
// that client in its own renderer and retain only the displayed quota fields.
function createQuotaSnapshot(now = Date.now) {
  let last = null;
  return {
    observe(sample) {
      if (sample && Array.isArray(sample.groups) && Number.isFinite(sample.at)) {
        last = { ...sample, stale: Boolean(sample.stale), paused: Boolean(sample.paused) }; // An authoritative empty list clears any former paid quotas.
      } else if (sample && sample.paused) {
        last = last
          ? { ...last, stale: true, paused: true }
          : { groups: [], at: 0, billingMode: 'unknown', stale: true, paused: true };
      } else if (last) {
        last = { ...last, stale: true, paused: Boolean(sample?.paused) };
      }
    },
    read() {
      if (!last) return null;
      if (last.paused) return { ...last, stale: true, paused: true };
      // With 60s +/- 15s jitter and background pause, do not drop valid data
      // after 2 minutes; only mark stale on explicit errors or prolonged age.
      if (last.at > 0 && now() - last.at >= 10 * 60_000) return { ...last, stale: true };
      return last;
    },
  };
}

async function readComposerQuota(footer) {
  const button = footer.querySelector('button[data-testid="model-selector-trigger"]');
  const key = button && Object.keys(button).find(k => k.startsWith('__reactFiber$'));
  let client;
  for (let f = key && button[key]; f && !client; f = f.return) {
    const props = f.memoizedProps;
    const candidates = [props?.value, props];
    for (let dep = f.dependencies?.firstContext; dep; dep = dep.next) candidates.push(dep.memoizedValue);
    client = candidates.find(v => typeof v?.retrieveUserQuotaSummary === 'function');
    // The VS Code sidebar now provides quota access through the shared core.
    client ??= candidates.find(v => typeof v?.core?.cloudCodeService?.retrieveUserQuotaSummary === 'function')?.core.cloudCodeService;
  }
  if (!client) return null;
  let timer;
  const timeout = new Promise((_, reject) => { timer = setTimeout(() => reject(new Error('quota timeout')), 6000); });
  let reply;
  try { reply = await Promise.race([client.retrieveUserQuotaSummary(), timeout]); }
  finally { clearTimeout(timer); }
  const groups = reply?.response?.groups ?? reply?.groups;
  if (!Array.isArray(groups)) return null;
  const measured = groups.flatMap(g => {
    const buckets = (g.buckets || []).flatMap(b => {
      if (!['5h', 'weekly'].includes(b.window)) return [];
      const fraction = b.remaining?.case === 'remainingFraction' ? b.remaining.value : b.remainingFraction;
      if (!Number.isFinite(fraction) || fraction < 0 || fraction > 1) return [];
      const seconds = Number(b.resetTime?.seconds);
      const ms = typeof b.resetTime === 'string' ? Date.parse(b.resetTime) : seconds * 1000;
      return [{ window: b.window, displayName: b.displayName, remainingFraction: fraction,
        resetTime: ms > 0 && ms < 4e12 ? new Date(ms).toISOString() : undefined }];
    });
    return buckets.length ? [{ displayName: g.displayName, description: g.description, buckets }] : [];
  });
  return groups.length && !measured.length ? null : measured;
}

// Installed once in each renderer. Clocks/layout keep updating without a CDP
// payload, and navigation clears old data before the next server snapshot.

  var activeState = null;

  function cleanupDomHosts(doc) {
    var d = doc || (typeof document !== 'undefined' ? document : null);
    if (!d || typeof d.querySelectorAll !== 'function') return;
    var nodes = d.querySelectorAll('[data-agy-capsule-main], [data-agy-capsule-subagent], #agy-capsule-host');
    for (var i = 0; i < nodes.length; i += 1) {
      try {
        if (typeof nodes[i]._dispose === 'function') nodes[i]._dispose();
        else if (nodes[i].parentNode) nodes[i].parentNode.removeChild(nodes[i]);
      } catch (_) {}
    }
  }

  function destroy() {
    if (!activeState) {
      cleanupDomHosts(null);
      return;
    }
    var st = activeState;
    activeState = null;
    st.destroyed = true;
    if (st.scheduler && typeof st.scheduler.dispose === 'function') {
      try { st.scheduler.dispose(); } catch (_) {}
      st.scheduler = null;
    }
    for (var i = 0; i < st.cleanups.length; i += 1) {
      try { st.cleanups[i](); } catch (_) {}
    }
    st.cleanups.length = 0;
    cleanupDomHosts(st.doc);
    if (typeof window !== 'undefined' && typeof window.__agyCapsuleCleanup === 'function') {
      try { window.__agyCapsuleCleanup(); } catch (_) {}
      try { delete window.__agyCapsuleCleanup; } catch (_) {}
    }
  }

  function mount(cfg) {
    destroy();
    EFFORT_BAR_CSS = getEffortBarCss();
    AGENT_ENTRY_CSS = getAgentEntryCss();
    var opts = cfg && typeof cfg === 'object' ? cfg : {};
    var doc = opts.document || (typeof document !== 'undefined' ? document : null);
    var win = opts.window || (typeof window !== 'undefined' ? window : root);
    var state = {
      destroyed: false,
      doc: doc,
      win: win,
      owner: Number(opts.owner) || Date.now(),
      lastData: null,
      lastView: null,
      footerDefaults: null,
      footerObserver: null,
      viewObservers: new Map(),
      recentContexts: new Map(),
      gitCache: new Map(),
      gitInFlight: new Set(),
      scheduler: null,
      cleanups: []
    };
    activeState = state;

    function disconnectFooterObservers() {
      if (state.footerObserver) {
        try { state.footerObserver.disconnect(); } catch (_) {}
        state.footerObserver = null;
      }
      state.viewObservers.forEach(function (obs) {
        try { obs.disconnect(); } catch (_) {}
      });
      state.viewObservers.clear();
    }
    state.cleanups.push(disconnectFooterObservers);

    function resolveDaemonApiOrigin() {
      var apiObj = win && win.__PRISM_DAEMON_API__;
      var raw =
        opts.daemonOrigin ||
        (typeof apiObj === 'string' ? apiObj : apiObj && (apiObj.baseUrl || apiObj.origin)) ||
        (win && win.__DS_DAEMON_ORIGIN__) ||
        '';
      var s = String(raw || '').trim().replace(/\/+$/, '');
      return /^https?:\/\/(?:127\.0\.0\.1|localhost)(?::\d+)?$/i.test(s) ? s : '';
    }

    function maybeFetchWorkspaceGitBranch(workspaceUri, onResolved) {
      if (state.destroyed || !workspaceUri || typeof win?.fetch !== 'function') return null;
      var nowTs = Date.now();
      var cached = state.gitCache.get(workspaceUri);
      if (cached && nowTs - cached.at < 15000) return cached.git;
      var origin = resolveDaemonApiOrigin();
      if (!origin || state.gitInFlight.has(workspaceUri)) return cached ? cached.git : null;
      state.gitInFlight.add(workspaceUri);
      win.fetch(origin + '/api/git-branch?uri=' + encodeURIComponent(workspaceUri), { method: 'GET' })
        .then(function (r) { return r && r.ok ? r.json() : null; })
        .then(function (body) {
          state.gitInFlight.delete(workspaceUri);
          if (state.destroyed) return;
          var nextGit = body && body.ok && body.git && typeof body.git.ref === 'string' ? body.git : null;
          var prevGit = cached ? cached.git : null;
          state.gitCache.set(workspaceUri, { git: nextGit, at: Date.now() });
          if (state.gitCache.size > 16) state.gitCache.delete(state.gitCache.keys().next().value);
          if (JSON.stringify(prevGit) !== JSON.stringify(nextGit) && typeof onResolved === 'function') {
            onResolved(nextGit);
          }
        })
        .catch(function () {
          state.gitInFlight.delete(workspaceUri);
        });
      return cached ? cached.git : null;
    }

    function syncPreviewAcrossPanes() {
      if (state.destroyed || !state.footerDefaults || !doc) return;
      var entries = findMainFooters();
      for (var i = 0; i < entries.length; i += 1) {
        var entry = entries[i];
        if (entry.view && !state.viewObservers.has(entry.view) && typeof MutationObserver !== 'undefined') {
          var vObs = new MutationObserver(function () { syncPreviewAcrossPanes(); });
          vObs.observe(entry.view, { attributes: true, attributeFilter: ['data-cascade-id'] });
          state.viewObservers.set(entry.view, vObs);
        }
        if (!entry.footer.querySelector('button[data-testid="model-selector-trigger"]')) continue;
        var cid = conversationIdOf(entry.view);
        var remembered = cid ? state.recentContexts.get(cid) : null;
        var gitInfo = null;
        if (state.footerDefaults.prefs?.showGitBranch !== false && entry.view && cid) {
          var convState = readConversationState(entry.footer, cid);
          var wsUri = conversationFolder(convState);
          if (wsUri) gitInfo = maybeFetchWorkspaceGitBranch(wsUri, function () { syncPreviewAcrossPanes(); });
        }
        var previewData = Object.assign(
          {},
          state.footerDefaults,
          remembered || {},
          { contextPending: Boolean(cid && !remembered) },
          gitInfo ? { git: gitInfo } : {}
        );
        pageMount(toView(previewData), null, { footer: entry.footer, primary: entry.primary, vscodeSidebar: false });
      }
    }

    function rememberFooter(conversationId, data, mainOptions) {
      if (mainOptions && mainOptions.vscodeSidebar) return;
      if (!data || !data.prefs || !data.prefs.modelEffortPicker) {
        disconnectFooterObservers();
        state.footerDefaults = null;
        state.recentContexts.clear();
        return;
      }
      if (data.subagent) return;
      state.footerDefaults = {
        prefs: data.prefs,
        quotaGroups: data.quotaGroups,
        quotaStaleAt: data.quotaStaleAt,
        quotaPaused: data.quotaPaused,
        hideQuota: data.hideQuota,
        cloudPaygo: data.cloudPaygo,
        geminiResets: data.geminiResets
      };
      if (conversationId) {
        state.recentContexts.delete(conversationId);
        state.recentContexts.set(conversationId, {
          contextTokens: data.contextTokens,
          maxContextTokens: data.maxContextTokens,
          contextEstimate: data.contextEstimate,
          cachedIn: data.cachedIn,
          uncachedIn: data.uncachedIn,
          cacheMissCount: data.cacheMissCount,
          lastStepEpochMs: data.lastStepEpochMs,
          turn0Tokens: data.turn0Tokens,
          totalOutputTokens: data.totalOutputTokens,
          totalThinkingTokens: data.totalThinkingTokens,
          compactionCount: data.compactionCount
        });
        if (state.recentContexts.size > 8) {
          state.recentContexts.delete(state.recentContexts.keys().next().value);
        }
      }
      if (!state.footerObserver && doc && doc.body && typeof MutationObserver !== 'undefined') {
        var selector = '.agy-composer-footer, button[data-testid="model-selector-trigger"]';
        state.footerObserver = new MutationObserver(function (records) {
          for (var rIdx = 0; rIdx < records.length; rIdx += 1) {
            var added = records[rIdx].addedNodes;
            for (var nIdx = 0; nIdx < added.length; nIdx += 1) {
              var node = added[nIdx];
              if (node && node.nodeType === 1 && ((node.matches && node.matches(selector)) || (node.querySelector && node.querySelector(selector)))) {
                syncPreviewAcrossPanes();
                return;
              }
            }
          }
        });
        state.footerObserver.observe(doc.body, { childList: true, subtree: true });
      }
    }

    if (typeof opts.quotaFetcher === 'function') {
      state.scheduler = createQuotaScheduler({
        initialActive: false,
        fetcher: opts.quotaFetcher,
        onUpdate: function () {
          if (!state.destroyed && typeof opts.onQuotaUpdate === 'function') {
            try { opts.onQuotaUpdate(); } catch (_) {}
          }
        }
      });
    }

    var syncVisibility = function () {
      if (state.destroyed || !state.scheduler) return;
      var hidden = Boolean(doc && doc.hidden);
      state.scheduler.setActive(!hidden);
    };
    if (doc && typeof doc.addEventListener === 'function') {
      doc.addEventListener('visibilitychange', syncVisibility);
      state.cleanups.push(function () { doc.removeEventListener('visibilitychange', syncVisibility); });
    }
    syncVisibility();

    function render(data, childAnchor, mainOptions) {
      if (state.destroyed || !data || typeof data !== 'object') return 'disposed';
      if (doc && doc.hidden && opts.allowHiddenRender !== true) return 'hidden';
      var effectiveData = data;
      var targetFooter = childAnchor ? null : ((mainOptions && mainOptions.footer) || findFooterLeft());
      var targetView = targetFooter ? targetFooter.closest('[data-testid="conversation-view"]') : null;
      var cid = data.conversationId || conversationIdOf(targetView);
      if (!childAnchor && !data.subagent && data.git === undefined && data.prefs?.showGitBranch !== false && targetFooter && cid) {
        var convState = readConversationState(targetFooter, cid);
        var wsUri = conversationFolder(convState);
        if (wsUri) {
          var resolvedGit = maybeFetchWorkspaceGitBranch(wsUri, function (freshGit) {
            if (!state.destroyed && state.lastData) {
              render(Object.assign({}, state.lastData, { git: freshGit }), childAnchor, mainOptions);
            }
          });
          if (resolvedGit) effectiveData = Object.assign({}, data, { git: resolvedGit });
        }
      }
      if (!childAnchor) rememberFooter(cid, effectiveData, mainOptions);
      state.lastData = effectiveData;
      var view = toView(effectiveData);
      state.lastView = view;
      return pageMount(view, childAnchor || null, mainOptions || null);
    }

    if (opts.data) {
      try { render(opts.data, opts.childAnchor || null, opts.mainOptions || null); } catch (_) {}
    }

    return {
      render: render,
      update: render,
      toView: toView,
      getLastView: function () { return state.lastView; },
      requestQuotaRefresh: function () {
        if (!state.destroyed && state.scheduler) state.scheduler.requestManualRefresh();
      },
      notifyTurnComplete: function () {
        if (!state.destroyed && state.scheduler) state.scheduler.notifyCompletion();
      },
      destroy: destroy
    };
  }

  return {
    presentation: __presentation,
    createPresentation: createPresentation,
    createTurnPresentation: createTurnPresentation,
    createUsagePresentation: createUsagePresentation,
    createQuotaScheduler: createQuotaScheduler,
    classifyQuotaFailure: classifyQuotaFailure,
    createQuotaSnapshot: createQuotaSnapshot,
    readConversationState: readConversationState,
    readCompactionEstimate: readCompactionEstimate,
    conversationFolder: conversationFolder,
    readComposerQuota: readComposerQuota,
    findMainFooters: findMainFooters,
    findFooterLeft: findFooterLeft,
    conversationIdOf: conversationIdOf,
    toView: toView,
    pageMount: pageMount,
    mount: mount,
    destroy: destroy,
    getState: function () { return activeState ? { mounted: !activeState.destroyed, owner: activeState.owner } : null; }
  };
});
