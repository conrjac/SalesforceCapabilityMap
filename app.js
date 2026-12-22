// Renders data.json into the map. fetch() needs http(s): open via GitHub Pages or a local server, not file://.
const $ = (id) => document.getElementById(id);
const el = (tag, cls, text) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text) e.textContent = text;
  return e;
};

const icon = (name) => {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('class', 'icon');
  svg.setAttribute('aria-hidden', 'true');
  const use = document.createElementNS(ns, 'use');
  use.setAttribute('href', `icons.svg#${name}`);
  svg.append(use);
  return svg;
};

const byName = new Map(); // name -> [item, help link]
const slug = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const openFromHash = () => {
  const s = location.hash.match(/^#card=(.+)$/)?.[1];
  const found = s && [...byName.values()].find(([i]) => slug(i.name) === s);
  if (found) showCard(...found);
};
window.addEventListener('hashchange', openFromHash);
// a "New" badge and a check both go out of date (check-links.mjs reports them too)
const days = (date) => (Date.now() - Date.parse(date)) / 86400000;
$('card').addEventListener('close', () => history.replaceState(null, '', location.pathname + location.search));
$('card-copy').addEventListener('click', async () => {
  await navigator.clipboard.writeText(location.href);
  $('card-copy').textContent = 'Copied';
});

// sets a link from the data file, hiding it when there is none or it is not https
const link = (id, url) => {
  const ok = /^https:\/\//.test(url);
  $(id).hidden = !ok;
  if (ok) $(id).href = url;
};

const showCard = (i, href) => {
  $('card-status').textContent = i.status;
  $('card-former').textContent = i.former ? `Formerly or also known as: ${i.former}` : '';
  $('card-former').hidden = !i.former;
  $('card-use').textContent = i.use;
  $('card-related').replaceChildren(
    ...i.related.filter((n) => byName.has(n)).map((n) => {
      const b = el('button', 'chip', n);
      b.type = 'button';
      b.addEventListener('click', () => showCard(...byName.get(n)));
      return b;
    })
  );
  link('card-doc', i.doc);
  link('card-pricing', i.pricing);
  $('card-licence').hidden = !i.pricing;
  link('card-source', i.source);
  $('card-verified').textContent = i.verified
    ? `Checked ${i.verified} against a Salesforce page.${days(i.verified) > 90 ? ' This may be out of date.' : ''}`
    : 'Not checked against a Salesforce page. Summary written for this map.';
  $('card-title').textContent = i.name;
  $('card-desc').textContent = i.desc;
  $('card-caps').replaceChildren(...i.caps.map((c) => el('li', '', c)));
  $('card-help').href = href;
  $('card-trailhead').href = `https://trailhead.salesforce.com/search?keywords=${encodeURIComponent(i.name)}`;
  history.replaceState(null, '', `#card=${slug(i.name)}`);
  $('card-copy').textContent = 'Copy link';
  if (!$('card').open) $('card').showModal();
  $('card').scrollTop = 0;
};
// a click on the backdrop targets the dialog itself
$('card').addEventListener('click', (e) => e.target === e.currentTarget && e.currentTarget.close());

const item = (i) => {
  const a = el('a', 'item', i.name);
  if (/^https:\/\//.test(i.url)) a.href = i.url; // only trust https links from the data file
  a.target = '_blank';
  a.rel = 'noopener';
  // plain click opens the card; modified clicks still follow the Help link
  a.addEventListener('click', (e) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    showCard(i, a.href);
  });
  if (i.new && days(i.new) <= 365) a.append(el('span', 'badge', 'New'));
  if (['Beta', 'Pilot', 'Announced'].includes(i.status)) a.append(el('span', 'tag', i.status));
  a.dataset.search = `${i.name} ${i.former ?? ''}`.toLowerCase();
  byName.set(i.name, [i, a.href]);
  return a;
};

const list = (items, wide) => {
  const d = el('div', wide ? 'items fullwidth' : 'items');
  d.append(...items.map(item));
  return d;
};

const render = ({ updated, sections }) => {
  const map = $('map');
  let layer;
  for (const s of sections) {
    if (s.layer !== layer) map.append(el('h2', 'layer', (layer = s.layer)));
    const sec = el('section', s.wide ? 'subcontainer wide' : 'subcontainer');
    sec.id = s.id;
    sec.style.setProperty('--c', s.color);
    const title = el('h3', 'title', s.title);
    title.prepend(icon(s.icon));
    sec.append(title);
    if (s.groups) {
      const g = el('div', 'items fullwidth');
      for (const grp of s.groups) {
        const m = el('div', 'mainitem');
        m.append(el('h4', '', grp.title), list(grp.items));
        g.append(m);
      }
      sec.append(g);
    } else {
      sec.append(list(s.items, s.wide));
    }
    map.append(sec);

    const chip = el('a', 'chip', s.title);
    chip.href = `#${s.id}`;
    chip.style.setProperty('--c', s.color);
    chip.prepend(icon(s.icon));
    $('nav').append(chip);
  }
  const items = document.querySelectorAll('.item');
  $('stats').textContent = `${items.length} capabilities · ${sections.length} areas · ${document.querySelectorAll('.item .badge').length} new`;
  $('updated').textContent = updated;
};

const filter = () => {
  const q = $('search').value.trim().toLowerCase();
  const onlyNew = $('onlynew').checked;
  const items = document.querySelectorAll('.item');
  let hits = 0;
  for (const a of items) {
    const hit = (!q || a.dataset.search.includes(q)) && (!onlyNew || !!a.querySelector('.badge'));
    a.classList.toggle('dim', !hit);
    a.classList.toggle('match', !!q && hit);
    hits += hit;
  }
  $('count').textContent = q || onlyNew ? `${hits} of ${items.length}` : '';
};

fetch('data.json')
  .then((r) => r.json())
  .then((d) => {
    render(d);
    // the sections did not exist when the browser tried to follow a #section link, so scroll now
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
    openFromHash();
    $('search').addEventListener('input', filter);
    $('onlynew').addEventListener('change', filter);
    $('print').addEventListener('click', () => window.print());
  })
  .catch(() => {
    $('map').textContent = 'Could not load data.json. Open this page over http(s), not as a local file.';
  });
