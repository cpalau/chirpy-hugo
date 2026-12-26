# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

Release notes for each version are published on the GitHub Releases page and
follow the template in [`docs/RELEASING.md`](docs/RELEASING.md) §4.2.

## [Unreleased]

### Added

### Changed

### Deprecated

### Removed

### Fixed

### Security

## [1.26.0] - 2026-12-26

### Added

- `params.layout.term_index_titles` (opt-in): a tag or category with its own `_index.md` is labelled with that file's `title` everywhere (H1, `<title>`, post chips, tag cloud), so `content/tags/ia/_index.md` with `title: "IA"` shows «IA» while front matter keeps `tags: ["ia"]` and the URL stays `/tags/ia/`. Before, the label always came from the posts' front matter and the `_index.md` title was ignored when it only changed the case.

### Changed

### Deprecated

### Removed

### Fixed

### Security

## [1.25.0] - 2026-12-26

### Added

- `params.seo.term_title` and `params.seo.term_description` also accept a map keyed by taxonomy (`categories`, `tags`, optional `default`), so a tag and a category with the same name ("docker") get different titles and descriptions instead of being reported as duplicates. The string form keeps working unchanged; the RSS feed of a term follows the same description.

### Changed

### Deprecated

### Removed

### Fixed

### Security

## [1.24.0] - 2026-12-19

### Added

- `params.seo.publisher_details` (opt-in): the JSON-LD `publisher` also carries the site's home URL and its social profiles (`sameAs`), so SEO auditors stop reporting an incomplete Organization. Off by default: the output stays identical to jekyll-seo-tag.

### Changed

### Deprecated

### Removed

### Fixed

### Security

## [1.23.2] - 2026-12-16

### Added

### Changed

### Deprecated

### Removed

### Fixed

- **Pages with `sitemap: {disable: true}` were listed in the sitemap.** The
  theme's `sitemap.xml` added every standalone page (and every post) without
  looking at `.Sitemap.Disable`, so a search page that `robots.txt` disallows
  still appeared there and Search Console reports it as a URL blocked by
  robots.txt. Both loops now skip those pages, as `sitemap: false` does in
  jekyll-sitemap. The `test:seo:ext` check that should have caught it read the
  root `sitemap.xml`, which in a multilingual build is only the index; it now
  reads the language sitemap.

### Security

## [1.23.1] - 2026-12-12

### Added

### Changed

### Deprecated

### Removed

### Fixed

- **`Unexpected token '<'` on the categories and tags indexes and the search
  page with the remote search backend.** Those pages loaded the home page as a
  script (`<script defer src="/">`). With `params.search.backend = "remote"`
  they have no vendor script to load, and Hugo's `split` turns the empty list
  into `[""]` where Liquid's returns `[]`; `jsdelivr-combine.html` now skips
  empty URLs. Covered by `test:seo:ext`.

### Security

## [1.23.0] - 2026-11-29

### Added

- **Desktop-only Black font preload** (`params.performance.title_font_preload = "desktop"`,
  opt-in): the Source Sans Pro Black weight only draws the sidebar site title,
  which is off-canvas below 850px; the preload gets a media query so phones do
  not fetch ~29 KB before first paint.
- **Lazy lightbox** (`params.performance.lazy_lightbox = true`, opt-in): GLightbox
  is loaded on the first click on an image instead of with every post. An inline
  stub before the page bundle keeps upstream's `GLightbox({ selector })` calls
  working, then creates the real instances and opens the clicked image; if the
  library cannot load, the link opens the image. The LCP gate asserts both.

### Changed

### Deprecated

### Removed

### Fixed

### Security

## [1.22.0] - 2026-11-29

### Added

- **search.json is optional with the remote search** (`params.search.backend =
  "remote"`): the configuration check no longer asks for the `search` home
  output, so a site can drop it and build faster.

- **`params.cache_panel` also caches the taxonomy labels**: the map of tag and
  category labels is built once per language and taxonomy instead of on every
  call. Same HTML; on a 200-post site the build takes ~17 % less.

