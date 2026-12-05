---
title: "改代码前先复现，尤其是两个 AI 意见一致的时候"
# Display-only line-break hints for the ZH h1 (#100 spec B); title stays plain for <title>/OG.
title_breaks: "改代码前先复现，<wbr>尤其是<span class=\"nowrap\">两个 AI</span> <wbr>意见一致的时候"
date: 2026-12-05
permalink: /zh/notes/reproduce-before-patching/
lang: zh
locale: zh_CN
# ZH share card. Notes live in _notes/ (not under zh/), so the _config.yml
# path-scoped default cannot reach them — same reason `locale` is set here.
image:
  path: /assets/img/social-card.zh.png
  width: 1200
  height: 630
  alt: "Frank Xue——软件工程师。借助 AI，做有用的软件。"
alternate: /notes/reproduce-before-patching/
description: "一条 AI 评审在本站标出 IntersectionObserver 滚动缺陷，AI 编程助手顺着规范推理二次坐实，直到真机浏览器实测才发现 Chromium 上并未复现——以及为什么我依然重写了这段观察器。"
excerpt: "两个 AI 工具单凭规范文本一致判定本站存在一个中危 IntersectionObserver 缺陷。放进真实浏览器一跑却是另一回事——不过最后还是换成了更稳妥的写法。"
---

