# AGENTS.md

This is the single source of project instructions for coding agents. Edit this file to change those instructions. [CLAUDE.md](CLAUDE.md) imports it via `@AGENTS.md`.

## Repository

[Frank Xue’s Personal Gallery](https://www.frankxue.dev/) is a bilingual Jekyll site on GitHub Pages. Jekyll is the only build step. Use handwritten CSS and vanilla JavaScript for progressive enhancement. Preserve readable content, working navigation and experiment fallbacks with JavaScript disabled.

## Commands

Use Ruby 3.3 and Bundler 2.4.22 to match the [Site workflow](.github/workflows/site.yml). Run from the repository root. On macOS the validator needs a UTF-8 locale.

```sh
bundle install
bundle exec jekyll doctor
bundle exec jekyll build
LC_ALL=en_US.UTF-8 LANG=en_US.UTF-8 ruby scripts/validate_site.rb
ruby scripts/check_images.rb
```

The validator reads `_site/`. Rebuild after source changes. It checks metadata, language pairs, links, assets, CSP and rendered gallery content. Keep `README.md`, `AGENTS.md` and `CLAUDE.md` in the `exclude` list in `_config.yml`. Jekyll can interpret Liquid examples in Markdown code spans.

Follow the [preview instructions](README.md#build-and-preview) and [browser setup](README.md#browser-and-release-checks) in the README. With a loopback server running, use both checks.

```sh
node scripts/check_study.cjs
node scripts/check_labs.cjs
```

Set `BASE_URL` for a different local port, `PLAYWRIGHT` for a local module path, or `CHROME` for a browser executable. Keep browser dependencies outside the site tree.

Pull requests and pushes to `main` run the site checks and the [release comparison](.github/workflows/release-drift.yml). The latter warns on those events and runs in strict mode on scheduled and manual runs. To check releases locally, run `DRIFT_STRICT=1 ruby scripts/check_release_drift.rb` with network access. Report unverified lookups separately. A push to `main` triggers GitHub Pages publication, including for documentation changes.

## Architecture

### Bilingual structure (EN at root, ZH under `/zh/`)

- Give each page `lang: en` or `lang: zh`. Add the English page at the root and its Chinese mirror under `zh/`. Set reciprocal `alternate` URLs in front matter. [The head](_includes/head.html) uses them for `hreflang` and [the navigation](_includes/nav.html) uses them for the language switcher.
- The homepages `/` and `/zh/` are paired automatically. The shared bilingual `404.html` intentionally omits `alternate`.
- Keep shared navigation, footer and language labels in `_data/i18n.yml`, keyed by `en` and `zh`. Read them through `site.data.i18n[page.lang]`. Never hardcode them in a template.
- Put both versions of each note in `_notes/` as `<slug>.md` and `<slug>.zh.md`. Set localized permalinks and reciprocal alternates. The Chinese note needs `locale: zh_CN` and the Chinese social image because the defaults for `zh/` do not apply here. Add the shared slug to `note_connections` in `_data/gallery.yml`, with its thread, paired exhibit and neighboring note. Both languages share `/feed.xml`.

### Layouts & includes

`_layouts/default.html` provides the shared page structure. The body classes `page--<slug>` and `lang-<locale>` derive from the URL and language. `_layouts/page.html` delegates to the default layout. `_layouts/note.html` also uses the default and resolves the note’s gallery connections.

### Rotating the homepage

For an existing exhibit, edit [`_data/gallery.yml`](_data/gallery.yml) once for both languages. The hero link and the lead card in **On Display** use the same exhibit. The **On view** panel lists project statuses in `_data/projects.yml` order.

1. Set `pulse.featured_slug` to a slug in `exhibits`. Set `pulse.companion_slugs` to exactly three distinct existing slugs in display order, excluding the lead. Keep `pulse.updated_on` accurate and quoted.
2. Verify that the lead opens its localized `url` and links to the first `related_notes` entry when present. Each companion’s title and action must open the same localized destination. The external `cipher-bench` entry uses `external: true` and points to the separately deployed `/gm-crypto-web/` site.
3. Keep `instrument_slug: null` for the site-wide `agent-replays` exhibit. All other exhibits must name a project. The lead shows the paired project’s bilingual `home_caveat` from `project_layers` when supplied, falling back to its localized status. Preserve the independent-audit disclosure for `gm-crypto-rs` in both languages.
4. Rebuild and validate. Check `/` and `/zh/` on narrow and wide screens. Tab through the cards in both directions and keep focus visible below the sticky header. Verify that in-page links still land on their targets.

The Collection pages at `/projects/` and `/zh/projects/` render the exhibit catalog, the interactive `#workbench` via `_includes/work-bench.html`, and the project list. Keep the full catalog order independent of the homepage rotation.

### Project detail pages

Keep the English and Chinese case studies in `projects/<slug>.html` and `zh/projects/<slug>.html` consistent with the Collection summaries. The bilingual gm-crypto-rs release history has separate templates (`projects/gm-crypto-rs-releases.html` and its Chinese mirror) and validator checks outside the case study structure.

Register both locales of each new case study in the `case_study` hash in `scripts/validate_site.rb`. It checks six sections, at least four trade-off cues (`Cost:` or `代价：`) and project-specific status language. Keep `<h2>` headings out of `_includes/gallery-threshold.html` so the contents rail lists only the six case study sections.

- Most projects follow `What it is / The problem / Constraints & key decisions / Evidence / Next / What it isn't`.
- Explainer Engine follows `Three examples to watch / From script to screen / What you can check / Decisions and trade-offs / Where it stands / Limits`.

Use [`_data/projects.yml`](_data/projects.yml) as the source of truth for project facts. Keep `slug`, `title`, bilingual `years` and `tags`, `status`, bilingual `status_label`, `release` and `release_source` in sync with the evidence. Check `repo_url`, `crate_url`, `docs_url`, `detail_url` and `zh_detail_url`.

- `public_source` determines whether a Source link can be shown. Verify release evidence separately.
- `_includes/project-summary.html` renders a Release row for `release_source: public_tag`. A bilingual `release_label` may rename that row, as for a tag-only release.
- For `public_main`, `private_main` and `local_tag`, supply a bilingual `snapshot_label` for the Snapshot row.

The bilingual task index at `/agents/` and `/zh/agents/` also reads project intent, purpose, limits, guide/trial URLs and labels, evidence, and feedback from this data. `/projects.json` exports the same records for direct use. Keep the stored fields visitor-public, use null for unavailable entry points, and update `checked_on` only when verifying the public evidence. The two SM3 guides use `_data/sm3_demo.yml` for the pinned example and expected output. Long-form case studies live in the page templates.

The bilingual RepoLens memory experiment uses `snapshot_commit`, `trial_url` and the first `evidence` link from the RepoLens record. When updating the snapshot, rerun the pinned test and check both locales against the observed `groundingStatus` and `changedAnchors` values.

### Design system

Use the custom properties in `:root` in [`assets/css/style.css`](assets/css/style.css). The handwritten stylesheet uses `--bg`, `--fg` and `--accent` for the palette, `--serif`, `--sans` and `--mono` for typography, and `--space-*` for spacing. The Jekyll plugins are declared in `Gemfile` and configured in `_config.yml`.

**Type system (updated by #119 / PR #120, Oct 2026; supersedes the hybrid split in `2026-05-17-home-page-readability-design.md`):** serif for identity and reading text, sans for UI, mono for metadata. Serif (`--serif`: EB Garamond → Noto Serif SC local fallback → Songti SC/STSong → SimSun → serif) covers the site mark, navigation, hero title and lede, section headings, and reading text in both EN and ZH: home preview paragraphs, work-list notes, project-detail paragraphs and lists, prose, notes and the contact intro. Sans (`--sans`: system stack) is for interface text: buttons, controls, tags and status. Mono (`--mono`: IBM Plex Mono) is for metadata and compact technical labels, including the uppercase home eyebrow. CJK glyphs fall through automatically via the font-family chain — do not split into separate stacks per locale. Open check (#124, from #119 item 11): ZH serif on real Windows may fall back to SimSun. If that reads badly, fix it with a better ZH serif fallback, or move all ZH text (titles and site mark included) to sans together. Never split ZH body and titles across serif and sans; #129 did that and was reverted in #133.

The aesthetic is **Mountain Atelier** (approved Dec 2026, documented in `docs/superpowers/specs/2026-12-06-mountain-atelier-design.md`; supersedes the former "Codex — paper & ink" cobalt aesthetic): dark warm-stone lintel header & plinth footer (`#2a241b` / `#272219`, warm ivory `#f2e9d8`, brushed gold `f` `#d0b775`), sunlit warm ivory plaster reading surface (`#ece3d2` day / `#18191b` moonlit slate night), charcoal-umber ink (`#302917`), deep olive actions (`#484625`), and warm stone-bronze rules (`#b6a688` / `#8c7c5d`), paired with `study-day.webp` / `study-night.webp` on the homepage entrance and `atelier-room.webp` on project atelier stages and subtle section-index plates. Keep new components consistent with the existing tokens; don't introduce new color values inline.

### Interactivity & the CSP envelope

Preserve progressive enhancement and the Content Security Policy in [`_includes/head.html`](_includes/head.html). Scripts, styles, fonts and connections are restricted to the same origin, with SHA-256 exceptions for the two inline scripts. Images also allow `data:`. Keep styles in the external stylesheet.

The first inline script resolves the theme before paint. The second handles motion and the homepage study layout and image preload. If either changes, update its hash in the CSP in `head.html`. The validator recomputes both hashes from the generated homepage.

Choose the lightest interaction that meets the requirement, in this order.

1. **CSS only** — hover/affordance states, transitions, reveals (all gated by `prefers-reduced-motion`).
2. **Native HTML** — `<details>` (audit drawer and `.atelier-note` project disclosures), the Popover API (glossary, with scroll auto-dismiss progressively enhanced in `contents.js`), `@view-transition` (cross-document fade). Declarative, works with zero JS, no new CSP hash.
3. **A small vanilla-JS IIFE** in `assets/js/`. Load it only on pages that need it. Same-origin external scripts need no CSP hash.
4. **A new inline script** only as a last resort. Update the CSP and the validator’s expected script count together.

[`_layouts/default.html`](_layouts/default.html) loads `main.js`, `theme.js` and `reveal.js` globally. It selects the other scripts by page.

- `study.js` runs the homepage study and illustrated notebook. `grok-relay.js` runs on the homepages and the six-agent note. The note also loads `replay.js`.
- `labs.js` supports the SM3 and citation experiments, the timing exhibit and the Collection workbench.
- `contents.js`, `copy.js` and `video-captions.js` handle the contents rail and glossary, command copying and video captions respectively.
- The shared 404 loads `locale-404.js` directly.

When scripts change, check the page-specific loading rules in `scripts/validate_site.rb`. Both colophons report the script count and approximate line count, which the validator checks against the built files.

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
- Keep the project list on both Collection pages unfiltered at its current size. Only consider filtering, sorting or search when it grows beyond about five entries. Preserve access without JavaScript, use existing tokens and avoid frameworks.
- Keep the onward `preview__link--section` links on notes, contact, Collection and colophon pages. Check both languages.
- **ZH parity rule (2026-08 audit): claims-parity, native voice.** Disclosures, hedges, limitations, numbers, and framing stance must match EN exactly; register and phrasing stay natively Chinese, and ZH may keep explanatory glosses EN doesn't need. The ZH terminology of record lives as a header comment in `_data/i18n.yml` — use it, and extend it when a new term starts recurring. Avoid future-promising hedges (暂时 / 尚未 / 等…再) where EN states present fact ("today").
