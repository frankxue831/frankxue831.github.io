# Integrating the adventure homepage

## Destination

The canonical website repository remains `frankxue831/frankxue831.github.io`. The production site uses Jekyll and GitHub Pages, with English at `/` and Chinese at `/zh/`. The current `CNAME` is `www.frankxue.dev`.

PR #139 puts the mountain study on both production homepages through `_includes/study-stage.html`. The three cabinet entries link to locale-specific project pages. Jekyll excludes the standalone preview under `prototypes/`. Merging to `main` deploys the integrated pages through GitHub Pages. [Production verification](PUBLICATION-REVIEW.md#production-homepage-verification)

## Design to retain

- A fixed mountain-study scene with an open view and a nearby works cabinet.
- Matched day and night compositions representing the same room.
- A conspicuous first action that opens the cabinet before opening a reader.
- Direct access to work, about and contact information alongside the discovery interaction.
- Keyboard access, readable mobile content and reduced-motion behavior.
- A small, explicitly fixed SM3 example inside the relevant project.

The first production integration should cover the homepage and one real project journey. Other reading pages can adopt the new visual language incrementally.

## Integration map

| Prototype part | Production integration |
| --- | --- |
| `dist/index.html` | A homepage-specific Jekyll layout or include, used by both `index.html` and `zh/index.html`. Keep existing metadata, canonical URLs and language alternates. |
| `dist/style.css` | Homepage-scoped styles. Contain the full-screen layout, body overflow rules, global selectors and scene variables so reading pages remain scrollable. |
| Scene WebP images | Local assets under the production site's assets directory. Use Jekyll URL filters for the final paths. |
| Hardcoded project objects | Use `_data/projects.yml` for project facts and the established templates for prose. Generate homepage summaries at build time. Keep current names and release/snapshot distinctions consistent. |
| Browser-tool link | Keep `/gm-crypto-web/`, listed in `_data/tools.yml` as a separately hosted Pages sub-site. It is not built by the root website repository. |
| In-memory reader panels | Give every work item a real project URL. Any overlay enhancement must preserve direct navigation, refresh, browser back and links that work without JavaScript. |
| Local bilingual strings | Use the formal EN/ZH routes, `lang`/`alternate` front matter and `_data/i18n.yml` for shared UI. |
| `day` / `night` preference | Map the scene lighting to the existing `light` / `dark` theme and `frankxue.theme` preference. Use a single theme decision across the scene and reading pages. |
| Inline pre-paint resolver | Reuse the production resolver and Content-Security-Policy. Do not weaken the current policy to copy the prototype unchanged. |
| `noscript` link to the current home | Replace it with useful, static project navigation when the scene becomes the actual homepage. Linking the new homepage to itself is not a fallback. |

The prototype's `frankxue-theme-preference` value is stored on the preview origin. Browser storage does not move automatically between that origin and the production domain.

## Original migration sequence

1. Preserve this reviewed snapshot and its design notes.
2. Implement the scene inside the existing site's homepage structure. Establish one complete path from cabinet to a real project page and back.
3. Connect the existing project facts, locale routes and theme behavior. Keep dated prototype copy separate from current published project claims until this step is complete.
4. Build with Jekyll and run `scripts/validate_site.rb` and `scripts/check_images.rb`. Check the existing URLs, metadata and bilingual parity as well as the new homepage behavior.
5. Review desktop and narrow viewports, keyboard operation, reduced motion, JavaScript-disabled navigation and image loading. The old prototype browser notes are not substitutes for testing the integrated version.
6. Merge the reviewed integration through the usual production workflow. Keep the integration commits identifiable so they can be reverted and republished if needed.

Once the integrated version covers the prototype, remove the duplicate runtime files from `prototypes/adventure-home/`. Git history retains this snapshot; do not maintain two permanent sets of project content and scene logic.

## Scope of the initial import

Commit `580aaf8` added the original preview and the `prototypes/` exclusion. Commit `d63caca` introduced the production Jekyll integration on the same PR.
