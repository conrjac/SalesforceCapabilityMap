// Renders data.json into the map. fetch() needs http(s): open via GitHub Pages or a local server, not file://.
const el = (tag, cls, text) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text) e.textContent = text;
  return e;
};

const item = (i) => {
  const a = el('a', 'item', i.name);
  if (/^https:\/\//.test(i.url)) a.href = i.url; // only trust https links from the data file
  a.target = '_blank';
  a.rel = 'noopener';
  if (i.new) a.append(el('span', 'badge', 'New'));
  return a;
};

const list = (items, wide) => {
  const d = el('div', wide ? 'items fullwidth' : 'items');
  d.append(...items.map(item));
  return d;
};

const render = ({ updated, sections }) => {
  document.getElementById('updated').textContent = updated;
  for (const s of sections) {
    const sec = el('section', 'subcontainer');
    sec.style.gridArea = s.id;
    sec.style.setProperty('--c', s.color);
    sec.append(el('h2', '', s.title));
    if (s.groups) {
      const g = el('div', 'items fullwidth');
      for (const grp of s.groups) {
        const m = el('div', 'mainitem');
        m.append(el('h3', '', grp.title), list(grp.items));
        g.append(m);
      }
      sec.append(g);
    } else {
      sec.append(list(s.items, s.wide));
    }
    document.getElementById('map').append(sec);
  }
};

const search = () => {
  const q = document.getElementById('search').value.trim().toLowerCase();
  const items = document.querySelectorAll('.item');
  let hits = 0;
  for (const a of items) {
    const hit = !q || a.firstChild.textContent.toLowerCase().includes(q);
    a.classList.toggle('dim', !hit);
    a.classList.toggle('match', !!q && hit);
    hits += hit;
  }
  document.getElementById('count').textContent = q ? `${hits} of ${items.length}` : '';
};

fetch('data.json')
  .then((r) => r.json())
  .then((d) => {
    render(d);
    document.getElementById('search').addEventListener('input', search);
  })
  .catch(() => {
    document.getElementById('map').textContent = 'Could not load data.json. Open this page over http(s), not as a local file.';
  });
