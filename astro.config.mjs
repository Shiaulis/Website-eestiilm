// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { lastCommitDay, newestDay } from './sitemap-lastmod.mjs';

// Page URLs stored in App Store Connect and in the app repo's fastlane/metadata/.
// They must never change: the build fails if any of them is missing from dist/.
const FIXED_URLS = ['/', '/et/', '/privacy/', '/et/privacy/', '/support/', '/et/support/'];

// <lastmod> of a sitemap URL: the last commit that touched the page's text or its view, never the
// build time. The English and Estonian twins each get their own date.
/** @param {string} pathname */
function lastModified(pathname) {
	const locale = pathname.startsWith('/et/') ? 'et' : 'en';
	const name = pathname.replace(/^\/et\//, '/').replace(/^\/|\/$/g, '');
	if (name === '') {
		return newestDay(lastCommitDay('src/views/Home.astro'), lastCommitDay(`src/i18n/${locale}.json`));
	}
	const view = `src/views/${name[0].toUpperCase()}${name.slice(1)}.astro`;
	return newestDay(lastCommitDay(view), lastCommitDay(`src/content/pages/${locale}/${name}.md`));
}

/** @returns {import('astro').AstroIntegration} */
function checkFixedUrls() {
	return {
		name: 'eestiilm:check-fixed-urls',
		hooks: {
			'astro:build:done': ({ pages, logger }) => {
				// Astro lists built pages without the leading slash: "" for the home page, "et/privacy/".
				const built = new Set(pages.map((page) => `/${page.pathname}`));
				const missing = FIXED_URLS.filter((url) => !built.has(url));
				if (missing.length > 0) {
					throw new Error(`Fixed URLs missing from the build: ${missing.join(', ')}. They must never move.`);
				}
				logger.info(`All ${FIXED_URLS.length} fixed URLs are in the build.`);
			},
		},
	};
}

// https://astro.build/config
export default defineConfig({
	site: 'https://eestiilm.app',
	// Every page URL ends with a slash (/privacy/), the form stored in App Store Connect.
	trailingSlash: 'always',
	// English has no prefix (/privacy/), Estonian lives under /et/ (/et/privacy/).
	// Keep the locales in sync with src/i18n/index.ts.
	i18n: {
		locales: ['en', 'et'],
		defaultLocale: 'en',
		routing: {
			prefixDefaultLocale: false,
		},
	},
	// Content-Security-Policy: Astro adds a <meta> CSP to every page with sha256 hashes of its own
	// inline scripts and styles (computed at build time, so they never go stale). The directives
	// that don't depend on hashes and must cover the whole response (frame-ancestors can't go in a
	// <meta> tag at all) are sent as a second policy header from public/.htaccess.
	security: {
		csp: {
			directives: [
				"default-src 'self'",
				"img-src 'self'",
				"font-src 'self'",
				"connect-src 'self'",
				'upgrade-insecure-requests',
			],
		},
	},
	// Shiki colours code blocks with inline style="" attributes, which the CSP above blocks.
	// The site's Markdown has no code blocks.
	markdown: {
		syntaxHighlight: false,
	},
	integrations: [
		// sitemap-index.xml for search and AI crawlers. Each URL lists its English and Estonian twin
		// (hreflang) and every URL a <lastmod> from Git. The 404 pages have no address of their own, so they stay out.
		sitemap({
			serialize(item) {
				const lastmod = lastModified(new URL(item.url).pathname);
				return lastmod ? { ...item, lastmod } : item;
			},
			i18n: { defaultLocale: 'en', locales: { en: 'en', et: 'et' } },
			filter: (page) => !/\/404\/?$/.test(page) && !page.endsWith('/404.html'),
		}),
		checkFixedUrls(),
	],
});