### Changed

### Deprecated

### Removed

### Fixed

### Security

## [1.21.0] - 2026-11-29

### Added

- **Faster builds with a cached panel** (`params.cache_panel = true`, opt-in):
  Recently Updated, Trending Tags and the search hints render once per language
  instead of once per page. The HTML does not change.

### Changed

### Deprecated

### Removed

### Fixed

### Security

## [1.20.0] - 2026-11-29

### Added

- **Topbar search that opens the results page** (`params.search.remote.topbar =
  "page"`, opt-in): the magnifier on mobile and the topbar box go to the
  search page with its box focused, instead of showing the in-page instant
  results, so the topbar and the sidebar link lead to the same search.

### Changed

### Deprecated

### Removed

### Fixed

### Security

## [1.19.0] - 2026-11-29

### Added

- **Infinite scroll on the search page** (`params.search.remote.scroll =
  "infinite"`): results load ten at a time as the end of the list comes into
  view, with a "load more" button as the fallback; back from a result
  restores the loaded results and the scroll position (only on back/forward).
- **Search page head and index figures**: optional tagline and lede, and the
  size of the index (posts, words, code blocks, terminal recordings) before
  the first search.

### Changed

- **The search page has its own markup** (`search-hit`, `search-ledger`…)
  instead of the home list cards, with a neutral look: each result shows its
  address, title, meta, snippet, code or terminal excerpt and cover, and a
  site can restyle the whole page under `#search-page`.

### Deprecated

### Removed

### Fixed

### Security

## [1.18.0] - 2026-11-29

### Added

- **Search results page inside the site** (`layout: search`, B32). A page
  with this layout is the results page of the remote search backend: it keeps
  the sidebar, topbar and panel, and shows the results with the home list
  cards (cover, title, snippet, date, category), code and terminal excerpts,
  filters by type, category, year and tag, sort by date, spelling
  corrections and pagination. Everything is a plain link, so the back button
  and shared URLs work.

### Fixed

- The topbar title of a page with a custom layout showed the layout name
  ("Search") instead of the page title.

### Changed

### Deprecated

### Removed

### Security

## [1.17.0] - 2026-11-29

### Added

- **Remote search backend** (`params.search.backend = "remote"`, B30). The
  search box queries a search service (`params.search.remote.api`) instead of
  downloading `search.json`, shows instant results with the upstream markup
  and opens the service's results page on Enter. With
  `params.search.remote.panel = true` a search box also appears in the right
  panel, between Recently Updated and Trending Tags, as a plain GET form with
  instant results under it; on wide screens it replaces the topbar box. Off by
  default: the default output is unchanged.
- **Extra `robots.txt` rules** (`params.robots.disallow`, B31): a list of
  paths added as `Disallow:` lines after upstream's `/norobots/`.

### Changed

### Deprecated

### Removed

### Fixed

### Security

## [1.16.0] - 2026-11-26

### Added

- RSS 2.0 per term and for the home page (`term.rss.xml`, `home.rss.xml`), rendered
  only when the site lists `rss` in `outputs`. Items are posts only, so a landing
  page that shares a tag is never a feed entry; the home feed skips hidden posts.
  The title is `params.feeds.term_title` (default `{site}: {term}`) instead of
  Hugo's English "<term> on <site>" (B28).
- `params.feeds.discovery` (off by default): RSS autodiscovery links on term
  pages, on taxonomy pages (one per term up to `params.feeds.taxonomy_max`, else
  the home feed) and on pages that list `feeds` in front matter (B29).

### Changed

### Deprecated

### Removed

### Fixed

### Security

## [1.15.1] - 2026-11-24

### Added

### Changed

### Deprecated

### Removed

### Fixed

- The top post action row (D-30) no longer hides the share links on touch
  devices, where only print, copy link and the system share button were left.
  The system share button now follows the links instead of replacing them.

### Security

## [1.15.0] - 2026-11-24

### Added

