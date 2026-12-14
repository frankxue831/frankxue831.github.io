# AGENTS.md

This file provides guidance to AI coding agents (Codex, Claude Code, Devin, Cursor, and others) when working with code in this repository. It is the single source of project instructions; `CLAUDE.md` only imports it (`@AGENTS.md`). Edit this file, not `CLAUDE.md`.

## Repository

Personal site for Frank Xue at https://www.frankxue.dev — a Jekyll static site deployed via GitHub Pages (custom domain via `CNAME`). No JS framework and no build step beyond Jekyll; interactivity is nine focused vanilla JavaScript files in `assets/js/` (approximately 1600 lines total: contents rail + glossary scroll-dismiss, command copy, project experiments, shared-404 locale handling, mobile nav, scroll reveal, home Mountain Study stage, theme toggle, and Explainer video captions) used purely as progressive enhancement — every page works with JavaScript disabled.

## Commands

```bash
bundle install                # one-time, installs github-pages gem
bundle exec jekyll serve      # http://localhost:4000, watches + rebuilds
bundle exec jekyll build      # writes _site/ (also what gh-pages produces)

# Post-build validator (the de-facto test harness; CI runs this on every push/PR).
# The LC_ALL/LANG prefix is required on macOS so the script reads UTF-8 cleanly.
LC_ALL=en_US.UTF-8 LANG=en_US.UTF-8 ruby scripts/validate_site.rb
ruby scripts/check_images.rb  # image budget check (also run by CI)
```

For a local illustrated notebook and project experiment check, run `node scripts/check_study.cjs` and `node scripts/check_labs.cjs` with the preview running and Playwright Chromium available. Set `BASE_URL` for a different preview port, `PLAYWRIGHT` for a local module path, or `CHROME` for a browser executable. The Site workflow also runs both checks against the generated `_site/` after validation, keeping browser test dependencies outside the published site.

No JS build and no unit-test or linter suite. The test harness is `scripts/validate_site.rb` — a post-build validator (metadata, hreflang/i18n parity, security headers, asset integrity) that CI runs after `jekyll doctor` and `jekyll build` on every push and PR (`.github/workflows/site.yml`), alongside `scripts/check_images.rb`. Deployment is automatic on push to `main`.

Agent instruction files (`AGENTS.md`, `CLAUDE.md`) must stay in `_config.yml`'s `exclude:` list — Jekyll otherwise renders them as pages and runs Liquid over their code spans, which breaks the build.

## Architecture

### Bilingual structure (EN at root, ZH under `/zh/`)

The site ships two parallel page trees that mirror each other one-for-one:

- English pages live at the repo root (`index.html`, `about.html`, `projects.html`, `contact.html`, `projects/<slug>.html`).
- Chinese pages live under `zh/` with the same filenames (`zh/index.html`, `zh/projects/<slug>.html`, …).

Every page **must** declare `lang: en` or `lang: zh` and an `alternate:` URL pointing to its counterpart in the other language in front matter — `_includes/head.html` uses `alternate` to emit `hreflang` SEO tags, and `_includes/nav.html` uses it to decide whether to show the language switcher. The locale roots `/` and `/zh/` are special-cased to always mirror each other, so they don't need `alternate`. Pages without a counterpart (e.g. `404.html`) intentionally omit `alternate` so the switcher hides rather than 404.

All UI strings (nav labels, footer text, language switcher) live in `_data/i18n.yml` keyed by `en` / `zh`. Includes resolve them with `site.data.i18n[page.lang]`. **Never** hardcode user-facing nav/footer strings in templates — add them to `i18n.yml`.

When adding a new page: create the EN version, then the ZH mirror under `zh/`, then cross-link them with `alternate:` in both directions.

### Layouts & includes

Only one real layout (`_layouts/default.html`); `_layouts/page.html` is a thin wrapper that delegates. Pages directly use `layout: default`. The `<body>` class encodes both the page slug (`page--<slug>`) and the locale (`lang-en` / `lang-zh`) so CSS can target either.

### Project detail pages

Each featured project has two HTML files: `projects/<slug>.html` (EN) and `zh/projects/<slug>.html` (ZH). Project copy is currently inlined into these pages — there is no collection or generator. gm-crypto-rs also has a release-history page pair (`projects/gm-crypto-rs-releases.html` → `/projects/gm-crypto-rs/releases/`, plus its ZH mirror); it is guarded separately in `scripts/validate_site.rb` and is not part of the six-section `case_study` skeleton. The `projects.html` index repeats short summaries that must stay in sync with the detail pages. The home page lists every project only in its Status panel (one status pill per project, validator-pinned) and features gm-crypto-rs in section (03), whose summary must also stay in sync with the case study.

