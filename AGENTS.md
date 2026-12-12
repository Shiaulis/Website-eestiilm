# AGENTS.md

## Overview

Shared rules for all telbin.dev repos (git, web stack, Eesti Ilm product docs) live in [telbin-home](https://github.com/Shiaulis/telbin-home) (`AGENTS.md`, `docs/`). This file holds only what is specific to this repo and wins for work inside it.

The website for Eesti Ilm, an iOS weather app for Estonia, at [eestiilm.app](https://eestiilm.app). It introduces the app and hosts the pages App Store Connect requires: a privacy policy and a support page. The app itself lives in a separate repo, [Shiaulis/Eesti-Ilm](https://github.com/Shiaulis/Eesti-Ilm).

This file describes the setup; update it in the same commit that changes the setup.

## Stack

- [Astro](https://astro.build), static output only (no server rendering). No client-side JavaScript unless a feature needs it.
- Node.js 24 (`.node-version`, which CI and deploy read).
- Commands: `npm run dev` (local server), `npm run check` (type check), `npm test` (unit tests with Node's built-in test runner), `npm run build` (writes `dist/`), `npm run verify` (check, test and build in one). CI runs `npm run verify` on every push to `master` and on every PR. A push does not deploy.
- CI and deploy workflows follow the shared pattern in telbin-home `docs/web-stack.md`, the same in both websites; the design book step is this site's only addition. Reuse it instead of inventing new ones.

## Layout

- `src/pages/`: one file per URL. English pages sit at the root, Estonian pages under `src/pages/et/`.
- `src/views/`: page bodies shared by the English and Estonian route files.
- `src/layouts/BaseLayout.astro`: `<head>` (title, description, canonical, `hreflang`, `color-scheme`, icons, Open Graph and Twitter card tags), header, horizon line and footer.
- `src/components/`: the header (icon, wordmark, page links, EN / ET switch) and the footer (links, data credit, copyright).
- `src/i18n/`: UI strings (`en.json`, `et.json`), the `useTranslations(locale)` helper, and `getPage(name, locale)` in `pages.ts`, which reads a page's Markdown text.
- `src/content/pages/<locale>/<page>.md`: page text (privacy policy, support, landing). `src/content.config.ts` defines the `pages` collection and its front matter.
- `src/site.ts`: untranslated constants (app name, site URL, GitHub link, data source link).
- `src/styles/global.css`: palette, font and base styles shared by every page.
- `src/components/StructuredData.astro`: the JSON-LD (WebSite, Organization, MobileApplication) that `BaseLayout` puts in every page's `<head>` except the 404.
- `public/`: static files served as they are: icons, share image, `fonts/`, `robots.txt`, `llms.txt` and `.htaccess`. The sitemap (`sitemap-index.xml`) is generated at build by `@astrojs/sitemap` (see `astro.config.mjs`), with a Git-based `<lastmod>` per URL from `sitemap-lastmod.mjs`.
- `public/.htaccess`: Apache settings on Hostinger (www redirect, security headers, caching, the English 404 page).
- `public/et/.htaccess`: only the Estonian 404 page for missing URLs under `/et/`; every other setting comes from the root file.

## Pages

Planned for the first version:

- Landing page: what the app does, official App Store badge (the app is released), TestFlight beta link, and screenshots (planned).
- Privacy policy: the App Store Connect Privacy Policy URL.
- Support: contact and FAQ, the App Store Connect Support URL.
- 404 page, served by Apache for missing URLs: `/404.html` in English, `/et/404/index.html` for misses under `/et/`. It has `noindex` and no canonical or `hreflang` links, because it has no address of its own.

Do not rename or move these URLs: they are stored in App Store Connect and in the app repo's `fastlane/metadata/`.

- `/privacy/` and `/et/privacy/`
- `/support/` and `/et/support/`

`FIXED_URLS` in `astro.config.mjs` lists them with `/` and `/et/`, and the build fails if any of them is missing.

## Requirements

- New or changed pages must follow the AI visibility checklist in telbin-home docs/web-stack.md.
- Light and dark mode follow the system setting.
- Every page has a `lang` attribute and `hreflang` links to its English and Estonian versions.
- Smart App Banner: the `apple-itunes-app` meta tag (app id 1534551991).
- Open Graph and Twitter card tags with a share image.
- Accessible: real headings, alt text, good contrast, keyboard friendly.
- No cookies, tracking or third-party requests, so no cookie banner.

## Design

Follow the foundations in [Shiaulis/DesignBook-eestiilm](https://github.com/Shiaulis/DesignBook-eestiilm) (`index.html`, on `master`: `#palette`, `#type`, `#icon`, `#primitives`). It is the source of truth for brand colours, typography, icon/marks, spacing, and UI primitives; page layouts and copy live in this repo and compose freely using those foundations.

- Colours are the Loojang palette, as CSS variables in `src/styles/global.css`, with light and dark values that follow the system setting. Text pairs must pass WCAG AA (4.5 : 1) and interactive control borders/icons must pass 3 : 1 in both modes.
- Headings and the "Eesti Ilm" wordmark use Nunito ExtraBold (800), self-hosted from `public/fonts/` with its OFL licence next to it. It is the only web font; body text uses the system font. Never load fonts or other files from a third party.
- Surfaces follow "Quiet paper": warm `Background`, flat `Card` containers with a 1 px `Separator` border and no drop shadow, and an 8 px spacing rhythm (with a 4 px micro step). Interactive controls cover default, hover, focus, and active states, with ≥ 44 × 44 px touch targets and support for `prefers-reduced-motion` and `forced-colors`.
- Shared base styles (headings, text, links, lists, the `.container` width and the `.prose` column for long text) are in `src/styles/global.css`; page-specific layouts live with their pages.
- Icons, App Store badges and the share image are static files in `public/`, generated or copied from the design book's assets: `favicon.svg`, `favicon.ico`, `apple-touch-icon.png`, `og-image.png` and the icons and badges in `public/images/`.

## Localization

- English (`en`, default) and Estonian (`et`) only, matching the app. Do not add other languages.
- Estonian is translated in Crowdin, like the app. Crowdin syncs `master` through its GitHub integration, using `crowdin.yml`, and opens PRs titled "Update translations from Crowdin" from its service branch. English source text lives in files listed in `crowdin.yml` (today `src/i18n/en.json` and `src/content/pages/en/*.md`), never hard-coded in templates.
- Add new English text to a source file in `crowdin.yml`, and add new source files to `crowdin.yml` in the same commit.
- Crowdin-first workflow (owner decision, 27 November 2026): a change touches English only, and the Estonian is translated in Crowdin.
  1. A commit adds or changes English only (`src/i18n/en.json`, `src/content/pages/en/*.md`). It doesn't touch `src/i18n/et.json` or `src/content/pages/et/`.
  2. After the push to `master`, Crowdin syncs the new strings.
  3. Translating is Claude's responsibility (owner decision, 3 December 2026): Claude has Crowdin access through the connector as telbin-bot (Translator role). After the push, wait until the new or changed source strings appear in Crowdin, then translate each one into Estonian string by string, using its description as context. Don't leave it for the owner. Never approve: Elisa reviews.
  4. Crowdin exports unapproved translations too, so its "Update translations from Crowdin" PR brings the AI Estonian in right away. Merge it once no source string is left untranslated in the Estonian files (English kept on purpose, such as iOS setting names, is fine); approval is not required. The AI Estonian is live before review.
  5. Elisa (or the owner) approves or corrects the Estonian in Crowdin whenever they can. Corrections come back in Crowdin's next PR.
  6. Until Crowdin's PR is merged, Estonian pages show English for new text (the existing fallback). Text that changed keeps its old Estonian until then: the site doesn't track translation freshness, and this gap is accepted. For a legally relevant change (the privacy policy), merge Crowdin's PR promptly.
- Crowdin owns `src/i18n/et.json` and `src/content/pages/et/`. Don't create empty Estonian placeholders: a missing key or page already falls back to English, and an empty Markdown file would render a blank page.
- Each entry in `et.json` has a `message` (the Estonian) and a `description`, which is the English one from `en.json`, copied by Crowdin's export. The site reads only `message`. Don't edit or strip the descriptions in `et.json`: Crowdin owns the file, and its next PR would put them back.
- "Export only approved" is off in the Crowdin project on purpose, so unreviewed AI Estonian can go live. Turning it on later, once everything is approved, would make only approved text live.
- A Crowdin PR conflicts with `master` when its `l10n_master` branch was built from an older `master` that has since changed the same file: Crowdin only adds commits on top, so the conflict doesn't clear. Close the PR, delete `l10n_master`, then click **Sync Now** in the Crowdin project's GitHub integration to get a fresh PR from the current `master`; translations live in Crowdin, so nothing is lost. Never use **Sync Translations to Crowdin** in its menu: it uploads the repo's Estonian into Crowdin, the repository import that is off on purpose.
- UI strings: `src/i18n/en.json` is in Crowdin's Chrome JSON format (`type: chrome` in `crowdin.yml`). Keys are flat, lowercase `snake_case` (`a-z`, `0-9`, `_`), grouped by a prefix such as `nav_` or `footer_`; no nesting and no dots. Each key holds `{ "message": "...", "description": "..." }`. Read them with `t('nav_privacy')` from `useTranslations(locale)` in `src/i18n`. `skip_untranslated_strings: true` makes Crowdin leave untranslated strings out of `et.json` (or export them empty); the helper treats empty and missing Estonian strings as untranslated and shows English instead. `npm test` covers this. It also checks the shape of `et.json` (the same key rules as `en.json`, and exactly `message` and `description` in each entry, both strings), without comparing the two files.
- Every new UI string needs a `description`, like the app's translator comments: where it appears on the site, what it is (link, heading, button, alt text, screen reader label), any length limit, what each placeholder (`{link}`, `{date}`) becomes, and any related string that must match. Crowdin shows it to translators, and it is also the context for the AI Estonian translation. Update the description when a string's use changes. `npm test` fails on a string without one.
- Page text (privacy policy, support, landing): one Markdown file per page and locale. The English file is `src/content/pages/en/<page>.md`; the Estonian file at `src/content/pages/et/<page>.md` comes from Crowdin's PR. `crowdin.yml` has this entry for them:

  ```yaml
  - source: /src/content/pages/en/*.md
    translation: /src/content/pages/%two_letters_code%/%original_file_name%
    skip_untranslated_files: true
  ```

  `skip_untranslated_files` is meant to export an Estonian page only once it is fully translated, but Crowdin's GitHub integration ignores it and exports untranslated strings as English. So Crowdin can't skip untranslated strings in Markdown, and its PR for a page waits until every string of that page is translated. `npm test` fails on a line of an Estonian page that is also a line of the English one; lines rightly the same in both are listed, with the reason, in `src/i18n/untranslated.test.ts`. It compares whole lines, so a partly translated line passes. If a page has no Estonian file yet, the Estonian URL shows the English text.
- Crowdin offers a Markdown file's front matter for translation too: `title`, `description` and `summary` are translated; `updated` is a date that stays as it is.

### Adding a page with Markdown text

1. Write the English text in `src/content/pages/en/<page>.md`. Front matter: `title` (the H1 and `<title>`), `description` (search results and link previews), and optionally `updated` (`YYYY-MM-DD`, shown as "Last updated") and `summary` (a list of short points). The body starts at the first `## ` section; don't repeat the H1.
2. Add a view in `src/views/` that calls `getPage('<page>', locale)` from `src/i18n/pages.ts`. It returns the entry, the rendered `Content` and `headings`, and the locale of the text it found. Set that locale as `lang` on the text when it differs from the page's, and read the labels around the text with `useTranslations(page.locale)`, so a fallback page is English throughout. `src/views/Privacy.astro` is the example.
3. Add the route files `src/pages/<page>.astro` and `src/pages/et/<page>.astro`, each rendering the view.
4. New labels around the text (not the text itself) go in `src/i18n/en.json`, each with a description. `crowdin.yml` already covers every file in `src/content/pages/en/`.
5. Don't add the Estonian file: Crowdin's PR brings `src/content/pages/et/<page>.md` once the page is translated. Until then the Estonian URL shows the English text.

## Hosting and deploy

- Hostinger web hosting (shared plan). The domain `eestiilm.app` is registered at Hostinger.
- `.app` domains are HTTPS-only (HSTS preloaded): the site works only once the SSL certificate is active.
- Deploys are manual (owner decision, 2 December 2026). The owner starts `.github/workflows/deploy.yml` from GitHub > Actions > Deploy to Hostinger > **Run workflow** (`workflow_dispatch`); a push never deploys. It runs only from `master` (a run started on another branch is skipped). Agents never start a deploy unless the owner asks. The workflow does: `npm run verify`, add the design book to `dist/design/`, then rsync `dist/` over SSH to the server with `--delete`. SSH details are GitHub secrets (`SSH_PRIVATE_KEY`, `SSH_KNOWN_HOSTS`, `SSH_HOST`, `SSH_PORT`, `SSH_USER`, `SSH_TARGET_DIR`), never in the repo.
- Do not delete `.well-known/` on the server: it holds SSL validation files. The rsync step excludes it.
- The Eesti Ilm Design Book ([Shiaulis/DesignBook-eestiilm](https://github.com/Shiaulis/DesignBook-eestiilm), public) is served at `/design/` (English only), and the footer links to it. This workflow deploys it: after the build it checks out the design book's default branch into `_designbook` and copies its `index.html` and `assets/` into `dist/design/`. So the design book repo needs no deploy workflow or SSH secrets of its own. Its changes go live on the next deploy, so run this workflow by hand after the design book changes. Because `design/` is part of `dist/`, rsync `--delete` removes stale files there too.

## Content rules

- The site must not suggest it is official or affiliated with the Estonian Environment Agency (Keskkonnaagentuur) or ilmateenistus.ee. Credit them as the data source.

## Local preview

For a change that affects what the site shows or how it looks, preview the production build before reporting: `npm run build && npm run preview -- --host`. Only the build applies the CSP, so `npm run dev` hides CSP errors; check the browser console. Astro prints a local URL and a Network URL (for a phone on the same Wi-Fi) and picks another port when 4321 is taken, so use the printed URLs. Give both to the owner with the pages to check, and wait for their OK before saying the change is ready to deploy. Afterwards stop the preview process and make sure nothing still listens on its port. Changes that don't affect the rendered site (docs, CI config) need no preview.

## Git workflow

- Run `npm run verify` before every push (see Shared rules); CI repeats it. A push does not deploy.
- `.github/CODEOWNERS` requests `@Shiaulis` on Crowdin and Dependabot (monthly, grouped) PRs.

## Shared rules

Copied from [telbin-home](https://github.com/Shiaulis/telbin-home) `AGENTS.md`, where they are kept. Change them there and in every repo's copy together.

- **Linear history.** Push straight to `master`, no PRs: `git pull --rebase`, run `npm run verify`, then push. If the push is rejected, pull --rebase again, re-run the checks and push again. Never force-push `master`, and never merge `master` into a branch. PRs that still come in (Crowdin, Dependabot) are squash-merged.
- **Agents work as `telbin-bot`.** Author each commit as `telbin-bot <361091189+telbin-bot@users.noreply.github.com>` (`git -c user.name=telbin-bot -c user.email=361091189+telbin-bot@users.noreply.github.com commit ...`), never by changing the git config. Push and comment on GitHub with the `telbin-bot` login where the session has it.
- The owner is an iOS developer first. On every web change, say briefly why it is needed and what practical difference it makes.
- No new third-party dependencies, CDNs, remote fonts or trackers without the owner's approval.
- Keep changes scoped to the task. No drive-by refactoring.
- Never commit secrets or personal data (SSH keys, hostnames from secrets, API keys, Apple ID, private emails, phone numbers).
- Never mention the owner's Apple Developer account, membership or its status, in any file, commit, PR or comment.
- Never create or push tags.
