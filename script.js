'use strict';
const CONFIG = {
  prices: { early: 300, regular: 400 },
  // URL that accepts a JSON POST and replies {"ok": true} only after saving the order.
  endpoint: '',
  email: 'faidthegamer67@gmail.com'
};
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(pointer: fine)').matches;

let toastTimer;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg; t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 3500);
}

/* Loader and navigation */
setTimeout(() => {
  $('#loader')?.classList.add('done');
  if (window.gsap && !still) gsap.from('h1 > span', { yPercent: 60, opacity: 0, stagger: .12, duration: 1, ease: 'power4.out' });
}, still ? 0 : 900);
$('#year').textContent = new Date().getFullYear();
const menu = $('#menu'), nav = $('#nav');
const setMenu = open => { nav.classList.toggle('open', open); menu.setAttribute('aria-expanded', open); };
menu.onclick = () => setMenu(!nav.classList.contains('open'));
$$('#nav a').forEach(a => a.addEventListener('click', () => setMenu(false)));
addEventListener('keydown', e => e.key === 'Escape' && setMenu(false));
if ('IntersectionObserver' in window) {
  const spy = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) $$('#nav a').forEach(a => a.classList.toggle('on', a.hash === '#' + e.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  $$('section').forEach(s => spy.observe(s));
}

/* Sound: synthesised drone, only after a click */
let audio, gain;
$('#sound').onclick = e => {
  const b = e.currentTarget, on = b.getAttribute('aria-pressed') !== 'true';
  if (!audio) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return toast('Sound isn’t supported in this browser.');
    audio = new AC(); gain = audio.createGain(); gain.gain.value = 0; gain.connect(audio.destination);
    [110, 164.8, 220.6].forEach(f => { const o = audio.createOscillator(); o.frequency.value = f; o.connect(gain); o.start(); });
  }
  audio.resume();
  gain.gain.setTargetAtTime(on ? .025 : 0, audio.currentTime, .4);
  b.setAttribute('aria-pressed', on); b.textContent = on ? 'Sound on' : 'Sound off';
};

/* Cursor, magnetic buttons, tilt */
if (fine && !still && $('#cursor')) {
  document.documentElement.classList.add('fine');
  const c = $('#cursor'); let x = 0, y = 0, cx = 0, cy = 0;
  addEventListener('pointermove', e => {
    x = e.clientX; y = e.clientY;
    const hot = e.target.closest('a,button,[data-cursor]');
    c.classList.toggle('big', !!hot);
    c.firstChild.textContent = hot?.dataset.cursor || (hot ? 'Open' : '');
  });
  (function follow() { cx += (x - cx) * .2; cy += (y - cy) * .2; c.style.translate = `${cx}px ${cy}px`; requestAnimationFrame(follow); })();
  const lean = (el, fn) => {
    el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(); fn((e.clientX - r.left) / r.width - .5, (e.clientY - r.top) / r.height - .5); });
    el.addEventListener('pointerleave', () => { el.style.transform = ''; el.style.removeProperty('--px'); el.style.removeProperty('--py'); });
  };
  $$('.magnetic').forEach(el => lean(el, (x, y) => el.style.transform = `translate(${x * 18}px,${y * 14}px)`));
  $$('.tilt').forEach(el => lean(el, (x, y) => {
    el.style.transform = `perspective(900px) rotateY(${x * 9}deg) rotateX(${-y * 9}deg)`;
    el.style.setProperty('--px', x * 30 + 'px'); el.style.setProperty('--py', y * 30 + 'px');
  }));
}
$$('.portal').forEach(p => p.onclick = () => p.setAttribute('aria-expanded', p.getAttribute('aria-expanded') !== 'true'));

