import { mountInterfaceMotion } from './interface-motion.js';
const root = document.getElementById('film-world');
const still = root?.querySelector('img');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const mobile = matchMedia('(max-width: 700px)');
const portrait = matchMedia('(max-aspect-ratio: 4/5)');
const connection = navigator.connection;
const privateScene = document.body.dataset.filmScene === 'private';
const routeScene = document.body.dataset.filmScene || 'home';
const homePlan = ['hero', 'projects', 'edits', 'skills', 'contact'];
const plan = routeScene === 'home' || privateScene ? homePlan : [routeScene];
let saved = null;
try { saved = localStorage.getItem('aslns-film-motion'); } catch { /* Storage is optional. */ }
let quiet = reduced.matches || saved === 'off' || connection?.saveData || /(^|-)2g$/.test(connection?.effectiveType || '') || (navigator.deviceMemory && navigator.deviceMemory <= 4);
if (saved === 'on' && !reduced.matches && !connection?.saveData) quiet = false;
const forcedStill = new URLSearchParams(location.search).get('webgl') === '0';
quiet ||= forcedStill;
let externalMotion = true, externalProgress = 0, engaged = false, raf = 0, selected = '', desired = 0, previousTime = 0;
let effects = null, effectsLoading = false, webglChecked = false;
const interfaceMotion = privateScene ? null : mountInterfaceMotion(() => !quiet && externalMotion);
const entries = new Map();
const manifestPromise = fetch('/experience/film-media.json', { cache: 'no-cache' }).then(r => { if (!r.ok) throw new Error('Media manifest unavailable'); return r.json(); });
let media;
manifestPromise.then(value => { media = value; update(); }).catch(() => finishLoading());

function finishLoading() {
  document.getElementById('pre-pct')?.replaceChildren(document.createTextNode('100'));
  const fill = document.getElementById('pre-fill'); if (fill) fill.style.right = '0';
  document.getElementById('pre')?.classList.add('done');
  document.body.classList.remove('is-locked');
  document.querySelectorAll('#hero [data-rv], #hero .mask-line').forEach(el => el.classList.add('rv-in'));
}
if (still?.complete) finishLoading();
else { still?.addEventListener('load', finishLoading, { once: true }); still?.addEventListener('error', finishLoading, { once: true }); }
setTimeout(finishLoading, 2500);