- `params.post_actions.position` (default `"bottom"`): `"top"` or `"both"`
  add a compact action row on the line of the post dates, visible without
  scrolling: print, copy link and the share links. On touch devices the
  share links give way to one button that opens the system share sheet. The
  row is final at first paint, so it causes no layout shift (D-30).
- `params.print.enabled` (default `false`): print support for posts. A
  `media="print"` stylesheet prints only the article, always in the light
  palette and without relying on background graphics; a brand header carries
  the logo, site title, tagline, post URL, print date and a QR code generated
  at build time; page footers show the URL and the page number; the links of
  the article are numbered and listed at the end; code wraps instead of being
  cut; images, figures, table rows and short code blocks are not split across
  pages; embedded players are replaced by a note with their address. A print
  button joins every action row. Scripts can get ready before the button
  prints by listening to `chirpy:print` (D-31).

- `data/share` platforms may use a `mailto:` link: the title is fully encoded
  for the subject and the link opens the mail client instead of a blank tab.
  Web platforms keep the upstream URLs byte for byte.

Both switches default off, so the rendered HTML stays byte-identical to the
Jekyll original.

### Changed

### Deprecated

### Removed

### Fixed

### Security

## [1.14.0] - 2026-11-22

### Added

- `params.layout.anchor_no_wrap` (default `false`): on hover devices, take the
  hidden heading anchor out of the flow. Upstream hides it with
  `visibility:hidden`, which still takes up space, so a heading whose text
  fills its last line left an empty line under it, depending on the viewport
  width (D-29). The default keeps the rendered HTML byte-identical to the
  Jekyll original.

### Changed

### Deprecated

### Removed

### Fixed

### Security

## [1.13.0] - 2026-11-17

### Added

- `params.seo.title_suffix` (default `true`): turn off the `" | <site title>"`
  suffix that the gem appends to the `<title>` of every page but the home page.
  A descriptive post title can then use the whole 50-60 character budget. The
  default keeps the rendered HTML byte-identical to the Jekyll original.

### Changed

### Deprecated

### Removed

### Fixed

### Security

## [1.12.0] - 2026-11-12

### Added

- `params.a11y.control_names` (B25, off by default): accessible names for the
  icon-only table-of-contents button (the `panel.toc` label) and the heading
  anchors (the heading text, so no new translation string). Upstream leaves
  both nameless, which fails axe `button-name` and `link-name` (Lighthouse
  accessibility 92 on a post).

### Changed

### Deprecated

### Removed

### Fixed

### Security

## [1.11.1] - 2026-11-11

### Added

### Changed

### Deprecated

### Removed

### Fixed

- A tag and a category with the same name (`seo` and `SEO`) shared one label
  map, so the category page showed the tag's lowercase spelling. Jekyll keeps
  `site.tags` and `site.categories` apart; `taxonomy-labels.html` now builds
  one map per taxonomy (`dict "page" . "taxonomy" "tags|categories"`).

### Security

## [1.11.0] - 2026-11-11

### Added

- `params.performance.content_visibility`: the below-the-fold
  `content-visibility:auto` rule, now opt-in (see Changed).

### Changed

- `content-visibility:auto` on article blocks is now opt-in
  (`params.performance.content_visibility`). It made every post differ from
  upstream pixel by pixel (text antialiasing, image heights), so the visual
  gate failed. Sites that want the faster first paint on long posts set the
  parameter.
- `npm run test:all` now runs the visual gate (G5). It was outside the list,
  which is how the visible listing h1 and the content-visibility drift went
  unnoticed since v1.6.x.

### Deprecated

### Removed

### Fixed

- The listing `h1` added in v1.6.x (`h1.visually-hidden`) rendered as a large
  visible title above the cards: the purged Bootstrap shipped with the theme
  has no `.visually-hidden` rule. The theme now inlines it.

### Security

## [1.10.0] - 2026-11-11

### Added

- `params.a11y.post_nav_titles`: name the previous/next post links
  "Previous: <title>" so their accessible name contains the visible title
  (WCAG 2.5.3, axe `label-content-name-mismatch`). Off by default.

