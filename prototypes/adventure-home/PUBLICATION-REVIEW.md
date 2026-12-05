# Public-source review — 2026-12-05

## Original import at `580aaf8`

The following source, artwork and byte comparisons cover website import commit `580aaf8`. The reviewed export came from prototype source commit `90a226e7b684918c64c2887f72aa92e56d49cc4a`. It includes five runtime code files, two current scene images, the current art-direction document, and the accompanying source and migration notes.

Source and content reviews found no blocking issue for publishing this bounded prototype in the existing public website repository. Publication preparation removes deployment-specific documentation and the unused earlier artwork, and explicitly excludes `prototypes/` from the Jekyll output. The runtime code and active images are preserved without changes.

This is a source-and-artifact review with the checks described below. It is not a penetration test, a comprehensive accessibility assessment, or an assessment of the security of the linked software projects.

## Findings and handling

| Area | Observation and disposition |
| --- | --- |
| Credentials and private information | No API keys, access tokens, passwords, private keys, private email addresses, internal network endpoints or workplace data were found in the selected export. The original local workspace path, private preview URL and platform project identifier were removed from the public README. |
| Deployment configuration | The original preview's deployment configuration and repository internals are outside the export. This is a portable static source snapshot. |
| Network behavior | Runtime resources are local relative files. The inspected code contains no fetch/XHR/WebSocket requests, analytics, beacons, external scripts or remote font dependencies. Public project and contact destinations are ordinary user-initiated links. |
| DOM content | HTML fragments come from fixed, local copy and fixed SM3 samples. Project strings and link values are escaped; reader page selection uses an allowlist. No untrusted query, hash, network or user-input content flows into the HTML rendering paths. |
| External links | Links opened in a new tab include `noopener noreferrer`. Destinations are public GitHub, frankxue.dev and the owner's already-public LinkedIn profile. |
| Browser storage | Only a bounded lighting preference is persisted. Storage errors are handled. Scene and sample state are held in memory. |
| Documentation | Removed stale statements saying the code is not on GitHub. Project-summary source verification is distinguished from verification of whole external projects. |
| Build scope | `_config.yml` excludes `prototypes/`; this import is not a production homepage deployment. |

## Artwork provenance

The two active scene images were produced with the conversation's image-generation tool. The recorded workflow cleaned the night composition, generated a matching day-lighting edit and encoded both as WebP. [ART-DIRECTION-DAY-NIGHT.md](ART-DIRECTION-DAY-NIGHT.md) records the prompts and geometry.

The documents refer to Dark Souls III's Irithyll as an atmospheric reference. No game screenshot, extracted game asset or third-party logo is included in this export. Visual inspection found no people, recognizable logos, watermarks or game interface elements in the two images. These observations do not establish exclusivity or guarantee legal clearance of generated artwork.

| File | Dimensions | Bytes | SHA-256 |
| --- | --- | ---: | --- |
| `dist/assets/study-day.webp` | 1672 × 941 | 355,062 | `4dbedb891f1e93ea48cab488b56b267557315afac3a58f4164ef86887ed04f0d` |
| `dist/assets/study-night.webp` | 1672 × 941 | 235,770 | `c15866140d80663f5412e851d9d1dba12c6073fb09071b88e15fe350bff8faf0` |

Both WebP files contain only the VP8 image chunk: no EXIF, XMP or ICC metadata blocks were found. The unused earlier PNG and its obsolete dedicated art-direction document are not included.

## Content and technical checks

- Re-read the public README files for [gm-crypto-rs](https://github.com/frankxue831/gm-crypto-rs/blob/main/README.md), [repolens-kit](https://github.com/frankxue831/repolens-kit/blob/main/README.md) and [ManimSimpleRender](https://github.com/frankxue831/ManimSimpleRender/blob/master/README.md). The short summaries distinguish released cryptographic tools, early RepoLens development, existing video tools and the exploratory next-generation interaction direction.
- Independently recomputed both SM3 examples with Python `hashlib`. They match the two fixed, newline-free UTF-8 samples in the source. The UI does not claim arbitrary-input computation or a live cryptographic backend.
- JavaScript syntax checks passed for `dist/app.js` and `dist/crypto-note.js`.
- Byte comparison confirmed all five runtime code files and both active images match the source revision. Local HTML/CSS asset references resolve. Parsing the before/after Jekyll configuration confirmed that adding `prototypes/` to `exclude` is its only data change.
- The historical browser results in the README cover the original runtime imported at `580aaf8`. Commit `005653f` subsequently changed `dist/app.js`, `dist/index.html`, `dist/style.css` and `dist/crypto-note.css`, and added local fonts.

GitHub Actions ran the original import's Jekyll checks. [Site build for `580aaf8`](https://github.com/frankxue831/frankxue831.github.io/actions/runs/47497454416)

## Production homepage verification

PR #139 integrates the mountain study into the English and Chinese production homepages. Merging the PR to `main` deploys both routes. The cabinet links to the three public case studies in the current locale. The standalone preview stays under `prototypes/`, outside the generated site.

### Browser checks on 2026-12-05

Served the generated `_site/` over local HTTP and opened each route in a fresh Chrome 158 context for each row below. Both `/` and `/zh/` passed all eight configurations. Request counts were taken from browser network events.

| Browser condition | Viewport | OS preference / saved preference | Observed result on each route |
| --- | --- | --- | --- |
| JavaScript disabled | 320 × 568 | Dark / auto | Night image only. The static project list was 241px wide. |
| JavaScript disabled | 390 × 844 | Light / auto | Day image only. The static list was 301px wide. |
| Only `study.js` blocked | 320 × 568 | Light / auto | Day image only. The static list was 241px wide. |
| Only `study.js` blocked | 390 × 844 | Dark / auto | Night image only. The static list was 301px wide. |
| Only `study.js` blocked | 1280 × 800 | Light / dark | Night image only. The static list was 326px wide. |
| Full JavaScript, reduced motion | 390 × 844 | Dark / auto | Night image only. Keyboard open, Escape, project navigation and browser Back passed. |
| Full JavaScript | 1280 × 800 | Dark / light | Only the day image loaded initially. Selecting dark loaded the night image and kept the cabinet open. |
| Full JavaScript | 1280 × 800 | Light / dark | Only the night image loaded initially. Selecting light loaded the day image and kept the cabinet open. |

For each static fallback, all three project titles fit on one line. The list fit its contents without horizontal or vertical scrolling. The shutter and plaque were hidden. Tab reached successive project links and Enter opened the locale-specific Explainer Engine case study. The all-work link pointed to the matching projects index.

In each enhanced configuration, Enter on the cabinet entry focused the first project. Escape closed the cabinet and returned focus to the shutter. Reopening, following the first case study and using browser Back returned to the same locale's homepage. The selected scene exposed its own localized image description.

### Repository checks

The integrated build passed `bundle exec jekyll doctor`, `bundle exec jekyll build`, `ruby scripts/validate_site.rb`, `ruby scripts/check_images.rb` and `node --check assets/js/study.js`. The generated directory contained both homepages and excluded `prototypes/`.
