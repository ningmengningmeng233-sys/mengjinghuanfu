# DreamSkin Prism 自定义实时画境与外置主题创作指南

当用户想新增一套专属主题（纯配色、质感 CSS、或者带 WebGL2 实时着色器的动态画境）时，按照本指南生成主题包目录即可**免重启热加载**到全部 13 个受支持桌面端、DSH NEXT 原生插件以及 Studio 预览舞台。

## 1. 存放目录

- Windows 默认路径：`%LOCALAPPDATA%\DreamSkin\v5\themes\<theme-id>\`
- 也可以在工作台「实时艺术画境」面板点击 **「打开主题目录」** 按钮直接定位。
- `<theme-id>` 必须匹配 `/^[a-z0-9][a-z0-9_-]{0,47}$/`（仅限小写字母、数字、`-`、`_`）。

## 2. 目录结构

```text
<theme-id>/
├── theme.json       # 必填：名称、副标题、降级渐变色
├── palette.json     # 可选：浅色 / 深色双套表层与文字色板
├── base.css         # 可选：补充局部样式（严格受安全规则检查）
└── hook.js          # 可选：WebGL2 实时着色器脚本（兼容 AgyTheme hook 契约）
```

## 3. `theme.json` 模板

```json
{
  "id": "mist-jade",
  "name": "烟雨青瓷",
  "subtitle": "青灰宣雾 · 霁青点睛",
  "sceneSubtitle": {
    "light": "烟雨晨雾 · 汝窑天青",
    "dark": "夜泊青瓷 · 墨黛微光"
  },
  "description": "克制低饱和的青瓷浅深双色调，适合长时间代码与文档阅读。",
  "stageFallback": {
    "light": "linear-gradient(145deg, #E8F0EE 0%, #F5F9F8 55%, #DDE8E5 100%)",
    "dark": "linear-gradient(145deg, #0D1413 0%, #131D1B 55%, #0A100F 100%)"
  }
}
```

## 4. `palette.json` 模板

支持简洁扁平字段或 AgyTheme 嵌套 `base.surfaces / base.ink / base.brand` 格式：

```json
{
  "light": {
    "shell": "#E5EEEC",
    "bg": "#F4F8F7",
    "card": "#EBF2F0",
    "popover": "#FAFCFB",
    "fg": "#14201E",
    "fg2": "#354946",
    "muted": "#5E7470",
    "accent": "#1E6F64",
    "accentFg": "#FFFFFF",
    "border": "rgba(20, 32, 30, 0.08)"
  },
  "dark": {
    "shell": "#0B1110",
    "bg": "#111A18",
    "card": "#182422",
    "popover": "#1E2C29",
    "fg": "#EBF2F0",
    "fg2": "#BCCBC7",
    "muted": "#839692",
    "accent": "#5AC2B0",
    "accentFg": "#0B1110",
    "border": "rgba(235, 242, 240, 0.08)"
  }
}
```

## 5. 可选 `hook.js`（WebGL2 实时画境契约）

`hook.js` 函数体会被安全注入 `(ctx, agLiveScene, agBlobUrl)`，只需调用 `return agLiveScene(ctx, { ... })`：

```js
const FRAG = `
void main() {
  vec2 uv = gl_FragCoord.xy / max(uRes, vec2(1.0));
  float wave = 0.5 + 0.5 * sin(uv.x * 4.0 + uTime * 0.35 + uv.y * 2.0);
  vec3 c1 = uDark > 0.5 ? vec3(0.05, 0.09, 0.09) : vec3(0.91, 0.95, 0.94);
  vec3 c2 = uDark > 0.5 ? vec3(0.11, 0.22, 0.20) : vec3(0.82, 0.90, 0.88);
  vec3 col = mix(c1, c2, wave * 0.65);
  o = vec4(col, 1.0);
}`;
return agLiveScene(ctx, {
  id: 'mist-jade',
  idleMs: 120,
  fragment: function () { return FRAG; },
});
```

可用内置 Uniform：`uRes` (`vec2`)、`uTime` (`float`)、`uDpr` (`float`)、`uMouse` (`vec2`)、`uAct` (`float`)、`uDark` (`float`, `1.0` 深色 / `0.0` 浅色)、`uQuality` (`float`, `0..3`)。

## 6. 安全与性能硬约束（校验不通过会被安全拒绝）

- **禁止符号链接**与路径穿越，单个文件上限 **2 MB**。
- **零外部联网**：禁止 `https://` / `http://` 外链与 `@import`。
- **禁止重型选择器与全属性动画**：禁止 `:has(...)`、禁止 `transition: all`、禁止对 `backdrop-filter` 做过渡动画。
- **零隐私读写**：`hook.js` 严禁访问 `localStorage` / `sessionStorage` / `indexedDB` / `document.cookie`。
- 写完文件后回到工作台点 **「刷新主题」** 即可立刻出现在画境列表中选中预览；若某套主题格式有误，界面会直接显示具体拦截原因而不影响其他主题正常运行。