### Changed

- The hidden home `h1` on page 2 and later reads "<site> — N/total" instead of
  the hard-coded Spanish "— página N", so it works in any language.

### Deprecated

### Removed

### Fixed

- Goldmark task lists now render like upstream. The checkbox replacement only
  matched kramdown's markup, so Hugo sites kept bullets and bare
  `<input type="checkbox">` controls, each one an unlabelled form field (axe
  `label`, critical). Items now get `task-list-item`, the list `task-list`,
  and the check/circle icons.

### Security

## [1.9.0] - 2026-11-11

### Added

- `params.assets.dayjs_locale`: load a Day.js locale file served by the site
  (`:LOCALE` is the language code). In self-host mode upstream only ships
  `en.js`, so `dayjs.locale("es")` silently fell back to English and every
  date was rewritten as "Nov 1, 2026". Off by default.

### Changed

### Deprecated

### Removed

### Fixed

### Security

## [1.8.0] - 2026-11-11

### Added

- `params.seo.term_description`: a template for the meta description of tag
  and category pages without their own `description`. `{term}` is the term.
- `params.seo.term_title`: a template for the `<title>`, `og:title` and
  JSON-LD headline of term pages, e.g. `"Posts about {term}"`. The H1 keeps
  the bare term.

Both are off by default; a site that does not set them renders the same HTML
as before.

### Changed

### Deprecated

### Removed

### Fixed

### Security

## [1.7.0] - 2026-11-11

### Added

- `params.seo.image_object`: emit the JSON-LD image as a valid schema.org
  `ImageObject` (capitalised type, `alt` as `caption`, no `lqip`).
- `params.seo.noindex_404`: `noindex` on the 404 page.
- `params.a11y.allow_zoom`: drop `user-scalable=no` from the viewport so
  pinch-zoom works (WCAG 1.4.4).
- `params.search.content_chars`: cap each `search.json` entry at a number of
  characters, cut at a word boundary, so the index stays small on large
  archives.

All four are off by default; a site that does not enable them renders the
same HTML as before.

### Changed

### Deprecated

### Removed

### Fixed

### Security

## [1.6.3] - 2026-11-07

### Added

### Changed

- CI, Pages and Visual now pin Hugo 0.169.0, the version used in production.
  The build job also renders the theme root, so a deprecation in the defaults
  inherited by a consumer fails before a deployment does.

### Deprecated

### Removed

### Fixed

- The default `languages.toml` uses `label`, `locale` and `direction` instead of
  the `languageName`, `languageCode` and `languageDirection` keys Hugo
  deprecated in 0.158. The theme builds again with Hugo 0.169 and
  `--panicOnWarning`.

### Security

## [1.6.2] - 2026-11-07

### Added

- `filtered-list` now also works on a regular page: it renders every matching
  post without pagination. Sections keep the paginated branch.

### Changed

### Deprecated

### Removed

### Fixed

### Security

## [1.6.1] - 2026-11-07

### Added

### Changed

### Deprecated

### Removed

### Fixed

- `filtered-list` now resolves for section pages: the layout lives in
  `layouts/_default/filtered-list.html`, so a section `_index.md` with
  `layout: filtered-list` uses it instead of the generic section listing.

### Security

## [1.6.0] - 2026-11-07

### Added

- `filtered-list.html`: generic page layout that lists posts by `filter_tag` or
  `filter_category` with the same card as the home page, plus pagination and an
  empty state.
- `post-card.html`: extracted from `home.html` so the home feed and filtered
  lists share one card markup.

### Changed

### Deprecated

### Removed

### Fixed

### Security

## [1.5.5] - 2026-10-31

### Added

- `params.home_title`: optional longer title for the home page, used by
  `<title>` and `og:title` without changing the sidebar brand.

### Changed

### Deprecated

### Removed

### Fixed

### Security

## [1.5.4] - 2026-10-31

### Added

### Changed

