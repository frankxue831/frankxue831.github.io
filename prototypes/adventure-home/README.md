# Frank Xue — interactive personal-site preview

A bounded design prototype for frankxue.dev. The personal-site content remains directly accessible while a cabinet in a fixed illustrated scene offers a short discovery interaction.

## Current revision: a clear first action

The latest 2026-12-05 revision responds to a specific first-visit problem: the cabinet could be opened, but the homepage did not make that next step noticeable enough. The primary action is now a visible **Open the cabinet / 打开作品柜** button. Its first click opens the cabinet in the scene and focuses the first project, without immediately covering the scene with the reading panel.

The cabinet itself previews **3 tools & experiments** and says **Click to open**. Its border and handle give one finite introductory cue; opening the cabinet removes that cue for the rest of the page session. Hover and keyboard focus on the primary button can also highlight the cabinet, while the static button and labels remain usable without hover. Once open, the welcome message invites a project choice and the primary button becomes **Browse all work**, which opens the normal reading list.

The small SM3 experiment is inside the gm-crypto-rs reading panel. It provides something to try after discovering a project, while the homepage stays focused on the first action.

### Day and night

The 2026-12-05 revision presents the same mountain study in daylight and at night. A small lighting control offers **Follow system / Day / Night**. Automatic mode follows the browser's system color preference; a manual choice is remembered locally and can be returned to automatic mode.

## Run this prototype

From the repository root, serve the static files with Python 3:

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory prototypes/adventure-home/dist
```

Open <http://127.0.0.1:8000/>. No package installation, Jekyll build, API key, or backend is required. Project and contact links open existing public destinations; the room itself loads its scripts, styles and images locally.

## Source and integration status

This public snapshot was imported on 2026-12-05 from the reviewed Sites source commit `90a226e7b684918c64c2887f72aa92e56d49cc4a`. The five runtime code files and two active scene images are byte-identical to that revision. Publication preparation changes the accompanying documentation and adds the repository's `prototypes/` build exclusion.

The prototype lives in `prototypes/adventure-home/` on the `feat/adventure-home` development branch. It is a standalone design preview, not yet the Jekyll homepage. The repository's `_config.yml` excludes `prototypes/` from the generated production site.

See [MIGRATION.md](MIGRATION.md) for the route into the existing bilingual site and [PUBLICATION-REVIEW.md](PUBLICATION-REVIEW.md) for this snapshot's public-source review. The original preview's deployment identity and access configuration are not part of this export.

## Implemented experience

- Open/close a shutter integrated into a painted cabinet recess.
- Start with a prominent cabinet-opening action; the open state presents the project choices and a secondary action to browse all work.
- Receive a single introductory cabinet cue, with keyboard-focus feedback and reduced-motion support.
- Read three project summaries sourced from public repositories and follow their demo/source links.
- Compare two real, fixed SM3 examples in the gm-crypto-rs panel by changing one letter; differing digest characters are highlighted with a background and underline.
- Return to the same scene with the cabinet state preserved during the session.
- Direct Work, About and Contact navigation; Chinese/English switching.
- Day/night scene images share the same dimensions and framing. Changing lighting preserves the open cabinet, selected project, reading position and focus.
- Early theme selection avoids displaying the wrong lighting mode while the application starts. The preference remains usable when local storage is unavailable.
- Switching language preserves the reading scroll position.
- Keyboard navigation, Escape to return, touch-sized main controls, system reduced-motion support.
- Small-screen scene framing keeps the cabinet reachable; content uses a normal scrollable reading surface.

## Scope and constraints

This is one design preview, not a final selection of art direction. It uses two generated lighting variants and simple HTML/CSS/JavaScript. There is no character animation, free camera, physical simulation, application login, backend, or data collection. The original hosted preview used platform access control; this standalone export has no built-in access gate. Cabinet, discovery, reading and example state are kept in memory and reset on reload; the lighting preference is stored locally when available. The room is an invented artistic setting.

This directory contains an independent prototype. Its scene, navigation and in-memory reading panels have not yet been connected to the production Jekyll layouts, routes or data files.

Portrait framing prioritizes an accessible cabinet and usable reading controls. The full mountain vista is best appreciated in a wide or landscape viewport.

At widths up to 700px and heights up to 600px, the welcome heading is hidden to prevent overlap with the cabinet controls. The primary action remains visible, with its supporting description linked through `aria-describedby`.

## Content sources checked 2026-12-05

- https://github.com/frankxue831/gm-crypto-rs
- https://github.com/frankxue831/repolens-kit
- https://www.frankxue.dev/projects/explainer-engine/
- https://github.com/frankxue831/ManimSimpleRender
- https://www.frankxue.dev/about/
- https://www.frankxue.dev/contact/

RepoLens summaries use the public repolens-kit repository and describe an early-development project. The next-generation MSR direction is described as exploration, not a delivered capability. These are dated source checks, not an end-to-end verification of the external projects.

## Files

- `dist/index.html`: semantic structure, primary entry action, early theme selection, two scene layers and the lighting control.
- `dist/style.css`: day/night presentation, first-action emphasis, finite cabinet cue, shutter, reading surfaces and responsive treatment.
- `dist/app.js`: content, bilingual UI, cabinet/discovery/reading state, primary-action changes and system/manual lighting preferences.
- `dist/crypto-note.js`: bilingual fixed-example SM3 interaction and its in-session state.
- `dist/crypto-note.css`: example layout, wrapping digest text and accessible change highlighting.
- `dist/assets/study-day.webp`: current daylight scenery, 1672 × 941, 355,062 bytes.
- `dist/assets/study-night.webp`: current night scenery, 1672 × 941, 235,770 bytes.
- `ART-DIRECTION-DAY-NIGHT.md`: current art direction, matched-image prompts, geometry and portrait-framing decisions.
- `MIGRATION.md`: integration scope, production conventions and the next implementation steps.
- `PUBLICATION-REVIEW.md`: reviewed export scope, asset provenance and verification boundaries.

The unused earlier scene and its obsolete art-direction document are not included in this snapshot.

The two active scene images total **590,832 bytes** (approximately 577 KiB). This is their combined asset size, not a measured network-transfer or whole-page performance result.

## SM3 example provenance

The example compares these exact UTF-8 strings, with **no trailing newline**. The values were calculated and checked with Python `hashlib` and OpenSSL; independent source review recomputed both with `hashlib` and confirmed an exact match.

```text
hello, frank.
b0274131d742c50b49f66712f500c8ddb5ad43454ff5a771dcc6701d9d691576

