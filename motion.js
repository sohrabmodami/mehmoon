// All movement lives here. Nothing is hidden by CSS, so pages stay readable if this file does not run.
// People who turned on "reduce motion" on their phone get no movement at all.
const site = document.querySelector("#site");
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const EASE = 'cubic-bezier(.2,.8,.2,1)', SPRING = 'cubic-bezier(.3,1.5,.5,1)';
const move = (el, frames, ms, o = {}) => calm || !el ? null : el.animate(frames, { duration: ms, easing: EASE, fill: 'backwards', ...o });
const smooth = calm ? 'auto' : 'smooth';

const FX = {
  rise: [{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'none' }],
  side: [{ opacity: 0, transform: 'translateX(-34px)' }, { opacity: 1, transform: 'none' }],
  pop: [{ opacity: 0, transform: 'scale(.86)' }, { opacity: 1, transform: 'none' }],
  wipe: [{ clipPath: 'inset(0 0 100% 0 round 18px)' }, { clipPath: 'inset(0 0 0 0 round 18px)' }],
  drop: [{ opacity: 0, transform: 'translateY(-46px)' }, { opacity: 1, transform: 'none' }]
};
// Which parts move, and how, the first time they come into view.
const SHOW = [['.cats a', 'pop'], ['.how li', 'rise'], ['.rail>a', 'rise'], ['.pals button', 'pop'], ['.it', 'rise'], ['.facts li', 'pop'], ['.gal>*', 'wipe'], ['.rows li', 'side'], ['.rev li', 'rise'], ['.map .i', 'drop'], ['.gr', 'rise'], ['.acts a', 'rise'], ['.day', 'rise'], ['.sws details', 'rise'], ['.sec h2', 'rise'], ['.ph .b', 'pop'], ['.sum div', 'side'], ['.wallet', 'pop']];
const seen = new IntersectionObserver(list => {
  list.filter(e => e.isIntersecting).forEach((e, n) => {
    seen.unobserve(e.target);
    const k = e.target.dataset.fx, bouncy = k === 'pop' || k === 'drop';
    move(e.target, FX[k], bouncy ? 360 : 380, { delay: Math.min(n, 8) * 40, easing: bouncy ? SPRING : EASE });
  });
}, { root: site });
function reveal() {
  if (calm) return;
  seen.disconnect();
  SHOW.forEach(([s, k]) => site.querySelectorAll(s).forEach(el => { if (!el.closest('#preview')) { el.dataset.fx = k; seen.observe(el); } }));
}

// Page change: forward comes in from the left, back from the right (Persian reading order), tabs just rise.
function enter(dir) {
  const from = { next: 'translateX(-38px)', back: 'translateX(38px)', tab: 'translateY(14px)' }[dir];
  [...site.children].forEach(el => { if (!el.matches('.hd,.tabs,.stick')) move(el, [{ opacity: 0, transform: from }, { opacity: 1, transform: 'none' }], 300); });
  move(site.querySelector('.hd .ttl'), [{ opacity: 0 }, {}], 380);
  move(site.querySelector('.bow'), [{ transform: 'scale(.3) rotate(-14deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], 480, { delay: 200, easing: SPRING });
  site.querySelectorAll('.hero h1,.hero li').forEach((el, n) => move(el, [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], 380, { delay: 40 + n * 60 }));
}
// Bottom menu: the soft tile slides from the old tab to the new one, and the new icon springs into colour.
const marker = () => site.querySelector('.tabs [aria-current]');
function slideMarker(oldX) {
  const el = marker(); if (!el || oldX == null) return;
  const d = oldX - el.getBoundingClientRect().left; if (Math.abs(d) < 2) return;
  move(el, [{ transform: `translateX(${d}px)`, opacity: 1 }, { transform: 'none', opacity: 1 }], 340, { pseudoElement: '::before' });
  move(el.querySelector('.col'), [{ transform: 'scale(.5)', opacity: 0 }, { transform: 'none', opacity: 1 }], 360, { delay: 80, easing: SPRING });
  move(el.querySelector('.i'), [{ opacity: 1 }, { opacity: 0 }], 160, { delay: 80 });
}
// Cross-fade for changes that stay on the same page (colour, sorting).
const soft = fn => !calm && document.startViewTransition ? document.startViewTransition(fn) : fn();

function countUp(el, to) {
  if (calm || !el || !to) return;
  const t0 = performance.now();
  const tick = t => { const p = Math.min(1, Math.max(0, (t - t0) / 900)); if (!el.isConnected) return; el.textContent = toman(p === 1 ? to : Math.round(to * (1 - (1 - p) ** 3) / 1000) * 1000); if (p < 1) requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
}
// Petals when a gift is opened.
function petals(box) {
  if (calm) return;
  const C = ['coral', 'peach', 'sand', 'sage', 'teal'].map(c => `var(--${c})`);
  for (let n = 0; n < 26; n++) {
    const p = document.createElement('i'), a = n / 26 * Math.PI * 2, r = 130 + Math.random() * 130;
    p.className = 'petal'; p.style.background = C[n % 5]; box.append(p);
    p.animate([{ transform: 'translate(-50%,-50%) scale(.2)', opacity: 1 }, { transform: `translate(${Math.cos(a) * r}px,${Math.sin(a) * r - 50}px) rotate(${Math.random() * 360}deg) scale(1)`, opacity: 1, offset: .55 }, { transform: `translate(${Math.cos(a) * r * 1.15}px,${Math.sin(a) * r + 130}px) rotate(${Math.random() * 720}deg) scale(.8)`, opacity: 0 }], { duration: 1500 + Math.random() * 700, easing: 'cubic-bezier(.15,.7,.4,1)', fill: 'forwards' }).finished.then(() => p.remove(), () => p.remove());
  }
}

// Mouse wheels jump in steps; glide between them. Trackpads and touch are already smooth, so they are left alone.
let goal = 0, gliding = false;
site.addEventListener('wheel', e => {
  if (calm || e.ctrlKey || e.shiftKey || (e.deltaMode === 0 && (Math.abs(e.deltaY) < 90 || e.deltaX)) || e.target.closest('#preview,textarea')) return;
  e.preventDefault();
  if (!gliding) goal = site.scrollTop;
  goal = Math.max(0, Math.min(site.scrollHeight - site.clientHeight, goal + e.deltaY * (e.deltaMode ? 34 : 1)));
  if (gliding) return;
  gliding = true;
  let last = -1;
  const step = () => { const y = site.scrollTop, d = goal - y; if (Math.abs(d) < 1 || y === last) { gliding = false; return; } last = y; site.scrollTop = y + (Math.abs(d) < 8 ? Math.sign(d) * Math.min(Math.abs(d), 1.5) : d * .16); requestAnimationFrame(step); };
  requestAnimationFrame(step);
}, { passive: false });
