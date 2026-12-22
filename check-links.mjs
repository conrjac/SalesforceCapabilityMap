// Run: node check-links.mjs  -- fails on links that no longer load, stale checks and expired New badges.
// Help and Trailhead search links are built by the page and always load, so they are not requested.
import { readFileSync } from 'node:fs';

const { sections } = JSON.parse(readFileSync(new URL('data.json', import.meta.url)));
const items = sections.flatMap((s) => (s.groups ?? [s]).flatMap((g) => g.items));
const days = (date) => (Date.now() - Date.parse(date)) / 86400000;
const problems = [];
for (const i of items) {
  if (i.verified && days(i.verified) > 90) problems.push(`stale check (${i.verified}): ${i.name}`);
  if (i.new && days(i.new) > 365) problems.push(`remove expired New badge: ${i.name}`);
}
const urls = [...new Set(items.flatMap((i) => [i.doc, i.pricing, i.source]).filter(Boolean))];
for (const url of urls) {
  // one at a time, so the site is not hammered
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(30000) });
    // 403 and 429 mean the site refused an automated request, not that the page is gone
    if (!res.ok && ![403, 429].includes(res.status)) problems.push(`${res.status}: ${url}`);
    else if (!res.ok) console.warn(`could not check (${res.status}): ${url}`);
  } catch (e) {
    problems.push(`${e.name}: ${url}`);
  }
}
console.log(problems.join('\n') || `${urls.length} links OK`);
process.exitCode = problems.length ? 1 : 0;
