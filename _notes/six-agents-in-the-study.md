---
title: "Click twice as Grok: six real AI agent visits to the study"
date: 2026-12-20
permalink: /notes/six-agents-in-the-study/
lang: en
alternate: /zh/notes/six-agents-in-the-study/
replay_lab: true
description: "Take over the relay program for 10 seconds, run Grok’s opening two clicks in the study, see how screenshots and JSON actions become a replay, and browse all six real sessions."
excerpt: "I asked Codex if AI agents that had never seen this site could browse it freely. Run Grok’s first two clicks yourself, see how the replay was built, then inspect all six visits."
---

A while back I asked Codex if a few AI agents that had never seen this site could browse two earlier versions freely, with no route guidance, and see what they explore. Each session started with free-browsing instructions and an action format, then received raw screenshots with a generic turn prompt — never told where to go or whether a click missed. Everything here is a historical replay (no live agent calls, nothing uploaded). Take over the loop for Grok's opening two clicks first, then explore all six real replays and interviews below.

{% include grok-relay.html mode='inline' %}

## All six real replays and post-visit interviews

`P02` is the full 20-step record from the automated Grok CLI loop above. The other five sessions (`P01`, `P03`, `P04`, `P05`, `P06`) stay anonymous; IDs carry no model, version, or chronological order. Right after browsing ended, each session answered the same four open questions — jump to a highlight below or pick any session to step through.

{% include agent-replay.html %}

<div class="replay-takeaways">
    <section class="replay-card">
        <h2>A few things directly visible in the frames and answers</h2>
        <ul>
            <li><strong>All 6 clicked toward the cabinet on step 1</strong>, with 0 scrolls and 0 desk clicks on the home page; <a class="replay-jump" href="#replay-record-P02" data-replay-jump="P02:1:before:steps">`P02`</a>, <a class="replay-jump" href="#replay-record-P04" data-replay-jump="P04:1:before:steps">`P04`</a>, and <a class="replay-jump" href="#replay-record-P06" data-replay-jump="P06:1:before:steps">`P06`</a> hit its lower wooden frame first and opened it on step 2.</li>
            <li><strong>Actions and recall diverge in concrete places</strong>: <a class="replay-jump" href="#replay-record-P02" data-replay-jump="P02:9:before:interview">`P02` steps 9–10</a> landed ~10 px below the scan tabs yet Q4 recalled clicking them with no change; <a class="replay-jump" href="#replay-record-P05" data-replay-jump="P05:16:after:interview">`P05` step 16</a> scrolled the top bit counter out of view before flipping row `c`.</li>
            <li><strong>The third cabinet entry was clipped in all 6 runs</strong>: at `960 × 640`, the blurb under `Explainer Engine` was cut off by the lower trim and 0 sessions opened it. In Q4, `P01`, `P03`, and `P04` explicitly noted curiosity or wanting to open it, while `P05` and `P06` listed it among unread items.</li>
            <li><strong>Two stopped voluntarily on step 6</strong>: <a class="replay-jump" href="#replay-record-P01" data-replay-jump="P01:5:after:interview">`P01`</a> and <a class="replay-jump" href="#replay-record-P03" data-replay-jump="P03:5:after:interview">`P03`</a> both stopped after scrolling to local commands, while <a class="replay-jump" href="#replay-record-P04" data-replay-jump="P04:3:after:interview">`P04`</a> and <a class="replay-jump" href="#replay-record-P06" data-replay-jump="P06:5:after:interview">`P06`</a> scrolled down the case study until the 20-step cap.</li>
        </ul>
    </section>

    <section class="replay-card">
        <h2>What these replays cannot prove (limits)</h2>
        <ul>
            <li><strong>Not all 6 ran fully automatically, and 6 sessions is not 6 models</strong>: `P02` ran in an automated Grok CLI loop; the other 5 stay anonymous, and several relayed screenshots and actions turn by turn through a desktop app. Neither model identity nor site-version mapping is shown.</li>
            <li><strong>Reconstructed from screenshots and actions, not live video</strong>: fixed-interval playback does not reflect real pause time; seeing only static `960 × 640` pixels with no hover mixes UI friction with coordinate-aiming error.</li>
            <li><strong>Logs cannot prove motive or replace real visitors</strong>: scrolling or stopping does not prove reading depth, intent, or how real humans will use the site.</li>
        </ul>
    </section>
</div>

<section class="replay-try">
    <h2>“Could I try this too?”</h2>
    <p>Next time I build a product or tool, I want to run a round like this too — let a few agents try it on their own and see where their path diverges from what I expected. The whole recipe is four steps:</p>
    <ol>
        <li><strong>Show only a fixed-size viewport screenshot</strong> — no HTML or DOM — so visual hierarchy stands on its own.</li>
        <li><strong>Accept one action per turn</strong> (click coordinates, scroll pixels, or stop), execute it in the browser, and save before/after frames.</li>
        <li><strong>String the frames and click targets into a replay</strong> — one missed coordinate reveals far more than a text summary.</li>
        <li><strong>Ask 3–4 open questions in the same session afterward</strong>, read the answers beside the frames, and still test with real people when it counts.</li>
    </ol>
</section>