- **The theme is ready for the themes.gohugo.io gallery.** `theme.toml` now records the
  upstream repository in `[original]`, the README mockup uses an absolute URL
  (the gallery renders it from its own directory), and `AGENTS.md` documents
  the current submission flow. No template, style or configuration change: the
  rendered site is identical.

### Deprecated

### Removed

### Fixed

### Security

## [1.5.3] - 2026-10-30

### Added

- **The starter ships a social preview image** (`static/img/social-preview.png`,
  wired as `social_preview_image`), so a brand-new site has an `og:image` from
  the first build instead of failing the Open Graph requirement.

### Changed

### Deprecated

### Removed

### Fixed

- **No empty avatar link.** A site without `avatar` rendered an `<a id="avatar">`
  with no content and no accessible name, which is an empty link. The anchor is
  now rendered only when there is an avatar.

### Security

## [1.5.2] - 2026-10-30

### Added

### Changed

- **Mobile post LCP: 6.4 s → 3.3–3.6 s (performance 68 → 90).** The four font
  faces painted above the fold are preloaded (Source Sans Pro 400, 600 and 900,
  plus Lato 400). Only the body face was preloaded, so the other three were
  discovered after the stylesheet and swapped in late, moving the largest
  paint. `test:build` now asserts the preloads, which Gate 4 cannot see (D-22).

### Deprecated

### Removed

### Fixed

### Security

## [1.5.1] - 2026-10-30

### Added

- **`params.footer.copyright`**: a site-owned footer line. `:author` becomes
  `params.social.name` (linked to the first social link) and `:year` the current
  year; empty keeps upstream's "© year author. Some rights reserved." The demo
  uses "Made with ❤️ by :author".

### Changed

### Deprecated

### Removed

### Fixed

### Security

## [1.5.0] - 2026-10-30

### Added

- **Gate 10 (`npm run test:plugins`)**: the six Jekyll plugins and the local
  lastmod plugin validated module by module, with explicit exclusions. See
  [`docs/PLUGINS.md`](docs/PLUGINS.md).
- **The footer shows this theme's release version**, read from
  `data/theme.yaml` and linked to the matching GitHub release. It used to show
  `params.theme_version`, which is the upstream Chirpy version this port
  reproduces. `scripts/release.mjs --prepare` now bumps `package.json` and
  `data/theme.yaml` together, and `--check` enforces it.

### Changed

- Last modified is read from `.Lastmod` (front matter or `enableGitInfo`) in the
  SEO dates and in the page label, the same source the sitemap, the feed and the
  sidebar already used. The Jekyll plugin's git dates now reach every consumer.

### Deprecated

### Removed

### Fixed

- **`uri_escape` was too aggressive**: `urlquery` encodes the reserved set
  (`:/?=&+#@,;`, sub-delimiters and `%`) that Addressable leaves alone, so share
  links for titles containing `&`, `+` or `%` differed from Jekyll.
- **`xml_escape`**: added a partial that matches Ruby's entity names
  (`&quot;`, `&apos;`, not `&#34;`/`&#39;`) and used it where upstream does, the
  feed link title attribute.

### Security

## [1.4.0] - 2026-10-30

### Added

- **`max-image-preview:large`** (`params.seo.max_image_preview`). Google
  Discover lists it as the requirement for large thumbnails; it is merged with
  `noindex` into a single `robots` meta.
- **Image sitemap** (`params.seo.image_sitemap`): each post cover is listed with
  the Google image extension, which Google still recommends for discovery.
- **`llms.txt`**: an opt-in home output format with the site title, description
  and a link list of posts and pages, excluding hidden and `noindex` content.
  Lighthouse 12 audits for it.
- **`og:locale:alternate`** on translated pages, so each translation advertises
  the others.
- Gate 4c now covers the four additions: locale alternates, the combined
  `robots` meta, the image sitemap namespace and entries, and the content of
  `llms.txt`.

### Changed

### Deprecated

### Removed

### Fixed

### Security

## [1.3.0] - 2026-10-30

### Added