hello, Frank.
dd6b50464d6aeabd778c9dd691250f62efcde9a658b9cf7589661826f527ad87
```

The page identifies these as two fixed examples. The button switches between the precomputed values and highlights hexadecimal characters that differ from the original digest. Arbitrary input remains available through the project's existing browser-tool link. The note does not load a cryptographic library or claim to run a live gm-crypto-rs backend.

## Verification

The following browser observations were recorded for the original runtime revision, which is unchanged in this export. They are retained as historical evidence; this documentation-only publication preparation does not claim a new browser run. Current export checks are recorded in [PUBLICATION-REVIEW.md](PUBLICATION-REVIEW.md).

### First-action revision — 2026-12-05

- `node --check dist/app.js` and `node --check dist/crypto-note.js` passed.
- Desktop cloud-browser review confirmed that the first primary-button click opened only the cabinet, left the reader closed, focused the first project and removed the introductory cue. The subsequent **Browse all work** action opened the work list.
- Closing and reopening the cabinet, switching to night and switching to English did not replay the discovery cue.
- Changing the SM3 example preserved its state. Day-to-night and Chinese-to-English changes retained that state and `readerScroll.scrollTop` at 269.
- A 360 × 568 iframe viewport confirmed no overlap in the closed-cabinet state and successful cabinet opening with Enter.
- A 360 × 640 iframe viewport confirmed that the English open-state heading remained on one line without overlap. The fingerprint element's `scrollWidth` and `clientWidth` were both 274px, with no horizontal text overflow.
- A 390 × 844 iframe viewport confirmed that the Chinese closed-cabinet state did not overlap.
- The manual motion-off control reduced the cue's computed animation duration to `1e-06s` with one iteration. System reduced-motion handling was checked in source; operating-system emulation was not performed.
- Independent source review prompted two fixes: the highlighted digest characters now use the main text color while retaining the accent-colored underline, and the shortest layouts hide the welcome heading to avoid overlap with cabinet controls.

These checks verify operation and layout in the tested viewports. They do not establish that first-time visitors will notice or choose the cabinet; that design outcome still needs user feedback or observation of a new visitor.

### Earlier day/night revision — 2026-12-05

- JavaScript syntax validation with `node --check dist/app.js`, plus source and whitespace checks.
- Desktop cloud-browser review: opened the cabinet and the gm-crypto-rs project; changed day/night lighting while keeping the cabinet open, the same project selected and `readerScroll.scrollTop` at 19.
- Language switching preserved the reading position. A manually selected theme was restored after a page refresh.
- A 390 × 844 iframe viewport confirmed that the cabinet and lighting menu remained usable.
- A 360 × 640 iframe viewport confirmed that switching from night to day while reading preserved `readerScroll.scrollTop` at 291.
- A 768 × 1024 iframe viewport confirmed that the cabinet's outer frame remained visible.
- Independent review led to fixes for the dark intermediate frame caused by fading both images simultaneously, and for small-text contrast in the day theme.

These are **cloud-browser viewport checks**, not tests on physical phones or touch hardware. Live changes to the operating system's color preference and its reduced-motion setting were not simulated; their handling was checked in source. Broad device and performance profiling has not been performed.

External demo/source destinations were verified from official pages, but the preview did not execute every external project's workflow. The subjective quality of the art direction and interaction remains for user review.