合并 [PR #139](https://github.com/frankxue831/frankxue831.github.io/pull/139)（把互动山景书房首屏接入本站中英文首页）七分钟后，Cursor Bugbot 在 [`assets/js/study.js`](https://github.com/frankxue831/frankxue831.github.io/blob/1f3524a7b6ba42cc1caa54079f4c2205ca7e11a6/assets/js/study.js#L154-L164) 留下一条中危行内[评审评论](https://github.com/frankxue831/frankxue831.github.io/pull/139#discussion_r4810932297)：*Header overlay sticks after scrolling*（滚动后顶部浮层卡住）。

我让手边的 AI 编程助手去看这条评论。它读了同一段代码，顺着 W3C 规范推了一遍，认定这是已经上线的真实缺陷，还把后果讲得很具体：半透明暗色顶栏配象牙白文字会一直压在下方浅色纸页正文上，再也切不回来。动代码之前，我让它先打开线上页面，把问题操作出来给我看。

放进真实浏览器一跑，这个问题并没有发生。

## 代码，以及按规范推出来的结论

首页顶部是一整屏深色书房画布。访客停留在首屏时，固定的 `.site-header` 用半透明暗色渐变配象牙白文字；滚进下方的浅色正文区后，`study.js` 给 `<body>` 加上 `study-scrolled`，顶栏切回磨砂纸页底和深墨文字。

PR #139 里的滚动观察器是这样写的：

```js
if ('IntersectionObserver' in window) {
  new IntersectionObserver((entries) => {
    document.body.classList.toggle('study-scrolled', !entries[0].isIntersecting);
  }, { threshold: 0.15 }).observe(stage);
} else {
  const onScroll = () => {
    document.body.classList.toggle('study-scrolled', stage.getBoundingClientRect().bottom < 80);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}
```

单看纸面推理，这条批评无懈可击。按 W3C `IntersectionObserver` 规范的字面几何定义，`entry.isIntersecting` 只表示目标元素和根视口有没有几何重叠，与自定义 `threshold` 无关；与此同时，观察器只在可见比例跨过 `thresholds` 数组里列出的值时才触发回调。

顺着这个逻辑推一遍平滑向下滚动：

- `stage` 从 16% 可见降到 14% 时，跨过 `0.15` 触发回调——但此时仍有几何重叠，`isIntersecting` 还是 `true`，于是 `study-scrolled` 保持 `false`。
- `stage` 继续滚到完全离开视口（`0%`）时，因为 `0` 不在 `threshold` 列表里，不会再触发第二次回调。象牙白顶栏就会在整页上方一直卡死。

自动评审工具和 AI 编程助手各自走完了完全相同的推理链，看起来像彼此印证。其实不是：两个系统都在凭同一份规范文本静态推演，谁也没有打开浏览器跑一遍。

## 浏览器里实际发生了什么

在 Chromium（`1280x860`，日间模式，`#studyStage` 高度 `861px`）里打开线上 `https://www.frankxue.dev/`，两条真实滚动路径测出来的结果都与推论相反：

- **点击 `#overview` 锚点（`状态与笔记 ↓` / `Status & notes ↓`）**：页面落在 `scrollY = 777.5`，`#studyStage` 还露出 `83px`（约 `9.6%`，低于 `15%`）。`study-scrolled` 当场翻成了 `true`。
- **用鼠标滚轮小步平滑滚动**（11 步，每步 `120px`，间隔 `80ms`）：前 6 步（`scrollY = 720`，`stage.bottom = 141px`）保持 `false`，第 7 步（`scrollY = 840`，`stage.bottom = 21px`，约 `2.4%` 可见）立刻翻成 `true`，一直滚到 `scrollY = 1320` 都保持正常。

推理和截图之间的落差，来自前端标准里一处有案可查的分歧：[W3C `IntersectionObserver` Issue #432](https://github.com/w3c/IntersectionObserver/issues/432)（*isIntersecting definition doesn't match browsers when thresholds are involved*）。Chromium 的 Blink 引擎（以及历史上的 WebKit）把 `isIntersecting` 绑定到了目标是否越过最小配置阈值（`thresholdIndex > 0`），而不只是纯粹的几何重叠。可见比例一跌破 `0.15`，`isIntersecting` 在 Chromium 里就直接变成 `false` 了。

这里必须说明一条验证边界：旧代码的实测只在 Chromium 上跑过，我没有在 Firefox 或 Safari 上实测 `threshold: 0.15` 版本。所以这次实测只确定了 Chromium 里的表现，不证明所有浏览器引擎在非零阈值下的行为完全一致。

## 没复现，为什么还是改了

尽管线上页面在 Chromium 里并没有坏，我还是提了 [PR #140](https://github.com/frankxue831/frankxue831.github.io/pull/140)，改掉了这两行阈值配置：

```js
if ('IntersectionObserver' in window) {
  new IntersectionObserver((entries) => {
    document.body.classList.toggle('study-scrolled', !entries[0].isIntersecting);
  }, { rootMargin: '-96px 0px 0px 0px', threshold: 0 }).observe(stage);
} else {
  const onScroll = () => {
    document.body.classList.toggle('study-scrolled', stage.getBoundingClientRect().bottom < 96);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}
```

这不是为了迁就机器人，而是有三个具体的工程理由：

- **`threshold: 0` 消除了规范裂缝。** 在零阈值下，字面几何相交与 `thresholdIndex > 0` 完全等价，Blink、WebKit、Gecko 和静态检查的语义不再打架。
- **固定像素比视口百分比更稳定。** `0.15` 在 `1440px` 高的竖屏上意味着还有 `216px` 书房画布时顶栏就提前变亮，一条浅色栏会早早压在深色画布上；`-96px` 让顶栏在任何高度的屏幕上都在距自身（约 `65–72px`）相同的物理距离处切换。
- **`-96px` 避开了 `#overview` 锚点的边沿相接。** 本站 `.hero` 设了 `scroll-margin-top: 5rem`（默认 `16px` 根字号下为 `80px`）。如果把 `rootMargin` 设成 `-80px`，跳到 `#overview` 时 `stage.bottom` 会恰好贴在收缩后根视口的 `80px` 顶边上，按 W3C 规范边沿相接仍可能算作相交。多留 `16px` 设为 `-96px`，再把非 IO 降级阈值同步改成 `< 96`，两条路径就对齐了。

把 PR #140 在本地构建后，用 Chromium（`1280x860`，日间模式）同时测了 `/` 和 `/zh/`，控制台报错均为 `0`：点 `#overview` 落在 `stage.bottom = 82–83px`（`study-scrolled` 变为 `true`），滚轮逐帧下滚到 `stage.bottom = 80px` 时切换，往回滚过 `96px`（实测 `200px` 处）后干净地恢复为 `false`。

这个改法也有一个小代价：`-96px` 是按默认 `16px` 根字号下的顶栏高度定死的像素值。如果访客把浏览器默认字号调得很大，使 `5rem` 超过 `96px`，点击 `#overview` 落地后深色顶栏还会盖在剩余那一窄条深色画布上，再往下滚几个像素才会切回浅色，而不是落地瞬间立刻切换。

## 值得留下的习惯

AI 代码评审很有用，AI 编程助手读 diff 也很快。真正需要防的失败模式，是把它们俩意见一致当成独立验证。只要两个模型都在没运行代码的情况下凭同一套规范文本推理，它们的错误就是高度相关的——第二份同样言之凿凿的解释，只会把一条误报渲染得像线上事故。

多问一句「先复现给我看」，在浏览器里花两分钟，就能分清这是线上故障还是规范歧义，然后再从容决定代码值不值得顺手写得更干净。