- **SEO additions that upstream does not have**, all off by default so the
  rendered HTML stays byte-identical until a site opts in:
  - `hreflang` alternates and `x-default` for translated pages, and `dir="rtl"`
    from the language direction — silent on monolingual LTR sites;
  - `noindex` for posts marked `hidden: true` (`params.seo.noindex_hidden`) and
    per-page `noindex: true`;
  - feed autodiscovery (`params.seo.feed_discovery`);
  - `BreadcrumbList` structured data (`params.seo.breadcrumbs`);
  - a character cap for the meta description
    (`params.seo.description_max_chars`);
  - a JSON-LD image fallback to the social preview
    (`params.seo.image_fallback`);
  - `article:section`, `article:tag` and `article:author`
    (`params.seo.article_meta`);
  - `og:image:type` and width/height from the image asset
    (`params.seo.image_metadata`);
  - a warning when the sitemap passes the 50,000-URL protocol limit
    (`params.seo.sitemap_limit`).
- **Gate 4c (`npm run test:seo:ext`)**: a multilingual fixture (English,
  Spanish, Arabic RTL) with every switch on, asserting each feature and running
  the standards gate over the build.

### Changed

- `docs/SEO.md` documents the additions as "Beyond upstream", `CONFIG.md` lists
  the switches, `FEATURES.md` has a new section for them, and the README
  summarises them.

### Deprecated

### Removed

### Fixed

### Security

## [1.2.2] - 2026-10-30

### Added

- **SEO standards validation.** Gate 4b now checks the output against the
  specifications, not only against Jekyll: Open Graph required properties and
  `article:*` dates, Twitter card types, images and `@handle` format, and the
  JSON-LD type, required properties, property allowlist, dates, author,
  publisher logo, absolute URLs and headline length. It also runs on the
  deployed demo (`npm run test:seo:demo`), where the fixtures do not reach.

### Changed

- **D-24 is closed: the viewport meta is byte-identical to Jekyll.** The
  upstream value is emitted with `&#32;` for the spaces, which survives the HTML
  minifier that used to merge `user-scalable=no initial-scale=1` into an invalid
  value. Gate 4 now compares the attribute with no exemption. Blocking
  pinch-zoom is upstream's behaviour and is covered by the inherited
  accessibility debt in D-20.

### Deprecated

### Removed

### Fixed

### Security

## [1.2.1] - 2026-10-30

### Added

- The deployment gate rejects whitespace before punctuation after an inline
  `<code>` element, the signature of a shortcode template that ends with a
  newline.

### Changed

### Deprecated

### Removed

### Fixed

- **The `filepath` shortcode emitted a trailing newline**, which the browser
  renders as a space: `` `assets/img/favicons/` `` followed by a period became
  `assets/img/favicons/ .` in the body and in the meta description. Inline
  shortcodes must not end with a newline.
- The description of a post without `description` used `plainify`, which
  inserts a space where an inline tag was. It now strips tags like Jekyll's
  `strip_html` and unescapes the entities, so the text is byte-identical.

### Security

## [1.2.0] - 2026-10-30

### Added

- **The complete `jekyll-seo-tag` 2.9.1 surface.** Chirpy does not render SEO
  itself: it delegates to the gem. The port now covers every branch of it:
  - description from the excerpt (first block, rendered, stripped, 100 words
    with an ellipsis, `seo_description_max_words`);
  - `canonical_url`, `title_category`, `locale` (with `-` → `_`),
    `twitter.card`, `twitter:site`/`creator` with `@` normalisation and the
    author-name fallback;
  - image `path`/`facebook`/`twitter` fallbacks, `width`, `height`, `alt`,
    `lqip`;
  - author maps, `authors[0]`, the site-wide `author` fallback, `type` and
    `url`;
  - `seo.type/name/links/date_modified`, `sameAs`, `mainEntityOfPage`;
  - `logo` → JSON-LD `publisher`, `facebook.admins/publisher/app_id`, the
    legacy `google_site_verification`;
  - `last_modified_at` accepted alongside `lastmod`.
