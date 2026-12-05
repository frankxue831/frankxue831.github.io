# Public-source review — 2026-12-05

## Scope and conclusion

The reviewed export comes from prototype source commit `90a226e7b684918c64c2887f72aa92e56d49cc4a`. It includes five runtime code files, two current scene images, the current art-direction document, and the accompanying source and migration notes.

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
- The historical browser results in README apply to the unchanged prototype runtime. No new UI behavior is introduced by this import.

The current workspace has no Ruby/Bundler runtime, so a full Jekyll build is not claimed locally. The draft pull request's existing **Site** workflow is the place to record Jekyll doctor, build, generated-site validation and image-budget results for the actual public commit.

## Remaining integration work

The standalone prototype still has global full-screen CSS, an in-memory reader, its own language/theme state and a simple link to the existing site when JavaScript is unavailable. These are documented integration tasks in [MIGRATION.md](MIGRATION.md), not evidence that the prototype already meets the production site's routing, progressive-enhancement or Content-Security-Policy requirements.
