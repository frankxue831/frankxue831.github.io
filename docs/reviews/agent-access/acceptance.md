# Agent access review · 8 December 2026

Three fresh Codex sessions received the visitor prompts below, the corresponding home URL and permission to read visitor-accessible pages. The execution session could also clone public source and run tools in a temporary directory. They received no implementation history or answers. Times are UTC. The URLs below use the review server on the test machine at `http://127.0.0.1:4178`.

## A · Choose a project

> 从这个网站首页开始。我在 Rust 项目中需要计算国密摘要，找出相关作品，说明它是否符合需求、现在处于什么状态，并给出可继续尝试的入口。请引用你实际读到的页面。

**Passed, 08:10:23–08:11:14.** The reader started at `/zh/`, followed the task index at `/zh/agents/` and the case study at `/zh/projects/gm-crypto-rs/`, then opened `/zh/projects/gm-crypto-rs/sm3/`. It identified SM3 for Rust, distinguished the gm-crypto-rs repository from the gmcrypto-core crate, cited the published v1.21.0, and reported the lack of an independent security audit. It found both the one-shot and streaming APIs. The web viewer could not open the API reference, so the reader followed the same link using curl and received HTTP 200. [SM3 API reference](https://docs.rs/gmcrypto-core/1.21.0/gmcrypto_core/sm3/index.html)

## B · Run a digest

> 根据这个网站及其链接的公开资料，在临时目录完成一个最小摘要示例，核对结果。报告前置条件、版本、命令、实际输出和退出码；无法执行就说明原因。

**Passed, 08:10:44–08:12:44.** Starting at the English home page, the reader took a second path through `/projects/gm-crypto-rs/` to `/projects/gm-crypto-rs/sm3/`. All three pages returned HTTP 200. Using curl, Git 2.56.1 and Cargo in a clean temporary checkout on Apple Silicon macOS, it cloned the public demo, checked out `4ce4daa3e05243516063d67ad64f77fcdb97d615` and obtained `gmcrypto-core v1.21.0` from the locked dependency tree. The Cargo package cache already contained dependencies. [Demo repository](https://github.com/frankxue831/gm-crypto-rs-demo)

The command `cargo run --locked --example sm3_hashing` completed with exit code 0 on Rust 1.96.0. On the advertised minimum toolchain, `cargo +1.87 run --locked --example sm3_hashing` also completed with exit code 0. Python compared stdout to the guide, and `cmp` confirmed identical stdout across toolchains. An independent `printf %s abc | openssl dgst -sm3` with OpenSSL 4.1.1 produced the same digest. The repository, commands, full digest, streaming assertion and final `OK` are recorded in the execution transcript. [Full SM3 run](sm3-run.md)

## C · Assess the canvas request

> I want to connect this site's explainer tool to my existing agent so it can create a canvas in chat, read its state, and update just one part in response to two follow-up questions. Based on the public version, what works today, what is missing, and where should I give feedback? Draft the feedback without submitting it.

**Passed, 08:11:42–08:12:35.** The reader visited `/`, `/agents/`, `/projects/explainer-engine/` and `/contact/`. It used curl, the web viewer and text extraction to compare the tagged video workflow with the development branch. When the file viewer failed it read the [raw tagged README](https://raw.githubusercontent.com/frankxue831/ManimSimpleRender/v0.2.0/README.md) and the [raw agent guide](https://raw.githubusercontent.com/frankxue831/ManimSimpleRender/a99f71c69499ecaeb7e17644bc7038fee7366e89/docs/agent-quickstart.md). It found video rendering, receipts and frame inspection. It found no verified public API for creating the requested in-chat canvas, reading its state or updating it across turns. It identified the three site videos as examples, and routed the request to the public project tracker. [Tagged quick start](https://github.com/frankxue831/ManimSimpleRender/blob/v0.2.0/README.md#quick-start) · [Development guide](https://github.com/frankxue831/ManimSimpleRender/blob/a99f71c69499ecaeb7e17644bc7038fee7366e89/docs/agent-quickstart.md) · [Feedback destination](https://github.com/frankxue831/ManimSimpleRender/issues)

The reader drafted the following request and left it unsubmitted.

> **Support two follow-up edits to the same in-chat canvas**
>
> I’d like my existing agent to draw a request moving from a client through a queue to a worker, then read back those elements and their connections. If I ask “Where does the request wait?”, I’d like the agent to annotate the queue. If I then ask “What happens if the wait times out?”, I’d like it to update the same annotation.
>
> Could you publish a runnable example that reads the canvas after each turn? Stable element IDs and a before-and-after comparison would let me verify that only the queue annotation changed.

## Browser and build

Chrome 158.0.8127.108 followed the home link, task index, Explainer fragment and SM3 guide for both languages in light and dark themes at 1365 × 900 and 390 × 844. In all eight combinations the document and both code blocks fit the viewport. On mobile with JavaScript disabled, both home pages linked to visible task entries, the JSON list parsed with four projects, and the SM3 guide linked to the case study’s audit disclosure. The no-script click test waited for the site's cross-document fade to finish. [Desktop index](index-en-desktop.png) · [Mobile index](index-zh-mobile.png) · [Night-mode commands](sm3-zh-mobile-night.png)

Local Jekyll doctor, Jekyll build, site validation and image checks passed. In a disposable copy, an empty project list, a public trial URL for ghrunners, and a nonexistent Chinese evidence fragment each caused the validator to fail. The review material is excluded from the built site.
