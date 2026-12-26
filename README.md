# frankxue.dev

[English](https://www.frankxue.dev/) · [中文](https://www.frankxue.dev/zh/)

Frank Xue’s personal gallery brings together software, interactive experiments,
short films and working notes on cryptography, Rust and agent tooling.
Try [flipping one bit](https://www.frankxue.dev/projects/gm-crypto-rs/bit-flip/)
to see how an SM3 digest changes, explore the
[collection](https://www.frankxue.dev/projects/), or follow the
[bilingual notes feed](https://www.frankxue.dev/feed.xml).

## How the gallery works

- Both homepages read the same [gallery catalog](_data/gallery.yml). It sets the
  featured exhibit and the order of three companion exhibits.
- The [project records](_data/projects.yml) supply release and snapshot details
  to the site, the [task index](https://www.frankxue.dev/agents/) and
  [projects.json](https://www.frankxue.dev/projects.json).
- English pages live at the root and Chinese pages under `/zh/`. Paired pages
  link to each other and declare `hreflang`. Both languages share one 404 page.
- Jekyll generates the site. Handwritten CSS and vanilla JavaScript bring the
  Mountain Study, illustrated notebook and visitor replays to life. Pages remain
  readable and navigable with JavaScript disabled.
- The Mountain Atelier design supports light, dark and system themes. The site
  serves its own fonts, uses installed CJK fallbacks and sets a Content Security
  Policy in [the page head](_includes/head.html).

## Build and preview

Use Ruby 3.3 and Bundler 2.4.22 to match [CI](.github/workflows/site.yml).
Run these commands from the repository root.

```sh
bundle install
bundle exec jekyll doctor
bundle exec jekyll build
ruby scripts/validate_site.rb
ruby scripts/check_images.rb
```

To preview the generated `_site/` at [127.0.0.1:4000](http://127.0.0.1:4000/),
serve it with Python 3.

```sh
python3 -m http.server 4000 --bind 127.0.0.1 --directory _site
```

After editing a file, leave the server running and rerun
`bundle exec jekyll build` in another terminal. Refresh the page when the
build finishes. With the locked dependencies, `build --watch` can overwrite
`_site/assets/css/style.css` on rebuild. On Ruby 3.3, `bundle exec jekyll serve`
requires WEBrick, which the project lockfile omits.

## Browser and release checks

With the preview running, open another terminal in the repository root.
The browser tests cover the notebook, keyboard navigation and bilingual
experiments. Use Node.js 24 with npm and install the browser tools outside the
site tree, as CI does.

```sh
tools="$(mktemp -d)"
npm install --prefix "$tools" --no-save --ignore-scripts --no-audit --no-fund playwright@1.66.0
"$tools/node_modules/.bin/playwright" install --only-shell chromium
export PLAYWRIGHT="$tools/node_modules/playwright"
export BASE_URL=http://127.0.0.1:4000/
node scripts/check_study.cjs
node scripts/check_labs.cjs
```

On Linux, pass `--with-deps` to `playwright install` if Chromium system
libraries are not already installed.

To compare published versions and example pins with GitHub and crates.io,
run `DRIFT_STRICT=1 ruby scripts/check_release_drift.rb`. This check needs
network access. Review any unverified results even if the command succeeds.

## Where to make changes

| Task | Files |
| --- | --- |
| Rotate the homepage exhibits | [`pulse` in the gallery catalog](_data/gallery.yml) |
| Update a project | [Project data](_data/projects.yml), [English pages](projects/) and [Chinese pages](zh/projects/) |
| Publish a note | [Both language versions](_notes/) and `note_connections` in the gallery catalog |
| Change navigation or shared labels | [Bilingual strings](_data/i18n.yml) and [shared templates](_includes/) |
| Adjust layout or interactions | [Layouts](_layouts/), [stylesheet](assets/css/style.css) and [scripts](assets/js/) |

See [AGENTS.md](AGENTS.md) for bilingual conventions, gallery rules and validation
requirements. [CLAUDE.md](CLAUDE.md) imports those instructions.

## Deployment

Pull requests run the [site checks](.github/workflows/site.yml) and
[release comparison](.github/workflows/release-drift.yml). GitHub Pages
publishes from the root of `main` on push. [CNAME](CNAME) sets the custom
domain to `www.frankxue.dev`.

## License

Site code is released under the [Apache License 2.0](LICENSE). The bundled fonts
are licensed separately under the SIL Open Font License (see
`assets/fonts/OFL-EBGaramond.txt` and `assets/fonts/OFL-IBMPlexMono.txt`).

---

**Live site** [www.frankxue.dev](https://www.frankxue.dev) · **GitHub**
[@frankxue831](https://github.com/frankxue831)
