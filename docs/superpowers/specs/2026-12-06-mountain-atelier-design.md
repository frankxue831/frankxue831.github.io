# Mountain Atelier — Full-Site Redesign Specification

Date: 2026-12-06  
Status: Approved (Option 1 — Mountain Atelier)  
Supersedes: Codex "paper & ink" cobalt-accent aesthetic (`2026-06-11-visual-evolution-design.md` color palette and chrome treatment)

## 1. Visual direction

The entire personal site at `frankxue.dev` (EN and ZH) shares the **Mountain Atelier** aesthetic derived from the existing Mountain Study homepage (`study-day.webp` / `study-night.webp`) and the approved atelier studio wall (`atelier-room.webp`):

- **Architecture:** Dark warm-stone lintel header (`#2a241b` light / `#12151b` dark) with brushed gold italic `f` mark (`#d0b775`), ivory serif wordmark and navigation (`#f2e9d8`), and warm aged-brass active underline (`#c2a565`), bookended by a matching warm dark-stone plinth footer (`#272219` light / `#111317` dark).
- **Light theme ("Sunlit Plaster & Olive"):**
  - Ground `--bg: #ece3d2`, elevated hover tint `--bg-elevated: #e2d6c0`, inset sheet `--bg-sunk: #f4ede0`
  - Ink `--fg: #302917`, muted `--fg-muted: #585038`, subtle metadata `--fg-subtle: #60573d` (5.63:1 on `--bg`, 4.99:1 on `--bg-elevated`)
  - Rules `--rule: #b6a688`, strong rule `--rule-strong: #8c7c5d`
  - Primary olive accent `--accent: #484625` (hover `#383a1c`, warm brass hover `#735421`, olive-bronze italic emphasis `#564d27`), signature olive action buttons with `#f4efdf` text
  - Status hues: released `#416324` (5.43:1 on `--bg`), pre-release `#8c471c`, private `#766c56`, danger `#8e3b24`
- **Dark theme ("Moonlit Atelier"):**
  - Ground `--bg: #18191b`, elevated `--bg-elevated: #222428`, recessed `--bg-sunk: #121315`
  - Lamp-lit parchment ink `--fg: #eee4d0`, muted `--fg-muted: #b7ac96`, subtle `--fg-subtle: #9a907b` (5.57:1 on `--bg`, 4.92:1 on `--bg-elevated`)
  - Warm lamp-lit brass accent `--accent: #d4b878` (hover `#ebd399`, copper `#e3ae72`, muted brass italic `#c6b587`), moonlit olive buttons `#4f502a`
  - Status hues: released `#84c56a`, pre-release `#e8a55a`, private `#9a907b`, danger `#e58468`
- **Typography:** Uses the existing self-hosted `EB Garamond` and `IBM Plex Mono` assets plus system CJK serif fallback (`Noto Serif SC` → `Songti SC` / `STSong` → `SimSun`) and system sans for UI controls/tags/status. Site mark and header nav share `EB Garamond` serif; EN and ZH keep unified serif identity across headings and reading text.

## 2. Three-family page architecture

All 41 public routes (20 EN, 20 ZH, shared `/404.html`) share one design system across three layout families:

1. **Scenic entrance (`/` and `/zh/`):** Retains the full-bleed Mountain Study stage (`study-day.webp` / `study-night.webp` + walnut archive cabinet + preserved local cabinet hook) seamlessly transitioning into the sunlit plaster overview, status ledger, and sections `(02)`–`(05)` below.
2. **Atelier project surface (4 case studies × EN/ZH):** Opens with `.atelier-stage` framing `atelier-room.webp` on the left (stone arch, mountains, timber desk) and the sunlit plaster workspace on the right (`← All work`, project eyebrow, 2-line serif heading, lede answering any homepage hook, hairline rule, project-authentic action bench, status line, primary olive CTA, resource links, and disclosure). Below the stage sits the calm plaster reading surface for the six-section case study and sticky contents rail.
3. **Quiet reading & studio index surfaces:**
   - Section indexes & personal pages (`projects`, `notes`, `about`, `contact`, EN/ZH): `.page-header--plate` carries a restrained architectural vignette strip derived via CSS crop/mask from the cached `atelier-room.webp` (mountains, timber sketchbook desk, sunlit plaster light, or valley horizon) over warm plaster, followed by calm content lists/prose.
   - Long-form reading (`_notes/*.md`, `gm-crypto-rs/releases`, `colophon`, EN/ZH): calm plaster ground with crisp stone-and-brass header framing, zero background artwork behind body text.
   - Shared `404.html`: framed Mountain Atelier recovery surface preserving bilingual no-JS fallback and `locale-404.js`.

## 3. Preserved architecture & invariants

- Jekyll static build on GitHub Pages, handwritten CSS (`assets/css/style.css`), 8 focused vanilla-JS progressive-enhancement files (`assets/js/*.js`), strict meta CSP with pinned inline script hashes, self-hosted fonts only, no external CDNs, no public email / `mailto:`, accurate `_data/projects.yml` status and disclosures, and full EN/ZH parity.
- No fake cryptography: `gm-crypto-rs` uses its real copyable `cargo add gmcrypto-core` command and links to the real WebAssembly `/gm-crypto-web/` tool with explicit unaudited disclosure rather than shipping string-equality simulation as signing proof.
