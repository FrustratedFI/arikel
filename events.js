'use strict';
/* Add an event by adding one object. Leave unknown fields null.
   status: announced | coming-soon | upcoming | ongoing | completed | cancelled
   date: 'YYYY-MM-DD' */
const events = [{
  id: 'debateable-uncut', title: 'DEBATEABLE UNCUT', featured: true, status: 'announced', added: '2026-12-30',
  tagline: 'Seven segments. Endless perspectives. Absolutely no ordinary moments.',
  summary: 'Art, animation, comedy, theatre and music in one unconventional celebration.',
  categories: ['Art & Culture', 'Music', 'Theatre', 'Comedy', 'Animation'],
  keywords: ['gallery', 'dubbing', 'debate', 'dance', 'Pokexel', 'caricature'],
  description: ['An unconventional celebration of art, animation, comedy, theatre, music and unapologetic creativity.',
    'From an immersive art gallery and live caricature sessions to spontaneous dubbing battles, underground theatre, dance performances and exclusive animation premieres, Debateable Uncut brings together creators, performers and audiences for an experience that refuses to follow the usual script.',
    'Come for the art. Stay for the chaos. Leave with a story.'],
  image: 'assets/events/debateable-uncut.svg', date: null, time: null, venue: null, location: null,
  tickets: [['Early Bird', 300], ['Regular', 400]], payment: 'bKash and Nagad', bookingUrl: 'index.html#tickets',
  segments: [
    ['Lobby & Art Gallery', 'Butam and young artists’ art exhibition, live caricature sessions, a Bangla board-game hangout (K?, Kæchal and Tong), plus outside food and merchandise stalls.'],
    ['Dramatic Opening', 'A dark theatrical hall, backlit shadow entry, voiceover narration and the Pokexel opening theme animation.'],
    ['Open Dubbing Clash', 'Audience members take the stage for funny Bangla dubbing challenges over muted cartoon and movie clips.'],
    ['Open Theatre & Dance', 'Humorous mime and drama by underrated theatre groups, alongside dance performances.'],
    ['Animation Screening × Live Music', 'Premieres of unreleased short animations by Pokexel and independent animators, with live music fusion.'],
    ['Mirakkel-Style Comedy & DEBATABLE Live', 'Host-led crowd work and live comedy debates with Team Debatable and guests, on topics suggested by the audience.'],
    ['Prize Giving & Silhouette Thank You', 'Prizes for dubbing, art and debate winners, then a silhouette appearance, a black hoodie and mask, and a voiceover thank-you.']]
}];

const CATEGORIES = ['Art & Culture', 'Music', 'Theatre', 'Comedy', 'Animation', 'Community', 'Workshops', 'Other'];
const STATUS = { announced: 'Announced', 'coming-soon': 'Coming soon', upcoming: 'Upcoming', ongoing: 'Ongoing', completed: 'Completed', cancelled: 'Cancelled' };
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const findEvent = id => events.find(e => e.id === id);
const link = e => `event.html?id=${encodeURIComponent(e.id)}`;
const when = e => {
  const d = new Date(e.date + 'T00:00:00Z');
  if (!e.date || isNaN(d)) return 'Date to be announced';
  return d.toLocaleDateString('en-GB', { dateStyle: 'long', timeZone: 'UTC' }) + (e.time ? `, ${e.time}` : '');
};
const where = e => [e.venue, e.location].filter(Boolean).join(', ') || 'Venue to be announced';
const price = e => {
  const p = (e.tickets || []).map(t => t[1]);
  if (!p.length) return 'Price to be announced';
  const min = Math.min(...p);
  return min === 0 && Math.max(...p) === 0 ? 'Free' : `From ${min} BDT`;
};
const badge = e => `<span class="badge ${esc(e.status)}">${STATUS[e.status] || 'Status to be announced'}</span>`;
const art = e => `<div class="art-frame">${e.image ? `<img src="${esc(e.image)}" alt="" loading="lazy" onerror="this.remove()">` : ''}</div>`;
const card = e => `<article class="card${e.featured ? ' featured' : ''}">${art(e)}<div>${badge(e)}
  <h3>${esc(e.title)}</h3><p>${esc(e.summary || 'Details to be announced.')}</p>
  <p class="meta">${esc(when(e))}<br>${esc(where(e))}<br>${esc((e.categories || []).join(', ') || 'Other')}<br>${price(e)}</p>
  <a class="btn" href="${link(e)}">Explore event<span class="sr"> ${esc(e.title)}</span></a></div></article>`;

function query({ text = '', status = 'all', category = '', sort = 'added' }) {
  const terms = text.toLowerCase().split(/\s+/).filter(Boolean);
  return events.filter(e => {
    const hay = [e.title, e.tagline, e.summary, ...(e.description || []), ...(e.categories || []), ...(e.keywords || [])].join(' ').toLowerCase();
    return terms.every(t => hay.includes(t))
      && (status === 'all' || e.status === (status === 'past' ? 'completed' : status))
      && (!category || (e.categories || []).includes(category));
  }).sort((a, b) => {
    if (sort === 'added') return (b.added || '').localeCompare(a.added || '');
    if (!a.date || !b.date) return !a.date - !b.date; // undated events go last
    return (sort === 'soonest' ? 1 : -1) * a.date.localeCompare(b.date);
  });
}