All four detail pages have six sections, enforced per page (both locales) by `scripts/validate_site.rb`'s `case_study` hash, with at least four **Cost:** (`代价：`) trade-off cues and per-page honest-status phrase guards. Three use the skeleton `What it is / The problem / Constraints & key decisions / Evidence / Next / What it isn't`; Explainer Engine leads with its videos: `Three examples to watch / From script to screen / What you can check / Decisions and trade-offs / Where it stands / Limits`. A new project page must be added to that hash, or it silently escapes the discipline.

`_data/projects.yml` is the source of truth for project facts. It drives the home Status panel on `index.html` / `zh/index.html` and the work-list rendering on `projects.html` / `zh/projects.html` via `{% for project in site.data.projects %}`. Schema per entry: `slug`, `title`, bilingual `years.{en,zh}`, bilingual `tags.{en,zh}`, `status` + bilingual `status_label.{en,zh}`, `release`, `release_source` (`public_tag` / `public_main` / `private_main` / `local_tag`), optional bilingual `release_label.{en,zh}` (renames the Release row, e.g. Explainer Engine's "Tag" for a tag-only release), bilingual `snapshot_label.{en,zh}` (every non-`public_tag` entry), `repo_url`, `crate_url`, `docs_url`, `detail_url`, `zh_detail_url`, `public_source` (boolean — controls whether templates may render a "Source" link; it does not imply a release). `project-summary.html` renders a **Release** row (or its `release_label`) only for `public_tag`; every main-branch, private, or local working state renders a **Snapshot** row from `snapshot_label`.

The bilingual task index at `/agents/` and `/zh/agents/` also reads project intent, purpose, limits, guide/trial URLs and labels, evidence, and feedback from this data. `/projects.json` exports the same records for direct use. Keep the stored fields visitor-public, use null for unavailable entry points, and update `checked_on` only when verifying the public evidence. The two SM3 guides use `_data/sm3_demo.yml` for the pinned example and expected output. Long-form case studies live in the page templates.

The bilingual RepoLens memory experiment uses `snapshot_commit`, `trial_url` and the first `evidence` link from the RepoLens record. When updating the snapshot, rerun the pinned test and check both locales against the observed `groundingStatus` and `changedAnchors` values.

### Design system

`assets/css/style.css` is a single hand-written stylesheet (~4.5k lines, no preprocessor). Jekyll plugins are declared in the `Gemfile` `:jekyll_plugins` group: `github-pages` (umbrella), `jekyll-feed` (atom), `jekyll-seo-tag` (meta / OG / hreflang), `jekyll-sitemap`. All design tokens live in `:root` custom properties at the top: `--bg` / `--fg` / `--accent` for the Mountain Atelier palette, `--serif` / `--sans` / `--mono` for typography, `--space-*` for the spacing scale.

**Type system (updated by #119 / PR #120, Oct 2026; supersedes the hybrid split in `2026-05-17-home-page-readability-design.md`):** serif for identity and reading text, sans for UI, mono for metadata. Serif (`--serif`: EB Garamond → Noto Serif SC local fallback → Songti SC/STSong → SimSun → serif) covers the site mark, navigation, hero title and lede, section headings, and reading text in both EN and ZH: home preview paragraphs, work-list notes, project-detail paragraphs and lists, prose, notes and the contact intro. Sans (`--sans`: system stack) is for interface text: buttons, controls, tags and status. Mono (`--mono`: IBM Plex Mono) is for metadata and compact technical labels, including the uppercase home eyebrow. CJK glyphs fall through automatically via the font-family chain — do not split into separate stacks per locale. Open check (#124, from #119 item 11): ZH serif on real Windows may fall back to SimSun. If that reads badly, fix it with a better ZH serif fallback, or move all ZH text (titles and site mark included) to sans together. Never split ZH body and titles across serif and sans; #129 did that and was reverted in #133.

The aesthetic is **Mountain Atelier** (approved Dec 2026, documented in `docs/superpowers/specs/2026-12-06-mountain-atelier-design.md`; supersedes the former "Codex — paper & ink" cobalt aesthetic): dark warm-stone lintel header & plinth footer (`#2a241b` / `#272219`, warm ivory `#f2e9d8`, brushed gold `f` `#d0b775`), sunlit warm ivory plaster reading surface (`#ece3d2` day / `#18191b` moonlit slate night), charcoal-umber ink (`#302917`), deep olive actions (`#484625`), and warm stone-bronze rules (`#b6a688` / `#8c7c5d`), paired with `study-day.webp` / `study-night.webp` on the homepage entrance and `atelier-room.webp` on project atelier stages and subtle section-index plates. Keep new components consistent with the existing tokens; don't introduce new color values inline.

### Interactivity & the CSP envelope

