// Owner pop-up ("Welcome back, OWNER"): one self-contained component shared by Frikzypedia and Fisch Guardian.
// No image requests and no CSS file: it injects its own styles once. The crowned-O wordmark is inline SVG.
// It is cosmetic only: owner rights are always checked on the server, never by this pop-up.
//
//   import { showOwnerToast } from './owner-toast.js';      // or window.OwnerToast.show({...}) without modules
//   showOwnerToast({ name: 'Frikzy', site: 'Frikzypedia' });                       // welcome, once per browser session
//   showOwnerToast({ mode: 'needed', message: 'Only the owner can see this.' });   // an action that needs the owner
// Options: mode 'welcome' | 'needed', name, site, message, icon (SVG string), duration (ms), force (ignore once-per-session)

const CSS = `
.otoast{position:fixed;z-index:9999;top:14px;right:14px;width:min(380px,calc(100vw - 28px));border-radius:16px;overflow:hidden;
  background:var(--window,oklch(.9351 .0309 261.78/92%));backdrop-filter:blur(12px) saturate(1.3);-webkit-backdrop-filter:blur(12px) saturate(1.3);
  border:5px solid var(--window-border,oklch(0 0 0/.2));box-shadow:0 18px 44px rgb(16 20 50/.28),0 2px 0 rgb(255 255 255/.5) inset;
  color:var(--emph,#1b1b2f);font:500 14px/1.35 var(--font,Figtree,system-ui,sans-serif);cursor:default;
  animation:ot-in .6s cubic-bezier(.2,1.45,.4,1) both}
.otoast.out{animation:ot-out .35s ease-in both}
.otoast::after{content:'';position:absolute;inset:0;pointer-events:none;background:linear-gradient(105deg,transparent 38%,rgb(255 255 255/.5) 50%,transparent 62%);transform:translateX(-110%);animation:ot-sheen 1.1s .85s ease-out both}
.ot-brick{position:relative;height:20px;background:linear-gradient(#ffd75e,#f5b10f 70%,#d98e00);border-bottom:3px solid #1b1b2f;
  display:flex;justify-content:space-evenly;align-items:center;padding:0 10px}
.otoast.need .ot-brick{background:linear-gradient(#ff8a7a,#e8413c 70%,#b92a25)}
.ot-brick i{width:13px;height:13px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff8d0 0 18%,#ffd24a 45%,#e19a00 100%);
  box-shadow:0 2px 0 #9a6400,0 0 0 1.5px #1b1b2f;transform:scale(0);animation:ot-stud .35s cubic-bezier(.2,1.8,.4,1) both}
.otoast.need .ot-brick i{background:radial-gradient(circle at 35% 30%,#ffe1dc 0 18%,#ff6d5e 45%,#c22c25 100%);box-shadow:0 2px 0 #861d19,0 0 0 1.5px #1b1b2f}
.ot-body{display:grid;grid-template-columns:50px 1fr 22px;gap:10px;align-items:center;padding:10px 10px 12px 12px}
.ot-av{width:50px;height:50px;border-radius:14px;padding:2px;background:#1b1b2f;box-shadow:0 0 0 3px #ffc42e,0 4px 0 #9a6400;animation:ot-av .5s .3s cubic-bezier(.2,1.6,.4,1) both}
.ot-av svg,.ot-av img{width:100%;height:100%;display:block;object-fit:contain;border-radius:11px}
.otoast.need .ot-av{box-shadow:0 0 0 3px #e8413c,0 4px 0 #861d19}
.ot-tx small{display:block;font:700 12.5px/1.2 var(--head,'Source Sans 3',system-ui,sans-serif);color:var(--muted,#5b6275);letter-spacing:.2px}
.ot-tx span{display:block;font-size:13.5px;color:var(--muted,#4b5263);margin-top:1px}
.ot-word{display:block;height:56px;width:auto;margin:1px 0 0 -2px;overflow:visible}
.ot-word .ot-w{font:900 64px/1 Figtree,'Source Sans 3',system-ui,sans-serif;paint-order:stroke;stroke:#1b1b2f;stroke-width:7px;stroke-linejoin:round}
.ot-word .ot-pop{transform-box:fill-box;transform-origin:50% 60%;animation:ot-word .45s .18s cubic-bezier(.2,1.6,.4,1) both}
.ot-word .ot-crown{transform-box:fill-box;transform-origin:50% 100%;animation:ot-crown .6s .5s cubic-bezier(.25,1.7,.45,1) both}
.ot-x{border:0;background:none;color:var(--muted,#6b7280);font-size:14px;padding:4px;align-self:start;cursor:pointer}
.ot-bar{height:4px;background:linear-gradient(90deg,#ffd24a,#f5b10f);transform-origin:0 50%;animation:ot-bar linear both}
.otoast.need .ot-bar{background:linear-gradient(90deg,#ff8a7a,#e8413c)}
.otoast:hover .ot-bar{animation-play-state:paused}
@keyframes ot-in{from{opacity:0;transform:translateY(-130%) scale(.96)}to{opacity:1;transform:none}}
@keyframes ot-out{to{opacity:0;transform:translateY(-40%) scale(.97)}}
@keyframes ot-stud{to{transform:scale(1)}}
@keyframes ot-word{from{opacity:0;transform:scale(.55) rotate(-4deg)}}
@keyframes ot-crown{0%{opacity:0;transform:translateY(-34px) rotate(-28deg)}60%{opacity:1}100%{opacity:1;transform:rotate(-12deg)}}
@keyframes ot-sheen{to{transform:translateX(110%)}}
@keyframes ot-av{from{transform:scale(.4) rotate(-12deg);opacity:0}}
@keyframes ot-bar{from{transform:scaleX(1)}to{transform:scaleX(0)}}
@media (max-width:560px){.otoast{right:auto;left:50%;margin-left:calc(min(360px,100vw - 28px)/-2);top:10px}}
@media (prefers-reduced-motion:reduce){.otoast,.otoast *{animation-duration:.01s!important;animation-delay:0s!important}.otoast{animation:ot-fade .2s both!important}}
@keyframes ot-fade{from{opacity:0}}
`;