- **Gate 4b (`npm run test:seo`)**: compares every meta/link/JSON-LD field to
  the oracle with field-level messages, checks SEO invariants that equality
  cannot catch, and asserts the fixture knobs explicitly. 51 pages, ~2.4 k
  assertions.
- **Fixture 13 (`seo`)**: `seo-knobs`, `seo-excerpt` and `seo-images`, mirrored
  in Jekyll and Hugo, plus site-level SEO settings in the adoption matrix.
- `docs/SEO.md`: every field, its rule, the configuration map and the declared
  divergences.

### Changed

- The meta description is no longer Hugo's `.Summary`. Posts without a
  `description` now publish the same text as Jekyll: the first paragraph,
  rendered, stripped, cut to 100 words with `…`.
- Home pagination excludes `hidden` posts, as `jekyll-paginate` does. The page
  count used to be right only while the counts happened to round the same way.
- The demo ships `social_preview_image` and the author identities of the
  upstream demo, so its Open Graph and JSON-LD match.

### Fixed

- `og:locale` used the Hugo language key verbatim (`es-ES`); it now normalises
  to `es_ES` like the gem.
- `twitter:site`/`twitter:creator` produced `@@handle` for values that already
  started with `@`.
- A paginated home page was typed `WebSite` in JSON-LD; it is `WebPage`.
- `params.cdn` is honoured in `og:image`, `twitter:image` and JSON-LD.
- JSON-LD used an escaped string instead of an object when the page had an
  image with dimensions.

### Security


## [1.1.1] - 2026-10-30

### Added

- **`image` front matter accepts a string and a map.** Upstream allows both
  (`image: /path.png` and `image: { path, alt, lqip, no_bg }`); the port
  dereferenced `.path` unconditionally, so a string image failed the whole
  build. A new `_partials/image-data.html` normalises the value, and the JSON-LD
  now emits a URL for the string form exactly as `jekyll-seo-tag` does.
- **Provider and front-matter matrix in PR CI** (`--features-only`): six
  analytics providers, three comment providers, both image shapes and media on
  a CDN.

### Changed

- The visual capture waits for tocbot's scrollspy to settle after resizing the
  viewport; the active TOC entry used to change for a few frames and produced
  a one-off pixel diff in the right column.

### Fixed

- `params.cdn` was ignored: `media-url.html` read `$.Site` inside a partial
  called with a `dict`, where `$` is the dict, so the CDN branch never ran.
- A post or page with `image:` as a string crashed the build
  (`can't evaluate field path in type string`).
- JSON-LD omitted the image for the string form.

### Security


## [1.1.0] - 2026-10-30

### Added

- **A build warning for the settings Hugo does not inherit from a theme.**
  `_partials/check-config.html` probes block attributes, highlighting classes
  and the four home output formats, then prints the exact TOML block to add.
  Adoption now asserts the warning against an under-configured site (F1, D-07).
- **Umami, Matomo, Cloudflare and Fathom analytics providers.** `head.html`
  dispatched to `analytics/<provider>.html`; four of the six partials did not
  exist, so enabling any of them failed the build. All six are ported from
  upstream and covered by the adoption gate.
- **UI matrix (Gate 5b).** Four viewports (1280, 768, 390, 320) over the pages
  that carry every component: overflow, viewport parsing, script and network
  errors, sidebar, search, TOC popup, theme toggle and persistence, copy,
  back-to-top. 63 checks in ~16 s, and the same matrix on the deployment shape.
- **Provider matrix in the adoption gate.** Six analytics providers and the
  three comment providers are built and asserted, because both are dispatched
  from configuration.
- **Manifest invariants.** Every `manual` port must have an existing target;
  every partial a template names must exist, including the two configuration
  dispatched ones; every shipped configuration must declare the mandatory
  settings.

### Changed

- **Self-hosted vendor assets by default.** Fonts, icons, tocbot, search,
  dayjs, glightbox, clipboard and the polyfill are served from
  `static/assets/lib` (pinned and hash-verified); non-critical CSS loads
  asynchronously and the LCP image and body font are preloaded (D-22). Mobile
  home: 66 → 92–97 performance, LCP 6.3 s → 2.1–3.0 s.