Interactivity is progressive enhancement: every page must work with JavaScript disabled, and there is no build step or framework. `_includes/head.html` ships a strict Content-Security-Policy via `<meta>` — `script-src 'self'` plus the **pinned sha256 hashes of the two inline scripts** (the pre-paint theme resolver + the motion gate); `style-src 'self'` (no inline styles); `connect-src 'self'` (no external fetch — analytics, CDNs, and remote data are blocked); `img-src 'self' data:`. `scripts/validate_site.rb` recomputes and pins those inline-script hashes, so any change to an inline script must be re-pinned there or the validator fails.

When adding interactivity, reach for the lightest tool that fits, in this order:

1. **CSS only** — hover/affordance states, transitions, reveals (all gated by `prefers-reduced-motion`).
2. **Native HTML** — `<details>` (audit drawer and `.atelier-note` project disclosures), the Popover API (glossary, with scroll auto-dismiss progressively enhanced in `contents.js`), `@view-transition` (cross-document fade). Declarative, works with zero JS, no new CSP hash.
3. **A small vanilla-JS IIFE** in `assets/js/` — only when 1–2 can't do it. The nine files are `contents.js` (contents rail + glossary scroll-dismiss), `copy.js` (command copy), `labs.js` (SM3 and citation experiments), `locale-404.js` (shared-404 locale handling), `main.js` (mobile nav), `reveal.js` (scroll reveal + instant hash/above-fold reveal), `study.js` (home Mountain Study stage: cabinet, day/night crossfade, header overlay, reversible notebook transition and four illustrated experiments), `theme.js` (theme toggle), and `video-captions.js` (Explainer captions below the video). External `.js` is governed by `script-src 'self'` and needs no hash.
4. **A new inline script** — last resort; add its sha256 to the CSP in `head.html` (the validator pins it).

External CDNs, web fonts, and analytics are out — fonts are self-hosted and `connect-src` is `'self'`.

## Content rules (from `docs/superpowers/specs/`)

Specs in `docs/superpowers/specs/` encode current design direction — read the most recent before substantive content or design changes:

- `2026-12-06-mountain-atelier-design.md` — approved Mountain Atelier (Option 1) full-site visual system, tokens, and three-family page architecture.
- `2026-05-16-portfolio-project-depth-design.md` — project data model + the source-of-truth rule below.
- `2026-05-17-home-page-readability-design.md` — hybrid type system (sans for body, serif for display, mono for labels). Type split superseded by #119 (serif for reading text); see Type system above.

The portfolio spec defines a strict **source-of-truth** rule for project copy:

> The site must describe public/tagged release state, not untagged local branch state.

When editing project pages, version numbers, release notes, or shipped-feature claims:

- Tie every claim to a public release tag or public `origin/main`. Don't promote unreleased local work to "shipped."
- `gm-crypto-rs`: the published evidence snapshot used by the site is the `release` value in `_data/projects.yml` (do not hardcode it here); AEAD support is shipped. Future roadmap statements must be sourced from the public repository rather than inferred from this site's older release narrative.
- `ghrunners`: repo is currently private/local-only — describe as local/private and **do not** add a public source link until the GitHub repo is reachable.

For a public release date, prefer crates.io publication metadata when the page means publication, and the immutable annotated tagger timestamp when the page means the signed/tagged release. Record which meaning the page uses; do not substitute a mutable commit date or a review observation.

When the user asks to update a project page, verify the public release state (e.g. `git ls-remote --tags`, crates.io, the project's own repo) before changing version numbers or feature claims.

## Conventions to preserve

- Public email is intentionally omitted from the site (see comment in `_config.yml`). Don't add `mailto:` links or restore `email:` without an explicit ask — the config comment lists the touchpoints to update if it ever comes back.
- The footer / hero / contact templates assume the no-email state; check those four files together if the user does ask to restore it.
- `permalink: pretty` is set globally, so internal links should use trailing-slash paths (`/projects/gm-crypto-rs/`, not `.html`).
- `projects.html` is a deliberately unfiltered `{% for %}` list ("a short, honest list" at the current 4-project scale). Don't add filter/sort/search UI unless the list outgrows ~5 entries — and if it does, it must be progressive enhancement (works with JS off), tokens only, no framework.
- Terminal pages (`notes`, `contact`, `projects`) carry an onward `preview__link--section` CTA so reading doesn't dead-end — mirrors the home-page section CTAs. `scripts/validate_site.rb` guards presence on notes/contact; keep the pattern when editing these pages.
- **ZH parity rule (2026-08 audit): claims-parity, native voice.** Disclosures, hedges, limitations, numbers, and framing stance must match EN exactly; register and phrasing stay natively Chinese, and ZH may keep explanatory glosses EN doesn't need. The ZH terminology of record lives as a header comment in `_data/i18n.yml` — use it, and extend it when a new term starts recurring. Avoid future-promising hedges (暂时 / 尚未 / 等…再) where EN states present fact ("today").
