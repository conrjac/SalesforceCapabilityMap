// Run: node check-data.mjs  -- fails if data.json is malformed, has a non-https link or a duplicate item.
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const { updated, sections } = JSON.parse(readFileSync(new URL('data.json', import.meta.url)));
const icons = readFileSync(new URL('icons.svg', import.meta.url), 'utf8');
const index = readFileSync(new URL('index.html', import.meta.url), 'utf8');
assert.ok(updated, 'updated is missing');
const seen = new Map();
const slugs = new Set();
for (const s of sections) {
  assert.match(s.id, /^[a-z0-9]+$/, `bad section id ${s.id}`);
  // section ids become element ids, so they must not clash with the ones in index.html
  assert.ok(!index.includes(`id="${s.id}"`), `section id ${s.id} clashes with an id in index.html`);
  assert.ok(s.layer, `${s.id} has no layer`);
  assert.ok(icons.includes(`id="${s.icon}"`), `${s.id} icon "${s.icon}" is not in icons.svg`);
  assert.equal(typeof s.wide, 'boolean', `${s.id} needs wide: true or false`);
  assert.match(s.color, /^#[0-9a-f]{6}$/i, `bad colour in ${s.id}`);
  const lum = (i) => {
    const v = parseInt(s.color.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  const contrast = 1.05 / (0.2126 * lum(1) + 0.7152 * lum(3) + 0.0722 * lum(5) + 0.05);
  assert.ok(contrast >= 4.5, `${s.id} colour ${s.color} is too light for text on white (${contrast.toFixed(2)}:1, needs 4.5)`);
  const items = s.groups ? s.groups.flatMap((g) => g.items.map((i) => ({ ...i, where: `${s.id}/${g.title}` }))) : s.items.map((i) => ({ ...i, where: s.id }));
  assert.ok(items.length, `${s.id} has no items`);
  for (const i of items) {
    assert.ok(i.name, `item without name in ${i.where}`);
    assert.match(i.url, /^https:\/\//, `${i.name} needs an https url`);
    assert.ok(i.desc, `${i.name} needs a desc`);
    assert.ok(Array.isArray(i.caps) && i.caps.length && i.caps.every(Boolean), `${i.name} needs caps`);
    if (i.new) assert.match(i.new, /^\d{4}-\d{2}-\d{2}$/, `${i.name}: new must be the date the badge was added`);
    assert.ok(i.status && i.use, `${i.name} needs a status and a use`);
    for (const f of ['doc', 'pricing', 'source']) if (i[f]) assert.match(i[f], /^https:\/\//, `${i.name} ${f} needs https`);
    assert.equal(!!i.source, !!i.verified, `${i.name} needs source and verified together`);
    const key = i.name.toLowerCase();
    assert.ok(!seen.has(key), `"${i.name}" is in both ${seen.get(key)} and ${i.where}`);
    seen.set(key, i.where);
    const slug = key.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    assert.ok(!slugs.has(slug), `${i.name} has the same card link as another item`);
    slugs.add(slug);
  }
}
for (const i of sections.flatMap((s) => (s.groups ?? [s]).flatMap((g) => g.items)))
  for (const r of i.related) assert.ok(seen.has(r.toLowerCase()), `${i.name}: related "${r}" is not on the map`);
console.log(`data.json OK: ${sections.length} sections, ${seen.size} unique items`);
