// Site-wide constants that are not translated: the app's name, the site's address and links.
// Text that people read in a language goes in src/i18n/en.json instead.

export const SITE_NAME = 'Eesti Ilm';
export const SITE_URL = 'https://eestiilm.app';
export const GITHUB_URL = 'https://github.com/Shiaulis/Eesti-Ilm';
export const GITHUB_ISSUES_URL = `${GITHUB_URL}/issues`;
export const SUPPORT_EMAIL = 'support@eestiilm.app';
export const APP_STORE_ID = '1534551991';
export const APP_STORE_URL = `https://apps.apple.com/app/id${APP_STORE_ID}`;
export const TESTFLIGHT_URL = 'https://testflight.apple.com/join/xlLG9DS9';
// The forecast's data source, credited in the footer. Eesti Ilm is not affiliated with it.
export const DATA_SOURCE_URL = 'https://www.ilmateenistus.ee/';
export const DATA_SOURCE_NAME = 'ilmateenistus.ee';
// The Eesti Ilm Design Book, linked in the footer. It is English only and deploys to /design/ from
// its own repo (Shiaulis/DesignBook-eestiilm), so this site's deploy leaves that folder alone.
export const DESIGN_BOOK_PATH = '/design/';
// The author's website, credited in the footer.
export const AUTHOR_URL = 'https://telbin.dev';
// The author's About page: the footer credit links here, so "who made this" has an answer.
export const AUTHOR_ABOUT_URL = `${AUTHOR_URL}/about/`;
export const AUTHOR_NAME = 'telbin.dev';
// Sitemap and AI-readable summary, advertised in robots.txt, the home page's Link header and llms.txt.
export const SITEMAP_PATH = '/sitemap-index.xml';
export const LLMS_PATH = '/llms.txt';