/* Events page */
if (document.querySelector('#grid')) {
  const state = { text: '', status: 'all', category: '', sort: 'added' };
  const chips = (box, key, list) => {
    box.innerHTML = list.map(([v, label]) => `<button class="chip" data-v="${esc(v)}">${esc(label)}</button>`).join('');
    box.onclick = e => { const b = e.target.closest('button'); if (b) { state[key] = b.dataset.v; render(); } };
  };
  chips($('#statuses'), 'status', [['all', 'All events'], ['upcoming', 'Upcoming'], ['ongoing', 'Ongoing'], ['past', 'Past events']]);
  chips($('#categories'), 'category', [['', 'All categories'], ...CATEGORIES.map(c => [c, c])]);
  const sorts = [];
  if (events.some(e => e.added)) sorts.push(['added', 'Recently added']);
  if (events.some(e => e.date)) sorts.push(['soonest', 'Soonest first'], ['latest', 'Latest first']);
  $('#sort').innerHTML = sorts.map(([v, l]) => `<option value="${v}">${l}</option>`).join('');
  $('#sort').parentElement.hidden = !sorts.length;
  $('#sort').onchange = e => { state.sort = e.target.value; render(); };
  $('#search').oninput = e => { state.text = e.target.value; render(); };
  function render() {
    for (const [box, key] of [['#statuses', 'status'], ['#categories', 'category']])
      $$(box + ' button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === state[key]));
    const list = query(state), searching = state.text.trim() || state.category;
    $('#count').textContent = `${list.length} ${list.length === 1 ? 'experience' : 'experiences'}`;
    $('#grid').innerHTML = list.map(card).join('');
    $('#empty').hidden = !!list.length;
    $('#empty h2').textContent = searching && events.length ? 'No experiences found.' : 'Something exciting is in the making.';
    $('#empty p').textContent = searching && events.length ? 'Try another keyword or explore a different category.' : 'New experiences are on their way. Check back soon.';
  }
  $('#reset').onclick = () => { Object.assign(state, { text: '', status: 'all', category: '' }); $('#search').value = ''; render(); };
  render();
}

/* Homepage feature */
const home = document.querySelector('#home-events');
if (home) home.innerHTML = events.filter(e => e.featured).slice(0, 1).map(card).join('');

/* Detail page */
const detail = document.querySelector('#detail');
if (detail) {
  const e = findEvent(new URLSearchParams(location.search).get('id'));
  if (!e) detail.innerHTML = '<section><h1>Event not found</h1><p>This link may be old or mistyped.</p><a class="btn" href="events.html">See all events</a></section>';
  else {
    document.title = `${e.title} | ARIKAL`;
    const closed = ['completed', 'cancelled'].includes(e.status);
    const book = closed ? `<p>Booking is closed: this event is ${STATUS[e.status].toLowerCase()}.</p>`
      : e.bookingUrl ? `<a class="btn" href="${esc(e.bookingUrl)}">Request tickets</a>` : '<p>Booking is not open yet.</p>';
    const related = events.filter(o => o !== e && (o.categories || []).some(c => (e.categories || []).includes(c))).slice(0, 3);
    detail.innerHTML = `<section class="banner">${art(e)}<div><a href="events.html">All events</a><br>${badge(e)}<h1>${esc(e.title)}</h1><p class="serif">${esc(e.tagline)}</p></div></section>
    <section class="split"><div><h2>About</h2>${(e.description || ['Details to be announced.']).map(p => `<p>${esc(p)}</p>`).join('')}</div>
    <aside><p><b>When</b><br>${esc(when(e))}</p><p><b>Where</b><br>${esc(where(e))}</p><p><b>Category</b><br>${esc((e.categories || []).join(', ') || 'Other')}</p>
    <p><b>Tickets</b><br>${(e.tickets || []).map(([n, p]) => `${esc(n)}: ${p ? p + ' BDT' : 'Free'}`).join('<br>') || 'To be announced'}</p>
    ${book}<p>${e.bookingUrl && !closed ? `Send a booking request, pay by ${esc(e.payment || 'the method the team confirms')}, then wait for the team to verify and issue your ticket.` : ''}</p>
    <p><b>Organiser</b><br>ARIKAL<br><a href="mailto:faidthegamer67@gmail.com">faidthegamer67@gmail.com</a></p><button class="chip" id="share">Share event</button></aside></section>
    ${e.segments ? `<section><h2>Programme</h2>${e.segments.map(([t, d], i) => `<details name="seg"><summary><i>${String(i + 1).padStart(2, '0')}</i>${esc(t)}</summary><p>${esc(d)}</p></details>`).join('')}</section>` : ''}
    <section><h2>Related events</h2><div class="grid">${related.map(card).join('') || '<p>No related events yet.</p>'}</div></section>`;
    $('#share').onclick = async () => {
      try {
        if (navigator.share) await navigator.share({ title: e.title, url: location.href });
        else { await navigator.clipboard.writeText(location.href); toast('Link copied.'); }
      } catch (err) { if (err.name !== 'AbortError') toast('Copy the link from your address bar.'); }
    };
  }
}
