---
title: "替 Grok 点两下：六场 AI 访客逛书房的真实回放"
title_breaks: "替 Grok 点两下：<wbr>六场 AI 访客逛书房的真实回放"
date: 2026-12-20
permalink: /zh/notes/six-agents-in-the-study/
lang: zh
locale: zh_CN
image:
  path: /assets/img/social-card.zh.png
  width: 1200
  height: 630
  alt: "Frank Xue——软件工程师。借助 AI，做有用的软件。"
alternate: /notes/six-agents-in-the-study/
replay_lab: true
description: "接手 10 秒中转程序，替 Grok 点出进书房的前两下，亲眼看到截图和动作怎样串成回放；下面还可自由翻看全部六场真实记录与事后自述。"
excerpt: "我问 Codex 能不能找几个没见过本站的 Agent 自由逛一遍。接手程序 10 秒，替 Grok 点出进书房的前两下，再自由翻看全部六场真实回放与自述。"
---

前阵子我问 Codex，能不能找几个没有接触过这个网站的 Agent，在没有路线引导的情况下分别体验本站更早的两个版本，看看它们会怎么探索。开场只给了自由浏览说明和动作格式，每轮用通用提示传回原始截图，不指定逛哪里也不纠正落点。下面都是历史记录重现（不实时调用 Agent，不上传数据）。先亲手替 Grok 点完进书房的前两下，再往下自由翻看全部六场真实回放和自述。

{% include grok-relay.html mode='inline' %}

## 全部六场真实回放与事后自述

`P02` 是上面这段 Grok CLI 自动循环的完整 20 步记录；其余五场（`P01`、`P03`、`P04`、`P05`、`P06`）保持匿名，编号不表示模型、版本或顺序。每场都在同一会话结束后回答了四道相同的开放问题——点下方四处卡片，或直接任选一场翻看。

{% include agent-replay.html %}

<div class="replay-takeaways">
    <section class="replay-card">
        <h2>画面和自述里直接看得到的几件事</h2>
        <ul>
            <li><strong>六场第 1 步都点向右侧作品柜</strong>，首页期间 0 场滚动、0 场点左侧书桌；其中 <a class="replay-jump" href="#replay-record-P02" data-replay-jump="P02:1:before:steps">`P02`</a>、<a class="replay-jump" href="#replay-record-P04" data-replay-jump="P04:1:before:steps">`P04`</a>、<a class="replay-jump" href="#replay-record-P06" data-replay-jump="P06:1:before:steps">`P06`</a> 第一下都落在柜底木框上，第 2 步才打开。</li>
            <li><strong>动作和记忆有时对不上</strong>：<a class="replay-jump" href="#replay-record-P02" data-replay-jump="P02:9:before:interview">`P02` 第 9–10 步</a>点在标签栏下方约 10 像素处，事后自述却记成点过「修改前 / 还原后」但画面没变；<a class="replay-jump" href="#replay-record-P05" data-replay-jump="P05:16:after:interview">`P05` 第 16 步</a>下滚后把顶部计数滚出视口，事后仍好奇再翻几位的变化位数。</li>
            <li><strong>六场只看到截去一半的第三项</strong>：在 `960 × 640` 下，`Explainer Engine` 的说明被底部柜框截断，六场均未点进；事后自述里 `P01`、`P03`、`P04` 明确表示好奇或想打开，`P05`、`P06` 则把它列在还没读到的项目里。</li>
            <li><strong>两场主动停在第 6 步</strong>：<a class="replay-jump" href="#replay-record-P01" data-replay-jump="P01:5:after:interview">`P01`</a> 与 <a class="replay-jump" href="#replay-record-P03" data-replay-jump="P03:5:after:interview">`P03`</a> 都在滚动看到本地命令后主动结束；<a class="replay-jump" href="#replay-record-P04" data-replay-jump="P04:3:after:interview">`P04`</a> 与 <a class="replay-jump" href="#replay-record-P06" data-replay-jump="P06:5:after:interview">`P06`</a> 则一路下滚案例页直到步数上限。</li>
        </ul>
    </section>

    <section class="replay-card">
        <h2>回放不能证明的事（边界）</h2>
        <ul>
            <li><strong>不是六场都全自动，也不代表六个模型</strong>：`P02` 由 Grok CLI 脚本自动循环；其余五场保持匿名，其中有几场是通过桌面应用逐次中转截图和动作。画面和自述里也没有版本或身份对应表。</li>
            <li><strong>按截图和动作重建，不是连续录屏</strong>：固定间隔播放不反映真实停留时间；每步只看 `960 × 640` 静态图、无悬停反馈，点空夹杂着坐标估算误差。</li>
            <li><strong>动作不等于动机，也不能代替真人测试</strong>：仅凭滚动或停下，无法断定是否逐字细读，也不能证明真人访客一定会这样点。</li>
        </ul>
    </section>
</div>

<section class="replay-try">
    <h2>「这事我是不是也可以试试？」</h2>
    <p>以后再做别的产品，我也想先这样试一试——让几个 Agent 自己逛一遍，看看哪些地方跟我原本想的不一样。骨架其实就四步：</p>
    <ol>
        <li><strong>只给固定尺寸的视口截图</strong>，不给源码或 DOM，让画面层级自己说话。</li>
        <li><strong>每次只接一个动作</strong>（点击坐标、滚动像素或结束），由程序或人工在浏览器执行并存下前后两张图。</li>
        <li><strong>把截图和动作按顺序串成回放</strong>，最好标出点击落点，比单看文字总结直觉得多。</li>
        <li><strong>结束后在同一会话里问三四道开放问题</strong>，把原话摆在动作旁边对照，同时记住它替代不了真人。</li>
    </ol>
</section>