/* Kinetic headings */
if (window.gsap && window.ScrollTrigger && !still) {
  gsap.registerPlugin(ScrollTrigger);
  $$('[data-split]').forEach(h => {
    h.setAttribute('aria-label', h.textContent);
    h.innerHTML = h.textContent.split(' ').map(w => `<span class="w" aria-hidden="true">${w}</span>`).join(' ');
    gsap.from(h.children, { y: 70, rotate: 6, opacity: 0, stagger: .07, scrollTrigger: { trigger: h, start: 'top 88%' } });
  });
  $$('[data-drift]').forEach(el => gsap.fromTo(el, { xPercent: -9 * el.dataset.drift }, { xPercent: 4 * el.dataset.drift, ease: 'none', scrollTrigger: { trigger: el, scrub: 1 } }));
}

if ($('#order')) {
/* Tickets */
const form = $('#order'), status = $('#status');
const total = () => {
  const q = Math.min(10, Math.max(1, Math.floor(+form.qty.value) || 1));
  return { qty: q, total: q * CONFIG.prices[form.elements.type.value] };
};
const paint = () => $('#total').textContent = total().total + ' BDT';
form.addEventListener('input', () => { paint(); status.textContent = ''; });
$$('[data-type]').forEach(s => s.onclick = () => { form.elements.type.value = s.dataset.type; paint(); status.textContent = ''; form.scrollIntoView({ behavior: still ? 'auto' : 'smooth' }); });
$('#copynum').onclick = async e => {
  try { await navigator.clipboard.writeText('01884358775'); e.target.textContent = 'Copied'; }
  catch { e.target.textContent = 'Select the number to copy'; }
};
form.onsubmit = async e => {
  e.preventDefault();
  const order = { ...Object.fromEntries(new FormData(form)), ...total() };
  status.className = '';
  if (!CONFIG.endpoint) {
    const body = Object.entries(order).map(([k, v]) => `${k}: ${v}`).join('\n');
    status.innerHTML = `Not sent yet. <a href="mailto:${CONFIG.email}?subject=Ticket%20order%20request&body=${encodeURIComponent(body)}">Open this order in your email app</a> and press send.`;
    return;
  }
  const btn = $('#send'); btn.disabled = true; btn.textContent = 'Sending…';
  const abort = new AbortController(), timer = setTimeout(() => abort.abort(), 15000);
  try {
    const res = await fetch(CONFIG.endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(order), signal: abort.signal });
    if (!res.ok || !(await res.json()).ok) throw new Error('Not confirmed');
    form.reset(); paint();
    status.textContent = 'Booking request submitted. This is not a ticket yet: the team will verify your payment and contact you.';
  } catch {
    status.className = 'error';
    status.textContent = `We couldn’t confirm your order. Try again or email ${CONFIG.email}. Don’t pay twice.`;
  } finally { clearTimeout(timer); btn.disabled = false; btn.textContent = 'Send booking request'; }
};

}

/* Easter eggs */
let taps = 0, typed = '';
$('#secret').onclick = () => toast(++taps % 3 ? 'Knock again.' : 'Backstage pass: the unexpected is the point.');
addEventListener('keydown', e => {
  if (e.target.matches('input,select')) return;
  typed = (typed + e.key.toLowerCase()).slice(-5);
  if (typed === 'noise') { toast('Louder. We heard you.'); document.body.animate([{ filter: 'hue-rotate(0)' }, { filter: 'hue-rotate(360deg)' }], 1500); }
});


/* Discovery */
$$('[data-seg]').forEach(b => b.onclick = () => {
  const d = $$('#segments details')[b.dataset.seg];
  d.open = true;
  d.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'center' });
  $('summary', d).focus({ preventScroll: true });
});

/* Hero silk: one form, gentle pointer parallax */
if ($('#silk')) $('#silk').innerHTML = Array.from({ length: 36 }, (_, i) =>
  `<path opacity="${.25 + i / 60}" d="M${20 + i * 5} ${610 - i * 4}C${40 + i * 9} ${170 + i * 6} ${560 - i * 8} ${560 - i * 9} ${330 + i * 7} ${30 + i * 5}"/>`).join('');
if (fine && !still && $('#art')) addEventListener('pointermove', e => {
  $('#art').style.translate = `${(e.clientX / innerWidth - .5) * 24}px ${(e.clientY / innerHeight - .5) * 16}px`;
});