const CROWN = (fill) => `<g class="ot-crown"><path d="M-23 0L-20 -27L-9 -13L0 -34L9 -13L20 -27L23 0Z" fill="${fill}" stroke="#1b1b2f" stroke-width="4.5" stroke-linejoin="round"/>
  <rect x="-24" y="-7" width="48" height="9" rx="3" fill="${fill}" stroke="#1b1b2f" stroke-width="4"/>
  <circle cx="0" cy="-34" r="4.6" fill="#fff4c2" stroke="#1b1b2f" stroke-width="3"/><circle cx="-20" cy="-27" r="4" fill="#fff4c2" stroke="#1b1b2f" stroke-width="3"/><circle cx="20" cy="-27" r="4" fill="#fff4c2" stroke="#1b1b2f" stroke-width="3"/>
  <circle cx="-11" cy="-2.5" r="2.6" fill="#e8413c"/><circle cx="0" cy="-2.5" r="2.6" fill="#3b82f6"/><circle cx="11" cy="-2.5" r="2.6" fill="#22c55e"/></g>`;

const BADGE = `<svg viewBox="0 0 46 46" aria-hidden="true"><defs><radialGradient id="ot-bg" cx="40%" cy="35%"><stop offset="0" stop-color="#3a3f6b"/><stop offset="1" stop-color="#1b1b2f"/></radialGradient>
  <linearGradient id="ot-g2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe680"/><stop offset=".55" stop-color="#ffc42e"/><stop offset="1" stop-color="#f29a00"/></linearGradient></defs>
  <circle cx="23" cy="23" r="21" fill="url(#ot-bg)" stroke="#ffc42e" stroke-width="3"/><g transform="translate(23 33) scale(.62)">${CROWN('url(#ot-g2)').replace('class="ot-crown"', '')}</g></svg>`;