const sections = [...document.querySelectorAll('[data-cam]')];
let anchors = [];
function measure() {
  const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
  anchors = sections.map((el, i) => i === 0 ? 0 : i === sections.length - 1 ? max : Math.max(0, Math.min(max, el.offsetTop + el.offsetHeight / 2 - innerHeight / 2)));
  for (let i = 1; i < anchors.length; i++) anchors[i] = Math.max(anchors[i], anchors[i - 1] + 1);
  update();
}
function progress() {
  if (privateScene) return Math.min(plan.length, Math.max(0, externalProgress));
  if (plan.length === 1) return Math.min(1, scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight));
  for (let i = 0; i < anchors.length - 1; i++) if (scrollY < anchors[i + 1]) return i + Math.max(0, (scrollY - anchors[i]) / Math.max(1, anchors[i + 1] - anchors[i]));
  return plan.length;
}
function revealVideo(entry) {
  if (selected !== entry.name || quiet || !externalMotion) return;
  entries.forEach(e => e.video.classList.toggle('film-current', e === entry));
  root.classList.add('film-has-video');
}
function entryFor(name) {
  if (entries.has(name)) return entries.get(name);
  const asset = media?.[name]; if (!asset?.h264) return null;
  const video = document.createElement('video');
  video.muted = true; video.defaultMuted = true; video.playsInline = true; video.preload = 'auto';
  video.setAttribute('aria-hidden', 'true'); video.tabIndex = -1;
  video.src = mobile.matches && portrait.matches ? (asset.scrubMobile || asset.mobile) : (asset.scrub || asset.h264);
  const entry = { name, video, asset, ready: false, fallback: false };
  video.addEventListener('loadeddata', () => { entry.ready = true; request(); });
  video.addEventListener('seeked', () => { revealVideo(entry); request(); });
  video.addEventListener('error', () => {
    if (!entry.fallback && video.src !== new URL(asset.h264, location.href).href) {
      entry.fallback = true; video.src = asset.h264; video.load();
    } else { entry.ready = false; if (selected === name) { root.classList.remove('film-has-video'); } }
  });
  root.append(video); entries.set(name, entry);
  return entry;
}
function releaseExcept(names) {
  for (const [name, entry] of entries) if (!names.includes(name)) {
    entry.video.pause(); entry.video.removeAttribute('src'); entry.video.load(); entry.video.remove(); entries.delete(name);
  }
}
function request() { if (!raf && !document.hidden) raf = requestAnimationFrame(tick); }
function tick(now) {
  raf = 0;
  if (quiet || !externalMotion || !engaged || document.hidden || !selected) return;
  const entry = entryFor(selected);
  if (!entry?.ready || entry.video.seeking) return;
  const target = Math.max(0, Math.min(desired, (entry.video.duration || entry.asset.duration) - 1 / 24));
  if (Math.abs(entry.video.currentTime - target) > 1 / 30) {
    if (now - previousTime < 33) { request(); return; }
    previousTime = now;
    const delta = target - entry.video.currentTime;
    entry.video.currentTime += Math.abs(delta) < .075 ? delta : delta * .4;
  } else revealVideo(entry);
}
function update() {
  const value = progress(); const index = Math.min(plan.length - 1, Math.floor(value));
  const fraction = Math.min(1, value - index), name = plan[index], asset = media?.[name];
  if (!asset) return;
  desired = fraction * (asset.duration - 1 / 24);
  if (selected !== name) {
    selected = name; root.dataset.chapter = name;
    still.removeAttribute('srcset');
    still.src = mobile.matches ? asset.posterMobile : asset.poster;
    root.classList.remove('film-has-video');
    effects?.chapter(name);
  }
  if (quiet || !externalMotion) { root.classList.remove('film-has-video'); releaseExcept([]); }
  else if (engaged) {
    entryFor(name);
    const next = plan[index + 1];
    if (next && fraction > .8) entryFor(next);
    releaseExcept(next && fraction > .8 ? [name, next] : [name]); request();
  }
  document.querySelectorAll('#rail button').forEach((el, i) => el.classList.toggle('active', i === Math.min(sections.length - 1, Math.round(value))));
}
function engage() {
  if (quiet || !externalMotion) return;
  if (!webglChecked) {
    webglChecked = true;
    const canvas = document.createElement('canvas');
    const context = forcedStill ? null : canvas.getContext('webgl2', { failIfMajorPerformanceCaveat: true }) || canvas.getContext('webgl', { failIfMajorPerformanceCaveat: true });
    if (!context) { quiet = true; reflectMode(); update(); return; }
    context.getExtension('WEBGL_lose_context')?.loseContext();
  }
  engaged = true; update();
  if (!effectsLoading) {
    effectsLoading = true;
    import('./film-effects.js').then(({ mountEffects }) => {
      if (!quiet && !document.hidden) return mountEffects(root, () => !quiet && externalMotion).then(instance => { effects = instance; });
    }).catch(() => { /* The rendered world remains available without live effects. */ });
  }
}
const toggle = document.querySelector('[data-film-toggle]');
function reflectMode() {
  toggle?.setAttribute('aria-pressed', String(!quiet));
  toggle?.setAttribute('aria-label', quiet ? 'Enable scene motion' : 'Pause scene motion');
  if (toggle) { toggle.disabled = reduced.matches || forcedStill; toggle.textContent = quiet ? '◇' : '✦'; }
  effects?.enabled(!quiet && externalMotion);
  interfaceMotion?.enabled(!quiet && externalMotion);
}
toggle?.addEventListener('click', () => { quiet = !quiet; saved = quiet ? 'off' : 'on'; try { localStorage.setItem('aslns-film-motion', saved); } catch {} reflectMode(); if (!quiet) engage(); update(); });
reduced.addEventListener('change', () => { quiet = forcedStill || reduced.matches || connection?.saveData || saved === 'off'; reflectMode(); update(); });
connection?.addEventListener?.('change', () => { if (connection.saveData) { quiet = true; reflectMode(); update(); } });
if (navigator.getBattery) navigator.getBattery().then(battery => {
  const check = () => { if (!battery.charging && battery.level < .2) { quiet = true; reflectMode(); update(); } };
  check(); battery.addEventListener('levelchange', check); battery.addEventListener('chargingchange', check);
}).catch(() => {});
addEventListener('scroll', () => { engage(); update(); }, { passive: true });
addEventListener('pointerdown', engage, { passive: true });
addEventListener('pointermove', engage, { passive: true, once: true });
setTimeout(() => { if (!quiet) engage(); }, 1200);
addEventListener('keydown', e => { if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', ' '].includes(e.key)) engage(); });
addEventListener('resize', measure, { passive: true });
for (const query of [mobile, portrait]) query.addEventListener('change', () => { root?.classList.remove('film-has-video'); releaseExcept([]); update(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) { cancelAnimationFrame(raf); raf = 0; effects?.enabled(false); } else { effects?.enabled(!quiet); update(); } });
addEventListener('message', event => {
  if (!privateScene || event.origin !== location.origin || event.source !== parent || event.data?.type !== 'aslns-camera') return;
  const value = Number(event.data.progress); if (!Number.isFinite(value)) return;
  externalProgress = Math.max(0, Math.min(5, value)); externalMotion = event.data.motion !== false;
  if (externalMotion && externalProgress > 0) engage(); update();
});
addEventListener('pagehide', event => { cancelAnimationFrame(raf); raf = 0; effects?.dispose(); effects = null; if (!event.persisted) interfaceMotion?.dispose(); releaseExcept([]); });
addEventListener('pageshow', event => { if (event.persisted) { effectsLoading = false; update(); } });

const observer = new IntersectionObserver(items => items.forEach(item => {
  if (item.isIntersecting) { item.target.classList.add('rv-in'); observer.unobserve(item.target); }
}), { threshold: .04 });
document.querySelectorAll('[data-rv], .mask-line').forEach(el => observer.observe(el));
const rail = document.getElementById('rail');
sections.forEach((section, i) => {
  if (!rail) return;
  const button = document.createElement('button'); button.type = 'button'; button.innerHTML = '<i></i>';
  button.setAttribute('aria-label', section.querySelector('h1,h2,.sec-head .k')?.textContent.trim() || `Chapter ${i + 1}`);
  button.addEventListener('click', () => scrollTo({ top: anchors[i], behavior: reduced.matches ? 'instant' : 'smooth' })); rail.append(button);
});
const burger = document.querySelector('.nav-burger'), nav = document.getElementById('nav');
const closeMenu = () => { nav?.classList.remove('menu-open'); burger?.setAttribute('aria-expanded', 'false'); document.documentElement.classList.remove('nav-open'); };
burger?.addEventListener('click', () => { const open = !nav.classList.contains('menu-open'); nav.classList.toggle('menu-open', open); burger.setAttribute('aria-expanded', String(open)); document.documentElement.classList.toggle('nav-open', open); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });
document.querySelectorAll('#nav a').forEach(link => link.addEventListener('click', closeMenu));
reflectMode(); measure(); document.fonts?.ready.then(measure);
const resizeObserver = new ResizeObserver(measure); resizeObserver.observe(document.body);
addEventListener('load', () => { measure(); const target = document.getElementById(location.hash.slice(1)); target?.scrollIntoView({ behavior: 'instant' }); }, { once: true });
