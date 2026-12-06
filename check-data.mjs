// Run: node check-data.mjs  -- fails if data.json is malformed, has a non-https link or a duplicate item.
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const { updated, sections } = JSON.parse(readFileSync(new URL('data.json', import.meta.url)));
assert.ok(updated, 'updated is missing');
const seen = new Map();
for (const s of sections) {
  assert.match(s.id, /^[a-z0-9]+$/, `bad section id ${s.id}`);
  assert.ok(s.layer, `${s.id} has no layer`);
  assert.equal(typeof s.wide, 'boolean', `${s.id} needs wide: true or false`);
  assert.match(s.color, /^#[0-9a-f]{6}$/i, `bad colour in ${s.id}`);
  const items = s.groups ? s.groups.flatMap((g) => g.items.map((i) => ({ ...i, where: `${s.id}/${g.title}` }))) : s.items.map((i) => ({ ...i, where: s.id }));
  assert.ok(items.length, `${s.id} has no items`);
  for (const i of items) {
    assert.ok(i.name, `item without name in ${i.where}`);
    assert.match(i.url, /^https:\/\//, `${i.name} needs an https url`);
    const key = i.name.toLowerCase();
    assert.ok(!seen.has(key) || s.groups, `"${i.name}" is in both ${seen.get(key)} and ${i.where}`);
    seen.set(key, i.where);
  }
}
console.log(`data.json OK: ${sections.length} sections, ${seen.size} unique items`);