let uid = 0;
function wordmark() {
  const id = 'ot' + (++uid);
  // "O" is its own tspan so the crown can be set on it once the font has laid out
  return `<svg class="ot-word" viewBox="0 0 300 92" aria-label="OWNER" role="img">
    <defs><linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff1a6"/><stop offset=".5" stop-color="#ffc42e"/><stop offset="1" stop-color="#f29a00"/></linearGradient>
    <linearGradient id="${id}s" x1="0" y1="0" x2="1" y2="0" gradientUnits="objectBoundingBox"><stop offset=".35" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".85"/><stop offset=".65" stop-color="#fff" stop-opacity="0"/>
      <animateTransform attributeName="gradientTransform" type="translate" from="-1 0" to="1 0" dur="1.1s" begin="0.95s" fill="freeze"/></linearGradient></defs>
    <g class="ot-pop"><text class="ot-w" x="6" y="84" fill="url(#${id}g)"><tspan class="ot-o">O</tspan>WNER</text>
    <text class="ot-w" x="6" y="84" fill="url(#${id}s)" stroke="none">OWNER</text></g>
    <g class="ot-crownpos">${CROWN(`url(#${id}g)`)}</g></svg>`;
}
function layout(svg) {
  const t = svg.querySelector('text');
  try {
    const o = t.getExtentOfChar(0), len = t.getComputedTextLength();
    svg.setAttribute('viewBox', `0 0 ${Math.ceil(len + 20)} 92`);
    svg.querySelector('.ot-crownpos').setAttribute('transform', `translate(${(o.x + o.width / 2 - 2).toFixed(1)} ${(o.y + 10).toFixed(1)}) scale(.78)`);
  } catch { svg.querySelector('.ot-crownpos').setAttribute('transform', 'translate(30 26) scale(.78)'); }
}
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

let live = null;
export function showOwnerToast(o = {}) {
  const mode = o.mode === 'needed' ? 'needed' : 'welcome';
  if (mode === 'welcome' && !o.force) {
    try { if (sessionStorage.getItem('ownerToast.welcome')) return; sessionStorage.setItem('ownerToast.welcome', '1'); } catch { /* private mode */ }
  }
  if (!document.getElementById('ot-css')) { const st = document.createElement('style'); st.id = 'ot-css'; st.textContent = CSS; document.head.append(st); }
  if (live) live.remove();
  const ms = o.duration || (mode === 'welcome' ? 4800 : 4000);
  const el = document.createElement('div');
  el.className = 'otoast' + (mode === 'needed' ? ' need' : '');
  el.setAttribute('role', 'status'); el.setAttribute('aria-live', 'polite'); el.dir = 'ltr';
  const top = mode === 'welcome' ? `Welcome back${o.name ? ', ' + esc(o.name) : ''}` : 'Hold up, this needs the';
  const sub = mode === 'welcome' ? (o.message ? esc(o.message) : `You're the owner${o.site ? ' of ' + esc(o.site) : ''}.`) : esc(o.message || 'Only the owner can do that.');
  el.innerHTML = `<div class="ot-brick">${'<i></i>'.repeat(9)}</div>
    <div class="ot-body"><div class="ot-av">${o.icon || BADGE}</div><div class="ot-tx"><small>${top}</small>${wordmark()}<span>${sub}</span></div><button class="ot-x" type="button" aria-label="Close">✕</button></div>
    <div class="ot-bar" style="animation-duration:${ms}ms"></div>`;
  el.querySelectorAll('.ot-brick i').forEach((s, i) => { s.style.animationDelay = (0.22 + i * 0.045).toFixed(3) + 's'; });
  document.body.append(el); live = el;
  const svg = el.querySelector('.ot-word');
  layout(svg); document.fonts?.ready?.then(() => layout(svg));
  const close = () => { el.classList.add('out'); setTimeout(() => el.remove(), 360); if (live === el) live = null; };
  el.querySelector('.ot-x').onclick = close;
  el.querySelector('.ot-bar').addEventListener('animationend', close);
  return { close };
}
if (typeof window !== 'undefined') window.OwnerToast = { show: showOwnerToast };
