# SM3 example run

On 2026-12-08 between 08:09:22 and 08:09:50 UTC, the commands displayed by the English and Chinese guides ran in a fresh temporary directory on macOS 27.2.1 (26B131), arm64. The Rust toolchain and the local Cargo download cache were already present. The clone had a fresh build directory.

| Tool | Reported version |
| --- | --- |
| Git | 2.56.1 |
| rustc | 1.96.0 (ac68faa20 2026-05-25) |
| Cargo | 1.96.0 (30a34c682 2026-05-25) |

## Commands

Each step completed with exit code 0.

```sh
git clone https://github.com/frankxue831/gm-crypto-rs-demo.git
cd gm-crypto-rs-demo
git checkout --detach 4ce4daa3e05243516063d67ad64f77fcdb97d615
cargo tree --locked -p gmcrypto-core --depth 0
cargo run --locked --example sm3_hashing
```

`git rev-parse HEAD` returned `4ce4daa3e05243516063d67ad64f77fcdb97d615`. The manifest requires Rust 1.87 and pins `gmcrypto-core = "=1.21.0"`. Cargo used the committed lockfile. The tree command printed `gmcrypto-core v1.21.0` and the build compiled that crate. After the run, `git diff --exit-code -- Cargo.lock` returned 0. [Manifest](https://github.com/frankxue831/gm-crypto-rs-demo/blob/4ce4daa3e05243516063d67ad64f77fcdb97d615/Cargo.toml) · [Lockfile](https://github.com/frankxue831/gm-crypto-rs-demo/blob/4ce4daa3e05243516063d67ad64f77fcdb97d615/Cargo.lock)

## Program stdout

```text
== SM3 (GB/T 32905-2016): 256-bit hash ==

sm3("abc") = 66c7f0f462eeedd9d1f2d46bdc10e4e24167c4875cf2f7a2297da02b8f4ba8e0
  matches the published GB/T 32905 vector
  streaming update("a") + update("bc") == one-shot

OK
```

The example's assertions checked the three-byte input against the published vector and checked the same bytes split across two updates. Both guides rendered the same commands and expected output. A byte comparison of stdout against each built HTML output block passed, accounting for the terminal's final newline. This verifies this example on the recorded environment. [Example source](https://github.com/frankxue831/gm-crypto-rs-demo/blob/4ce4daa3e05243516063d67ad64f77fcdb97d615/examples/sm3_hashing.rs)
