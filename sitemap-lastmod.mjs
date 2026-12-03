// Deterministic <lastmod> dates for the sitemap. A date comes from the content itself (front matter)
// or from the last Git commit that touched the page's source files, never from the build time, so
// building twice gives the same sitemap. When the date can't be known honestly (no Git history, or a
// shallow clone where every file would show the same commit), the URL simply gets no <lastmod>.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

let history; // true when Git has the full history, so commit dates mean something

function hasFullHistory() {
	if (history === undefined) {
		try {
			const shallow = execFileSync('git', ['rev-parse', '--is-shallow-repository'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
			history = shallow === 'false';
		} catch {
			history = false;
		}
	}
	return history;
}

/** Day (YYYY-MM-DD, UTC) of the newest commit touching any of the given paths, or undefined. */
export function lastCommitDay(...paths) {
	if (!hasFullHistory()) return undefined;
	try {
		const out = execFileSync('git', ['log', '-1', '--format=%cI', '--', ...paths], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
		return out ? new Date(out).toISOString().slice(0, 10) : undefined;
	} catch {
		return undefined;
	}
}

/** The newest of several YYYY-MM-DD days, ignoring undefined ones. */
export function newestDay(...days) {
	return days.filter(Boolean).sort().at(-1);
}

/** The `updatedDate` (or else `pubDate`, or `updated`) from a Markdown file's front matter, as YYYY-MM-DD. */
export function frontMatterDay(file) {
	const text = readFileSync(file, 'utf8');
	const block = /^---\n([\s\S]*?)\n---/.exec(text)?.[1] ?? '';
	for (const key of ['updatedDate', 'updated', 'pubDate']) {
		const value = new RegExp(`^${key}:\\s*["']?([0-9]{4}-[0-9]{2}-[0-9]{2})`, 'm').exec(block)?.[1];
		if (value) return value;
	}
	return undefined;
}
