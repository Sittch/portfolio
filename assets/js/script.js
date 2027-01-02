'use strict';

/* ---------- pages (#home, #about, #projects, #editing) ---------- */
const navLinks = document.querySelectorAll('[data-nav-link]');
const pages = document.querySelectorAll('[data-page]');

function show(name) {
  if (name === 'writing') name = 'editing';   // the page's old name, so old links still work
  if (![...pages].some(p => p.dataset.page === name)) name = 'home';
  pages.forEach(p => p.classList.toggle('active', p.dataset.page === name));
  navLinks.forEach(l => {
    const on = l.dataset.navLink === name;
    l.classList.toggle('active', on);
    if (on) l.setAttribute('aria-current', 'page'); else l.removeAttribute('aria-current');
  });
}

show(location.hash.slice(1));
window.addEventListener('hashchange', () => { show(location.hash.slice(1)); window.scrollTo(0, 0); });
// Choosing the page you're already on goes back to its top.
document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', () => {
  if (a.hash === location.hash) window.scrollTo(0, 0);
}));

/* ---------- header ----------
   Scrolling down: the name slides over and its initials become the logo (a short timed animation).
   Scrolling back to the top: the name simply scrolls in from above while the logo and icons grow.
   With reduced motion on, scrolling down is the same thing in reverse: the name scrolls out with the page. */
