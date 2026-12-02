# eestiilm.app

The website for [Eesti Ilm](https://github.com/Shiaulis/Eesti-Ilm), an iOS weather app for Estonia that shows the forecast from the Estonian Environment Agency.

The site is built with [Astro](https://astro.build), available in English and Estonian, and deployed to [eestiilm.app](https://eestiilm.app) from a manual GitHub Actions run.

## Development

Needs Node.js 24 or newer.

```sh
npm install
npm run dev      # local server at http://localhost:4321
npm run check    # type check
npm test         # unit tests
npm run build    # static site in dist/
npm run verify   # check, test and build: what CI and deploy run
```

English text lives in `src/i18n/en.json` (UI strings) and `src/content/pages/en/` (page text in Markdown). Estonian is translated in Crowdin and arrives as automated pull requests. See [AGENTS.md](AGENTS.md) for the project's setup and rules.

## Deploy

Every push to `master` runs `npm run verify` in CI (`.github/workflows/ci.yml`) and never deploys. To go live, run `.github/workflows/deploy.yml` by hand (Actions > Deploy to Hostinger > Run workflow, branch `master`): it runs `npm run verify`, adds the design book at `/design/`, and uploads `dist/` to Hostinger with rsync over SSH. The SSH details are GitHub secrets.

## Related

- [Eesti Ilm app](https://github.com/Shiaulis/Eesti-Ilm): the iOS app this site is for
- [Design book](https://eestiilm.app/design/) ([DesignBook-eestiilm](https://github.com/Shiaulis/DesignBook-eestiilm)): the design source of truth; this site publishes it at `/design/`

Made by [telbin.dev](https://telbin.dev). Shared rules for all telbin.dev projects (git workflow, agent setup, web stack) live in [telbin-home](https://github.com/Shiaulis/telbin-home), a private repo.