- **Service worker update policy (D-23).** New workers skip waiting and claim
  the page; navigation is network-first; a visitor is reloaded only when a cache
  from an older build existed.
- **Viewport meta uses commas between directives (D-24)** and no longer blocks
  pinch-zoom: `user-scalable=no` is an accessibility violation and costs nothing
  visually.
- **Faster suites.** Visual capture runs its viewports concurrently (6 workers,
  84 pairs in ~33 s); `npm run test:fast` chains the everyday checks in ~19 s.
- Documentation pass: `COMPATIBILITY.md` statuses now use one vocabulary,
  `PLAN.md` is complete, `FEATURES.md` counts and C18/C31 match the shipped
  vendor bundle, and `TESTING.md` describes Gates 8 and 9 as implemented.

### Fixed

- Enabling Umami, Matomo, Cloudflare or Fathom analytics crashed the build
  (`partial "analytics/…" not found`).
- A minified `user-scalable=no initial-scale=1` viewport made phones rescale the
  page when the off-canvas sidebar opened.
- `app.min.js` registered a service worker with `register=false` (any non-empty
  value is true), which could reload a cached page in a loop.
- Subdirectory deployments, empty taxonomies, doubled base paths and the
  breadcrumb base segment (found by the deployment gate).
- `ports.yml` pointed eight hand-written ports at files that never existed,
  including `layouts/index.json`, `layouts/swconf.js` and `layouts/rss.xml`.

### Security

- No known vulnerabilities. The PWA no longer registers a worker when the cache
  is disabled.

## [1.0.0] - 2026-10-30

### Added

- The Hugo template layer, ported from `jekyll-theme-chirpy` v7.6.0: base
  chrome, home and listings, post and page, render hooks, shortcodes, comments,
  analytics, pageviews, PWA and search.
- A verification harness with a real Jekyll build as the reference: twelve
  fixtures, Gate 4 (DOM) and Gate 5 (pixels), plus build integrity, HTML
  validity, DOM contract, interaction, accessibility, i18n, upstream drift and
  adoption gates.
- All 33 upstream locales, normalised against English so every locale has the
  same key tree.
- `exampleSite/`, a working `starter/`, gallery images captured from the demo,
  and GitHub Actions for PRs, a nightly full matrix and a weekly upstream watch.
- Atom feed, sitemap, search index, service-worker configuration and PWA
  manifest as Hugo output formats.
- Migration and maintenance tooling: `i18n.mjs`, `check-config.mjs`,
  `convert-content.mjs`, `sync-upstream.mjs --apply/--check`, `release.mjs`.

### Changed

- The theme is installable as a Hugo Module (`go.mod`) with an explicit minimum
  version, and every parameter has a default.
- `assets/img/favicons/` moved to `static/`, because Hugo never publishes
  `assets/` and the icons were 404s on a real site.

### Deprecated

### Removed

### Fixed

- Theme defaults were nested under `params.params.*`, so no default applied to
  a site that did not declare the key itself.
- Client-side search fetched `/assets/js/data/search.json` while the theme
  published `/search.json`.
- The service worker imported a `swconf.js` that did not exist, and the PWA
  manifest was served as raw Liquid instead of JSON.
- A subdirectory `baseURL` lost the base path on the stylesheet, the icons and
  every taxonomy link: Hugo's `relURL`/`absURL` ignore the base path when the
  input starts with a slash.
- Read-time counts included the `$$` delimiters of display math, footnote ids
  did not use the author's labels, and the mermaid fallback missed its trailing
  newline.
- Taxonomy index metadata and JSON-LD types now follow `page.date`, as
  `jekyll-seo-tag` does.

### Security

<!--
  Keep this section complete. Rules:
  - One entry per user-visible change, written for a user.
  - Reference the issue or PR.
  - No "various fixes" or "improvements".
  - docs/ci/test-only changes may omit the entry.
-->