(() => {
  const DURATION = 1000;
  const header = document.getElementById('site-header');
  const bar = header.querySelector('.bar');
  const logo = header.querySelector('.logo svg');
  const name = header.querySelector('.name');
  const [bigM, bigA] = name.querySelectorAll('.big');
  const [restM, restA] = name.querySelectorAll('.rest');
  const flight = header.querySelector('.flight');
  const [barPath, aPath, mPath, legL, legR] = flight.querySelectorAll('path');
  const sweep = flight.querySelector('linearGradient');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  // The logo's strokes, in the same coordinates as its SVG (viewBox 28 28 344 344).
  const LOGO = {
    m: [[66, 350], [134.3, 196], [200, 350], [265.7, 196], [334, 350]],
    a: [[66, 350], [200, 50], [334, 350]],
    bar: [[134.3, 196], [200, 350], [265.7, 196]],     // the A's crossbar bends into the M's middle
  };
  const TEXT = [243, 239, 245], CORAL = [240, 140, 122], SKY = [127, 180, 236];

  const mix = (a, b, t) => a + (b - a) * t;
  const ramp = (t, from, to) => Math.min(1, Math.max(0, (t - from) / (to - from)));
  const ease = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const rgb = (a, b, t) => `rgb(${a.map((v, i) => Math.round(mix(v, b[i], t))).join(' ')})`;
  const line = pts => 'M' + pts.map(p => p.map(v => v.toFixed(2)).join(' ')).join('L');
  const rootPx = v => parseFloat(getComputedStyle(document.documentElement).getPropertyValue(v));

  let mode = 'open';                          // open, flying, folded, or linked (following the scroll)
  let t = 0;                                  // progress of the flight
  let fold = 0;                               // 0 = full header, 1 = folded
  let range = 0;                              // how far the header shrinks, so it unfolds in step with the page
  let start = null, frame = 0, last = 0;

  function measure() {                        // where the letters sit when the header is full height
    const box = bar.getBoundingClientRect(), css = getComputedStyle(name);
    const ctx = document.createElement('canvas').getContext('2d');
    ctx.font = `${css.fontWeight} ${css.fontSize} ${css.fontFamily}`;
    const stroke = parseFloat(css.fontSize) * 0.15;
    const glyph = el => {                     // the letter's inked area, inset by half a stroke
      const m = ctx.measureText(el.textContent), r = el.getBoundingClientRect();
      const lead = (r.height - m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2;
      const base = r.top - box.top + lead + m.fontBoundingBoxAscent;
      return {
        l: r.left - box.left - m.actualBoundingBoxLeft + stroke / 2,
        r: r.left - box.left + m.actualBoundingBoxRight - stroke / 2,
        t: base - m.actualBoundingBoxAscent + stroke / 2, b: base - stroke / 2,
      };
    };
    const M = glyph(bigM), A = glyph(bigA), mid = g => (g.l + g.r) / 2;
    const crossY = mix(A.t, A.b, 0.7), inset = (A.r - A.l) * 0.15;
    start = {
      stroke,
      m: [[M.l, M.b], [M.l, M.t], [mid(M), mix(M.t, M.b, 0.85)], [M.r, M.t], [M.r, M.b]],
      a: [[A.l, A.b], [mid(A), A.t], [A.r, A.b]],
      bar: [[A.l + inset, crossY], [mid(A), crossY], [A.r - inset, crossY]],
    };
    // Fold the header for a moment to read exactly where the real logo will sit, so the landing lines up.
    header.style.setProperty('--p', 1);
    const end = logo.getBoundingClientRect();
    start.logo = { x: end.left - box.left, y: end.top - box.top, scale: end.width / 344 };
    header.style.setProperty('--p', fold);
  }

  // At rest, or following the scroll: the name rides in and out past the top edge like page text.
  function drawStill() {
    header.style.setProperty('--p', fold);
    [bigM, bigA, restM, restA].forEach(s => { s.style.opacity = s.style.transform = ''; });
    logo.style.opacity = flight.style.opacity = '';
    flight.style.visibility = 'hidden';
    name.style.visibility = fold === 1 ? 'hidden' : '';
    name.style.translate = fold ? `0 ${-fold * (name.offsetTop + name.offsetHeight)}px` : '';
  }

  function drawFlight() {
    // The letters leave sideways, the header folds up behind them, then purple climbs the shared legs.
    const across = ease(ramp(t, 0, 0.55));
    fold = ease(ramp(t, 0.2, 0.65));
    header.style.setProperty('--p', fold);
    flight.style.visibility = 'visible';

    const { x: left, y: top, scale } = start.logo;
    const place = ([x, y]) => [left + (x - 28) * scale, top + (y - 28) * scale];
    const width = mix(start.stroke, 40 * scale, across).toFixed(2);
    const edge = {};                          // each letter's right side, for its neighbors to follow
    let legs;
    [['m', mPath, SKY], ['a', aPath, CORAL], ['bar', barPath, SKY]].forEach(([key, path, color]) => {
      const pts = start[key].map((p, i) => {
        const q = place(LOGO[key][i]);
        return [mix(p[0], q[0], across), mix(p[1], q[1], across)];
      });
      if (key === 'm') legs = pts;
      edge[key] = pts[pts.length - 1][0] - start[key][pts.length - 1][0];
      path.setAttribute('d', line(pts));
      path.setAttribute('stroke', rgb(TEXT, color, ramp(across, 0.05, 0.75)));
      path.setAttribute('stroke-width', width);
    });

    // The purple is a soft-edged gradient that rises from the feet to where the letters join.
    const [foot, hip] = legs, purple = ramp(t, 0.4, 0.88), reach = (foot[1] - hip[1]) * 1.3;
    const front = mix(foot[1] + 20 * scale, hip[1] - 20 * scale - reach, purple);
    legL.setAttribute('d', line(legs.slice(0, 2)));
    legR.setAttribute('d', line(legs.slice(3)));
    legL.setAttribute('stroke-width', width);
    legR.setAttribute('stroke-width', width);
    sweep.setAttribute('y1', front + reach);
    sweep.setAttribute('y2', front);

    // Once purple covers the legs, clear away what's under them, leaving the same strokes as the real logo.
    if (purple === 1) aPath.setAttribute('d', line([LOGO.m[1], LOGO.a[1], LOGO.m[3]].map(place)));
    mPath.style.opacity = 1 - ramp(t, 0.88, 1);

    // Lettering swaps for the drawn strokes at the start.
    const drawn = ramp(t, 0, 0.08);
    bigM.style.opacity = bigA.style.opacity = 1 - drawn;
    flight.style.opacity = drawn;
    logo.style.opacity = 1 - ramp(t, 0, 0.3);
    [[restM, edge.m], [restA, edge.a]].forEach(([el, dx]) => {
      el.style.transform = `translateX(${dx}px) scaleX(${1 - across})`;
      el.style.opacity = 1 - ramp(across, 0, 0.45);
    });
  }

  // The finished drawing stays on as the logo. Swapping in the real one here could shift it by a fraction of
  // a pixel; drawStill() does that later, when the header is already moving.
  function land() {
    mode = 'folded'; t = 1;
    drawFlight();
    name.style.visibility = 'hidden';
    [bigM, bigA, restM, restA].forEach(s => { s.style.opacity = s.style.transform = ''; });
  }

  function choose() {                         // what the current scroll position calls for
    if (mode === 'open' && calm.matches) {
      if (scrollY > 0) mode = 'linked';
    } else if (mode === 'open' && scrollY > range + 12) {
      mode = 'flying'; t = 0; measure();
    } else if (mode === 'folded' && scrollY < range) mode = 'linked';
  }

  function step(now) {
    const dt = Math.min(now - last, 40); last = now;
    if (mode === 'flying') {
      t = Math.min(1, t + dt / DURATION * (scrollY < range ? 3 : 1));   // hurry if already back at the top
      if (t < 1) drawFlight(); else land();
    } else if (mode === 'linked') {
      const aim = ramp(scrollY, 0, range), gap = aim - fold;
      fold = calm.matches || Math.abs(gap) < 0.004 ? aim : fold + gap * (1 - Math.exp(-dt / 110));
      if (fold === 0) mode = 'open'; else if (fold === 1) mode = 'folded';
      drawStill();
      if (fold === aim && mode === 'linked') { frame = 0; return; }     // resting part-way: wait for a scroll
    }
    choose();
    frame = mode === 'flying' || mode === 'linked' ? requestAnimationFrame(step) : 0;
  }

  function update() {
    if (frame) return;
    choose();
    if (mode === 'flying' || mode === 'linked') { last = performance.now(); frame = requestAnimationFrame(step); }
  }

  const size = () => { range = rootPx('--head') - rootPx('--head-small'); };
  size();
  addEventListener('scroll', update, { passive: true });
  // Phones also fire resize when the address bar slides away mid-scroll. Only a new width moves the header.
  let width = innerWidth;
  addEventListener('resize', () => {
    if (innerWidth === width) return;
    width = innerWidth;
    size();
    if (mode === 'flying' || mode === 'folded') { mode = 'folded'; fold = 1; drawStill(); }
    update();
  });
  if (scrollY > range) { mode = 'folded'; fold = 1; drawStill(); }      // reloaded part-way down
  else update();
})();
