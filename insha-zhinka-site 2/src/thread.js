<script>
{
const $ = (id) => document.getElementById(id);
const root = $('dw'), docEl = document.documentElement;
const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
const NS = 'http://www.w3.org/2000/svg';
const f = (v) => (Math.round(v * 100) / 100).toString();
const pt = (x, y, r) => (r ? { x, y, r } : { x, y });

/* ================= LOADER: the sign draws itself ================= */
function runLoader() {
  return new Promise((res) => {
    const L = $('loader');
    const heroZoom = () => { const im = document.querySelector('#slides img.on'); if (im && !reduce) im.classList.add('zin'); };
    if (reduce || !L) { if (L) L.remove(); heroZoom(); res(); return; }
    const ps = [...L.querySelectorAll('.ld-path')], pen = $('ldpen'), dot = $('lddot');
    const lens = ps.map((p) => p.getTotalLength());
    ps.forEach((p, i) => { p.style.strokeDasharray = lens[i] + ' ' + lens[i]; p.style.strokeDashoffset = lens[i]; p.style.opacity = 1; });
    /* every stroke of the sign draws at once, start to finish together */
    const pens = ps.map((_, i) => { if (!i) return pen; const c = pen.cloneNode(); pen.parentNode.appendChild(c); return c; });
    const dur = Math.max(900, Math.max(...lens) / 0.45);
    let t0 = null;
    const step = (t) => {
      if (t0 === null) t0 = t;
      const k = Math.min(1, (t - t0) / dur), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      ps.forEach((p, i) => {
        p.style.strokeDashoffset = lens[i] * (1 - e);
        const q = p.getPointAtLength(lens[i] * e);
        pens[i].setAttribute('cx', q.x); pens[i].setAttribute('cy', q.y); pens[i].style.opacity = k < 1 ? 1 : 0;
      });
      if (k >= 1) {
        dot.classList.add('on');
        setTimeout(() => { L.classList.add('out'); heroZoom(); res(); setTimeout(() => L.remove(), 1000); }, 560);
        return;
      }
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
}

/* ================= HERO THREAD: weaves through the headline ================= */
let heroDone = false, heroEnd = null;
function rel(el, box) { const b = el.getBoundingClientRect(); return { l: b.left - box.left, t: b.top - box.top, r: b.right - box.left, b: b.bottom - box.top, w: b.width, h: b.height }; }
function squiggle(P, Q, n, amp) {
  const dx = Q.x - P.x, dy = Q.y - P.y, len = Math.hypot(dx, dy) || 1, nx = -dy / len, ny = dx / len;
  let d = '';
  for (let k = 1; k <= n; k++) {
    const s = k / n, sm = (k - 0.5) / n, side = k % 2 ? 1 : -1;
    const cx = P.x + dx * sm + nx * amp * side, cy = P.y + dy * sm + ny * amp * side;
    d += ' Q' + f(cx) + ' ' + f(cy) + ' ' + f(P.x + dx * s) + ' ' + f(P.y + dy * s);
  }
  return d;
}

/* polyline with soft fillets: straight runs, every turn is a smooth curve — never a sharp corner */
function rounded(P, Rdef) {
  const Q = [];
  P.forEach((p) => { const l = Q[Q.length - 1]; if (!l || Math.hypot(p.x - l.x, p.y - l.y) > 1) Q.push(p); });
  let d = 'M' + f(Q[0].x) + ' ' + f(Q[0].y);
  for (let i = 1; i < Q.length; i++) {
    const a = Q[i - 1], b = Q[i], c = Q[i + 1];
    if (!c) { d += ' L' + f(b.x) + ' ' + f(b.y); break; }
    const l1 = Math.hypot(b.x - a.x, b.y - a.y), l2 = Math.hypot(c.x - b.x, c.y - b.y);
    const u = pt((b.x - a.x) / l1, (b.y - a.y) / l1), w = pt((c.x - b.x) / l2, (c.y - b.y) / l2);
    const lim = Q.length === 3 ? 1 : 0.5, R = Math.min(b.r || Rdef, l1 * lim, l2 * lim), A = pt(b.x - u.x * R, b.y - u.y * R), B = pt(b.x + w.x * R, b.y + w.y * R);
    d += ' L' + f(A.x) + ' ' + f(A.y) + ' C' + f(b.x - u.x * R * 0.45) + ' ' + f(b.y - u.y * R * 0.45) + ' ' + f(b.x + w.x * R * 0.45) + ' ' + f(b.y + w.y * R * 0.45) + ' ' + f(B.x) + ' ' + f(B.y);
  }
  return d;
}
const tail = (d) => d.replace(/^M[^LC]*/, '');
const RC = 28; /* one corner radius for every turn — the rounded-rectangle corner around the hero message */
function heroRoute() {
  const hero = $('hero'), hb = hero.getBoundingClientRect();
  const L = [...hero.querySelectorAll('.hli')].map((e) => rel(e, hb));
  const cta = rel($('heroCta'), hb);
  const pad = 22, rl = Math.min(...L.map((b) => b.l)) - pad, rr = Math.max(...L.map((b) => b.r)) + pad, rt = Math.min(...L.map((b) => b.t)) - pad * 0.8, rbm = Math.max(...L.map((b) => b.b)) + pad * 0.8;
  if (!document.querySelector('.side').offsetParent) {
    const gx = hb.width - 10, J = pt(gx, hb.height + 2);
    return { side: false, J, hb, rt, d: 'M' + f(gx) + ' 0 L' + f(gx) + ' ' + f(J.y) };
  }
  /* two freehand loops round the message, wound clockwise from the top: drawn like the tangle at the end, not a box */
  const tl = Math.min(...L.map((b) => b.l)), tr = Math.max(...L.map((b) => b.r)), tt = Math.min(...L.map((b) => b.t)), tb = Math.max(...L.map((b) => b.b));
  const cx = (tl + tr) / 2, cy = (tt + tb) / 2, n = 2.8, A = (tr - tl) / 2 * 1.28 + 18, B = (tb - tt) / 2 * 1.34 + 24;
  const sp = (v) => Math.sign(v) * Math.pow(Math.abs(v), 2 / n);
  const loop = [], TURNS = 2, STEP = 6;
  for (let a = 0; a <= 360 * TURNS; a += STEP) {
    const t = a / (360 * TURNS), th = (a - 90) * Math.PI / 180;
    const s = 1 + 0.075 * t + 0.03 * Math.sin(2 * th + 0.7) * Math.sin(t * Math.PI) + 0.015 * Math.sin(5 * th + 1.3) * Math.sin(t * Math.PI);
    loop.push(pt(cx + 7 * t + A * s * sp(Math.cos(th)), cy - 3 * t + B * s * sp(Math.sin(th))));
  }
  const y0 = loop[0].y;
  const right = Math.max(...loop.map((p) => p.x));
  /* leave the loops along the top, then one big quarter circle down beside the donate block */
  const exitX = Math.max(tr + 14, Math.min(right + 90, cta.l - 30));
  const last = loop[loop.length - 1], yE = last.y, xE = last.x;
  const J0y = Math.max(cta.t + 40, Math.max(...loop.map((p) => p.y)) + 30);
  const Rr = Math.max(RC, Math.min(exitX - xE - 40, J0y - yE - 10));
  const J = pt(exitX, Math.max(J0y, yE + Rr));
  const P = [pt(loop[0].x - 60, y0), ...loop, pt(xE + 40, yE)];
  const d = 'M0 ' + f(y0) + ' L' + f(loop[0].x) + ' ' + f(y0) + crPath(P, 1, 1)
    + ' L' + f(exitX - Rr) + ' ' + f(yE) + ' A' + f(Rr) + ' ' + f(Rr) + ' 0 0 1 ' + f(exitX) + ' ' + f(yE + Rr) + ' L' + f(J.x) + ' ' + f(J.y);
  /* where each loop ends along the path, so every loop can be drawn with its own ease-in-out */
  const cut = (n) => 'M0 ' + f(y0) + ' L' + f(loop[0].x) + ' ' + f(y0) + crPath(P.slice(0, n + 2), 1, 1);
  const per = 360 / STEP;
  return { side: true, J, hb, rt: y0, d, marks: [cut(1), cut(1 + per), cut(1 + 2 * per)] };
}
/* the sidebar leg lives in the sticky column, so it is rebuilt against the live position of the hero — it never slides off the dot */
const sideSvg = $('sideT');
let sideLeg = null, heroRt = 0;
const SGAP = 26; /* the turn sits this far above the menu's top rule */
/* the line starts under the «Ж» of the logo (logo viewBox 600×369, Ж spans x 179–303, baseline 275) */
function zhStart(sb) {
  const lg = document.querySelector('.side .logo-svg').getBoundingClientRect(), k = lg.width / 600;
  return pt(lg.left + 241 * k - sb.left, lg.top + 275 * k + 10 - sb.top);
}
function sidePath() {
  const side = document.querySelector('.side');
  if (!sideSvg || !side.offsetParent) return null;
  const sb = side.getBoundingClientRect(), hb = $('hero').getBoundingClientRect();
  const S = zhStart(sb), nav = side.querySelector('.hlist').getBoundingClientRect();
  const Y = nav.top - sb.top - SGAP, yv = hb.top + heroRt - sb.top;
  sideSvg.setAttribute('viewBox', '0 0 ' + f(sb.width) + ' ' + f(sb.height));
  /* attached while the menu rides up with the message; once the menu docks under the logo the leg lets go */
  if (yv < Y - 2 || yv - S.y < RC * 2) return { d: '' };
  /* one generous quarter circle from the drop into the run towards the message */
  const Rq = Math.max(RC, Math.min(yv - S.y - 16, sb.width + 2 - S.x)); /* the widest quarter circle the column allows */
  return { d: rounded([S, pt(S.x, yv, Rq), pt(sb.width + 2, yv)], RC) };
}
function updateSide() {
  if (!sideLeg || !sideLeg.done) return;
  const S = sidePath(); if (S) sideLeg.path.setAttribute('d', S.d);
}
/* lift the message so the top of its frame sits level with the turn above the menu */
function alignHero() {
  const side = document.querySelector('.side'), h1 = document.querySelector('#hero .h1');
  if (!h1) return;
  const hero = $('hero');
  hero.classList.add('measuring'); /* measure the lines where they will rest, not mid-reveal */
  h1.style.marginBottom = '';
  if (!side.offsetParent) { hero.classList.remove('measuring'); return; }
  navProgress(true);
  const nav = side.querySelector('.hlist').getBoundingClientRect();
  const want = nav.top - SGAP; /* hero starts at the top of the page, so at scroll 0 its top is 0 */
  const R0 = heroRoute(), mb = parseFloat(getComputedStyle(h1).marginBottom) || 0;
  h1.style.marginBottom = Math.max(24, mb + (R0.rt - want)) + 'px';
  hero.classList.remove('measuring');
}
function drawHero(instant) {
  alignHero();
  const R = heroRoute(); heroRt = R.rt;
  const back = $('htb'), front = $('htf');
  [back, front].forEach((s) => { s.innerHTML = ''; s.setAttribute('viewBox', '0 0 ' + f(R.hb.width) + ' ' + f(R.hb.height)); });
  const mk = (svg, tag, attrs) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); svg.appendChild(e); return e; };
  const path = mk(front, 'path', { class: 'ht-path', d: R.d });
  const len = path.getTotalLength();
  const head = mk(front, 'circle', { class: 'ht-head', r: 4 });
  let sp = null, slen = 0, shead = null;
  if (sideSvg) {
    sideSvg.innerHTML = '';
    const S = R.side ? sidePath() : null;
    if (S) {
      sp = mk(sideSvg, 'path', { class: 'ht-path', d: S.d }); slen = S.d ? sp.getTotalLength() : 0;
      shead = mk(sideSvg, 'circle', { class: 'ht-head', r: 4 });
      sideLeg = { path: sp, done: !!instant || reduce };
    }
  }
  heroEnd = { x: R.J.x, y: R.J.y };
  const finish = () => { head.style.opacity = 0; if (shead) shead.style.opacity = 0; if (sideLeg) { sideLeg.done = true; updateSide(); } if (!heroDone) { heroDone = true; build(); } };
  if (instant || reduce) { finish(); return; }
  path.style.strokeDasharray = len + ' ' + len; path.style.strokeDashoffset = len;
  if (sp) { sp.style.strokeDasharray = slen + ' ' + slen; sp.style.strokeDashoffset = slen; }
  const total = slen + len, t0 = performance.now(), dur = total / 2.25; /* three times quicker */
  /* speeds up into the loops, then eases off smoothly on the way out — same speed at the hand-over, no jolt */
  let b = total;
  if (R.marks) { path.setAttribute('d', R.marks[2]); b = Math.min(total, slen + path.getTotalLength()); path.setAttribute('d', R.d); }
  const p = 2.1, q = 2.2, kb = b >= total ? 1 : (p * b) / (p * b + q * (total - b));
  const at_ = (k) => k <= kb ? b * Math.pow(k / kb, p) : b + (total - b) * (1 - Math.pow(1 - (k - kb) / (1 - kb), q));
  const step = (t) => {
    const k = Math.min(1, (t - t0) / dur), at = at_(k);
    if (sp) {
      const a = Math.min(slen, at); sp.style.strokeDashoffset = slen - a;
      if (at < slen) { const q = sp.getPointAtLength(a); shead.setAttribute('cx', q.x); shead.setAttribute('cy', q.y); shead.style.opacity = 1; } else shead.style.opacity = 0;
    }
    const b = Math.max(0, at - slen); path.style.strokeDashoffset = len - b;
    if (at > slen) { const q = path.getPointAtLength(b); head.setAttribute('cx', q.x); head.setAttribute('cy', q.y); head.style.opacity = 1; }
    if (k < 1) requestAnimationFrame(step); else { path.style.strokeDasharray = 'none'; if (sp) sp.style.strokeDasharray = 'none'; finish(); }
  };
  requestAnimationFrame(step);
}

/* ================= PAGE THREAD: one path, scroll drives it ================= */
const tl = $('tl'), main = $('tmain'), branch = $('tbranch'), head = $('thead'), ring = $('tring'), head2 = $('thead2'), ring2 = $('tring2');
const measure = document.createElementNS(NS, 'path');
let tot = 0, sl = [], cut = 0, br = null, loop = null, reach = [], stillT = 0, startY = 0;
const R18 = 18;
/* the tangle is wound counter-clockwise: it is entered at the lower left heading right, then right side up, top leftwards, left side down */
/* a loose tangle of big overlapping loops, drawn by hand: entered at the lower left heading right and wound counter-clockwise */
const KN = [[0.22, 0.8], [0.5, 0.86], [0.8, 0.74], [0.95, 0.48], [0.88, 0.22], [0.62, 0.12], [0.36, 0.3], [0.2, 0.55], [0.26, 0.8],
  [0.45, 0.94], [0.78, 0.96], [0.93, 0.8], [0.8, 0.52], [0.5, 0.32], [0.24, 0.18], [0.06, 0.32], [0.08, 0.56], [0.35, 0.63],
  [0.66, 0.5], [0.82, 0.3], [0.7, 0.06], [0.44, 0.04], [0.3, 0.2], [0.4, 0.46], [0.62, 0.72], [0.6, 0.94]];
let knot = null;
function crPath(P, t, from) {
  let d = '';
  for (let i = from || 0; i < P.length - 1; i++) {
    const p0 = P[i - 1] || P[i], p1 = P[i], p2 = P[i + 1], p3 = P[i + 2] || p2;
    d += ' C' + f(p1.x + (p2.x - p0.x) * t / 6) + ' ' + f(p1.y + (p2.y - p0.y) * t / 6) + ' ' + f(p2.x - (p3.x - p1.x) * t / 6) + ' ' + f(p2.y - (p3.y - p1.y) * t / 6) + ' ' + f(p2.x) + ' ' + f(p2.y);
  }
  return d;
}
function knotD() {
  const k = knot, m = k.mix, e = m < .5 ? 4 * m * m * m : 1 - Math.pow(-2 * m + 2, 3) / 2;
  const P = k.tang.map((p, i) => pt(p.x + (k.flat[i].x - p.x) * e, p.y + (k.flat[i].y - p.y) * e));
  P.push(pt(k.Z.x + k.off.x, k.Z.y + k.off.y));
  P.unshift(pt(P[0].x - 90, P[0].y)); /* arrives from the left, heading right */
  return k.prefix + crPath(P, 1.6 - e * 0.6, 1);
}

function seg(p, q, m, rx, dir, nextM) {
  // returns { d, dir } — every join keeps the previous tangent, so the line never breaks into a sharp corner
  const r = R18, dx = q.x - p.x, dy = q.y - p.y, s = dx < 0 ? -1 : 1;
  let d = '', P = p;
  const horiz = dir && Math.abs(dir.x) > 0.7, vert = !dir || Math.abs(dir.y) > 0.7;
  if (m === 'h') {
    if (vert && Math.abs(dx) > 2 * r) { d += ' A' + r + ' ' + r + ' 0 0 ' + (s > 0 ? 0 : 1) + ' ' + f(p.x + s * r) + ' ' + f(p.y + r); P = pt(p.x + s * r, p.y + r); }
    d += ' L' + f(q.x) + ' ' + f(P.y);
    return { d, dir: pt(s, 0), end: pt(q.x, P.y) };
  }
  if (m === 'ortho') {
    if (horiz) { const hs = dir.x > 0 ? 1 : -1; d += ' A' + r + ' ' + r + ' 0 0 ' + (hs > 0 ? 1 : 0) + ' ' + f(p.x + hs * r) + ' ' + f(p.y + r); P = pt(p.x + hs * r, p.y + r); }
    const ddx = q.x - P.x, ss = ddx < 0 ? -1 : 1, ax = Math.abs(ddx);
    if (ax < 1) return { d: d + ' L' + f(q.x) + ' ' + f(q.y), dir: pt(0, 1), end: q };
    const rr = Math.min(r, ax / 2, Math.abs(q.y - P.y) / 2), my = Math.max(P.y + rr, q.y - 48);
    d += ' L' + f(P.x) + ' ' + f(my - rr) +
      ' A' + rr + ' ' + rr + ' 0 0 ' + (ss > 0 ? 0 : 1) + ' ' + f(P.x + ss * rr) + ' ' + f(my) +
      ' L' + f(q.x - ss * rr) + ' ' + f(my) +
      ' A' + rr + ' ' + rr + ' 0 0 ' + (ss > 0 ? 1 : 0) + ' ' + f(q.x) + ' ' + f(my + rr) +
      ' L' + f(q.x) + ' ' + f(q.y);
    return { d, dir: pt(0, 1), end: q };
  }
  if (m === 'split') return { d: ' A' + f(rx) + ' ' + f(dy / 2) + ' 0 0 1 ' + f(q.x) + ' ' + f(q.y), dir: pt(-1, 0), end: q };
  // soft S-curve: leaves along the previous tangent, arrives vertically (or horizontally into a fork)
  const k = Math.max(60, Math.abs(dy) * 0.5);
  const c1 = dir ? pt(p.x + dir.x * k, p.y + dir.y * k) : pt(p.x, p.y + k);
  const c2 = nextM === 'split' ? pt(q.x - Math.max(80, Math.min(240, Math.abs(dx) * 0.6 + 80)), q.y) : pt(q.x, q.y - k);
  return { d: ' C' + f(c1.x) + ' ' + f(c1.y) + ' ' + f(c2.x) + ' ' + f(c2.y) + ' ' + f(q.x) + ' ' + f(q.y), dir: nextM === 'split' ? pt(1, 0) : pt(0, 1), end: q };
}
function layoutCap() {
  const cap = $('cap'); if (!cap) return 0;
  if (!$('capEnd').offsetParent) { cap.style.height = ''; return 0; }
  const W = cap.clientWidth, r = Math.round(Math.max(150, Math.min(W * 0.21, 270)));
  cap.style.height = (2 * r) + 'px';
  const cx = Math.round(W * 0.44), ry = r, rx = r;
  $('capEnd').style.left = cx + 'px';
  cap.querySelectorAll('.cap-item').forEach((el) => {
    const th = (+el.dataset.th) * Math.PI / 180, L = el.dataset.side === 'L';
    const x = L ? cx - rx * Math.sin(th) : cx + rx * Math.sin(th), y = ry - ry * Math.cos(th);
    el.style.top = (y - 10) + 'px';
    const h = el.offsetHeight || 60, yb = Math.min(ry, y - 10 + h + 8);
    /* keep the whole label outside the circle: the arc bulges outward lower down */
    const out = rx * Math.sin(Math.acos(Math.max(-1, Math.min(1, (ry - yb) / ry)))) ;
    const gap = L ? Math.max(37, out - rx * Math.sin(th) + 24) : Math.max(37, rx - rx * Math.sin(th) + 30);
    el.style.width = Math.max(140, Math.min(320, (L ? x : W - x) - gap - 16)) + 'px';
    if (L) { el.style.right = (W - x + gap) + 'px'; el.style.left = 'auto'; } else { el.style.left = (x + gap) + 'px'; el.style.right = 'auto'; }
    const nd = el.querySelector('.cap-node'); if (nd) nd.style[L ? 'right' : 'left'] = -(gap + 7) + 'px';
  });
  cap.querySelectorAll('.cap-grp').forEach((el) => {
    if (el.dataset.side === 'L') { el.style.right = (W - cx + 40) + 'px'; el.style.left = 'auto'; } else { el.style.left = (cx + 40) + 'px'; el.style.right = 'auto'; }
  });
  $('capEnd').dataset.rx = rx;
  return rx;
}
function lenOf(d) { measure.setAttribute('d', d); return measure.getTotalLength(); }

function build() {
  if (!heroDone) return;
  const rb = root.getBoundingClientRect(), hb = $('hero').getBoundingClientRect();
  const W = root.offsetWidth, H = root.offsetHeight;
  tl.setAttribute('width', W); tl.setAttribute('height', H); tl.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
  tl.appendChild(measure); measure.style.display = 'none';
  layoutCap();
  const start = pt(hb.left - rb.left + heroEnd.x, hb.top - rb.top + heroEnd.y);
  startY = start.y;
  const pts = [...root.querySelectorAll('[data-t]')].filter((e) => e.offsetParent !== null)
    .sort((a, b) => (+a.dataset.t) - (+b.dataset.t))
    .map((e) => { const b = e.getBoundingClientRect(); return { x: b.left + b.width / 2 - rb.left, y: b.top + b.height / 2 - rb.top, m: e.dataset.m || 'p', o: e.dataset.o || '', rx: +e.dataset.rx || 0 }; });
  const heroB = hb.bottom - rb.top, mob = innerWidth <= 860;
  if (mob) pts.forEach((q) => { q.x = rb.width - 10; });
  let run = [start], d = '', first = true; br = null; loop = null;
  /* every change of direction is a right angle with the rounded-rectangle corner: no diagonals */
  const ortho = (P) => { const Q = [P[0]]; for (let i = 1; i < P.length; i++) { const a = Q[Q.length - 1], b = P[i]; if (Math.abs(a.x - b.x) > 1 && Math.abs(a.y - b.y) > 1) {
        /* a sideways step shorter than two corners reads as a kink: keep the line straight instead */
        if (Math.abs(a.x - b.x) < RC * 2.5 && b.o !== 'h' && i < P.length - 1) { Q.push(pt(a.x, b.y)); continue; }
        Q.push(b.o === 'h' ? pt(b.x, a.y) : pt(a.x, b.y));
      }
      Q.push(b); }
    /* drop points in the middle of a straight run, and spikes where the line would double back on itself */
    for (let i = 1; i < Q.length - 1; i++) { const a = Q[i - 1], b = Q[i], c = Q[i + 1]; if (Math.abs((b.x - a.x) * (c.y - b.y) - (b.y - a.y) * (c.x - b.x)) < 2) { Q.splice(i, 1); i = Math.max(0, i - 2); } }
    return Q; };
  const RQ = 110; /* page turns are generous quarter circles, not rounded-box corners */
  const flush = () => { const rd = rounded(ortho(run), RQ); d += first ? rd : tail(rd); first = false; };
  pts.forEach((q, idx) => {
    if (q.m === 'split') {
      /* a full loop hanging off a vertical run: the line comes down, circles once and carries on down — no fork, no corners */
      const r = q.rx || 200, cx = q.x, cy = q.y - r, X = cx + r, prev = run[run.length - 1];
      run.push(pt(X, prev.y), pt(X, cy));
      flush();
      const s0 = lenOf(d);
      d += ' A' + f(r) + ' ' + f(r) + ' 0 0 1 ' + f(cx - r) + ' ' + f(cy) + ' A' + f(r) + ' ' + f(r) + ' 0 0 1 ' + f(X) + ' ' + f(cy);
      loop = { s0, s1: lenOf(d), yA: cy - r, yB: cy + r };
      run = [pt(X, cy)];
      const nx = pts[idx + 1]; if (nx) run.push(pt(X, nx.y));
      return;
    }
    const lp = run[run.length - 1];
    if (Math.abs(q.x - lp.x) < 40 && q.y < lp.y + 20) return; /* never double back on a vertical run */
    const np = pt(q.x, q.y); if (q.o) np.o = q.o; run.push(np);
  });
  const kb = $('knot').getBoundingClientRect(), ke = $('kend').getBoundingClientRect();
  const E = pt(kb.left - rb.left + KN[0][0] * kb.width, kb.top - rb.top + KN[0][1] * kb.height), Z = pt(ke.left - rb.left, ke.top - rb.top);
  const last = run[run.length - 1];
  /* come down the left side of the page, turn right and run straight into the tangle */
  if (mob) run.push(pt(last.x, kb.top - rb.top - 24), pt(10, kb.top - rb.top - 24), pt(10, E.y), pt(E.x, E.y));
  else run.push(pt(last.x, E.y), pt(E.x, E.y));
  flush();
  const tang = KN.map(([u, v]) => pt(kb.left - rb.left + u * kb.width, kb.top - rb.top + v * kb.height));
  const flat = tang.map((_, i) => { const s = i / tang.length; return pt(E.x + (Z.x - E.x) * s + Math.sin(s * Math.PI) * kb.width * 0.16, E.y + (Z.y - E.y) * s); });
  knot = { prefix: d, tang, flat, Z, mix: knot ? knot.mix : 0, off: { x: 0, y: 0 } };
  main.setAttribute('d', knotD());
  branch.setAttribute('d', br ? br.d : '');
  sample(rb);
}

function sample(rb) {
  tot = main.getTotalLength(); sl = [];
  const N = Math.min(2400, Math.max(300, Math.round(tot / 8)));
  let my = -1e9; const raw = [];
  for (let i = 0; i <= N; i++) { const l = tot * i / N, q = main.getPointAtLength(l); my = Math.max(my, q.y); sl.push([l, my]); raw.push([l, q.x, q.y]); }
  if (loop) {
    /* spread the loop over the scroll through the circle, so it draws itself instead of popping in */
    let A = -1, B = -1;
    raw.forEach(([l, , y], i) => { if (l < loop.s0 && y <= loop.yA + 1) A = i; if (B < 0 && l > loop.s1 && y >= loop.yB) B = i; });
    if (A >= 0 && B > A) for (let i = A + 1; i < B; i++) sl[i][1] = Math.max(sl[i - 1][1], loop.yA + (loop.yB - loop.yA) * (raw[i][0] - raw[A][0]) / (raw[B][0] - raw[A][0]));
  }
  main.style.strokeDasharray = tot + ' ' + tot; main.style.visibility = 'visible';
  if (br) { br.len = branch.getTotalLength(); branch.style.strokeDasharray = br.len + ' ' + br.len; branch.style.visibility = 'visible'; }
  reach = [...root.querySelectorAll('[data-reach]')].map((el) => {
    const b = el.getBoundingClientRect(), x0 = b.left - rb.left - 40, x1 = b.right - rb.left + 40, y0 = b.top - rb.top - 40, y1 = b.bottom - rb.top + 40;
    let L = null;
    for (const [l, x, y] of raw) { if (x >= x0 && x <= x1 && y >= y0 && y <= y1) { L = l; break; } }
    if (L === null) { const ty = b.top - rb.top + 24; const hit = sl.find((s) => s[1] >= ty); L = hit ? hit[0] : tot; }
    return { el, L };
  });
  if (reduce) cut = tot;
}

function placeHead(pathEl, len, h, r) {
  const q = pathEl.getPointAtLength(Math.max(0, len));
  h.setAttribute('cx', f(q.x)); h.setAttribute('cy', f(q.y)); r.setAttribute('cx', f(q.x)); r.setAttribute('cy', f(q.y));
}

const navRows = [...document.querySelectorAll('.side .hlist a')].filter((a) => /^#.+/.test(a.getAttribute('href') || '')).map((a) => ({ a, sec: document.querySelector(a.getAttribute('href')), ld: a.querySelector('.ld') })).filter((r) => r.sec);
const sideNav = document.querySelector('.side .hlist'), sideEl = document.querySelector('.side');
function navProgress(reset) {
  if (sideNav && sideEl.offsetParent) {
    const s = reset ? 0 : Math.max(0, -$('hero').getBoundingClientRect().top);
    const room = sideEl.clientHeight - 36 - (sideNav.offsetTop + sideNav.offsetHeight);
    sideNav.style.transform = 'translateY(' + f(Math.max(0, room - s)) + 'px)';
  }
  const home = sideNav && sideNav.querySelector('[data-home] .ld');
  if (home) { const max = document.documentElement.scrollHeight - window.innerHeight; home.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0).toFixed(4) + ')'; }
  const line = window.innerHeight * 0.35; let act = -1;
  navRows.forEach((r, i) => { const b = r.sec.getBoundingClientRect(); if (b.top <= line && b.bottom > line) act = i; });
  navRows.forEach((r, i) => {
    let p = 0;
    if (i === act) { const b = r.sec.getBoundingClientRect(); p = Math.max(0, Math.min(1, (line - b.top) / b.height)); }
    r.a.classList.toggle('act', i === act);
    r.ld.style.transform = 'scaleX(' + p.toFixed(4) + ')';
  });
}
let lt = 0, barOn = false;
function tick(t) {
  updateSide();
  requestAnimationFrame(tick);
  navProgress();
  const dt = Math.min(50, t - (lt || t)); lt = t;
  const hero = $('hero');
  const show = hero.getBoundingClientRect().bottom < 0;
  if (show !== barOn) { barOn = show; $('bar').classList.toggle('show', show); }
  if (!heroDone || !sl.length) return;
  const rb = root.getBoundingClientRect(), vh = window.innerHeight, target = Math.min(startY, vh * 0.72) - rb.top;
  let L;
  if (reduce || rb.bottom <= vh + 2) L = tot;
  else if (target <= sl[0][1]) L = 0;
  else if (target >= sl[sl.length - 1][1]) L = tot;
  else { let lo = 0, hi = sl.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (sl[m][1] < target) lo = m + 1; else hi = m; } L = sl[lo][0]; }
  cut += (L - cut) * Math.min(1, dt / 140);
  const moving = Math.abs(L - cut) > 1.5;
  if (moving) { stillT = t; docEl.setAttribute('data-moving', ''); } else if (t - stillT > 120) docEl.removeAttribute('data-moving');
  main.style.strokeDashoffset = f(tot - cut);
  const atEnd = cut >= tot - 3;
  $('kend').classList.toggle('on', atEnd);
  const on = cut > 2 && !atEnd;
  head.style.opacity = on ? 1 : 0; ring.style.opacity = on ? 1 : 0;
  if (on) placeHead(main, cut, head, ring);
  if (br) {
    const k = Math.max(0, Math.min(1, (cut - br.s0) / (br.s1 - br.s0)));
    branch.style.strokeDashoffset = f(br.len * (1 - k));
    const vis = k > 0.002;
    head2.style.opacity = vis ? 1 : 0; ring2.style.opacity = vis ? 1 : 0;
    if (vis) placeHead(branch, br.len * k, head2, ring2);
  }
  for (const r of reach) if (!r.done && cut >= r.L - 1) { r.done = true; r.el.classList.add('reached'); onReach(r.el); }
}

/* ================= reactions ================= */
const fmt = (n, suf) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + (suf || '');
function countUp(el) {
  const to = +el.dataset.count, suf = el.dataset.suf, t0 = performance.now();
  const step = (t) => { const p = Math.min(1, (t - t0) / 1400), k = 1 - Math.pow(1 - p, 3); el.textContent = fmt(to * k, suf); if (p < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
function onReach(el) {
  const ic = el.querySelectorAll('.icos svg'), step = Math.min(30, 1500 / Math.max(1, ic.length));
  ic.forEach((s, i) => { s.style.transitionDelay = (i * step) + 'ms'; });
  el.querySelectorAll('[data-count]').forEach(countUp);
  if (el.closest('#netsec')) { $('nl').classList.add('on'); $('ml').classList.add('on'); }
}
if (!reduce) root.querySelectorAll('[data-count]').forEach((n) => { n.textContent = fmt(0, n.dataset.suf); });

/* cursor: red dot, grows with a label over links */
if (window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches && !reduce) {
  const cur = $('cur');
  window.addEventListener('mousemove', (e) => {
    cur.style.transform = 'translate(' + e.clientX + 'px,' + e.clientY + 'px)'; cur.style.opacity = 1;
    if (!root.classList.contains('cur-on')) root.classList.add('cur-on');
  }, { passive: true });
  window.addEventListener('mouseover', (e) => {
    const a = e.target.closest && e.target.closest('a, button');
    const label = a ? (a.dataset.cursor || (a.classList.contains('pol') || a.classList.contains('ncard') || a.classList.contains('dcard') || a.classList.contains('off') ? 'Відкрити' : '')) : '';
    cur.classList.toggle('big', !!label); cur.dataset.label = label;
  }, { passive: true });
  document.addEventListener('mouseleave', () => { cur.style.opacity = 0; });
}

/* slider, language, menu, form */
let slide = 0;
const track = $('sltrack'), slc = $('slc'), dots = root.querySelectorAll('[data-go]');
const go = (n) => { slide = (n + 3) % 3; track.style.transform = 'translateX(' + (-100 * slide) + '%)'; slc.textContent = '0' + (slide + 1); dots.forEach((b) => b.classList.toggle('on', +b.dataset.go === slide)); };
/* phone: a direction opens on tap */
root.querySelectorAll('.cap-item').forEach((a) => a.addEventListener('click', (e) => {
  if (!matchMedia('(max-width:860px)').matches) return;
  e.preventDefault(); const o = !a.classList.contains('open'); a.classList.toggle('open', o); a.setAttribute('aria-expanded', String(o));
}));
/* phone: news one at a time, arrows underneath */
(() => {
  const g = root.querySelector('.ngrid'), cnt = $('ncount'); if (!g) return;
  const cards = [...g.querySelectorAll('.ncard')], n = cards.length;
  const cur = () => Math.round(g.scrollLeft / Math.max(1, g.clientWidth));
  const show = () => { if (cnt) cnt.textContent = '0' + (cur() + 1) + ' / 0' + n; };
  root.querySelectorAll('[data-nstep]').forEach((b) => b.addEventListener('click', () => {
    const i = (cur() + (+b.dataset.nstep) + n) % n;
    g.scrollTo({ left: i * g.clientWidth, behavior: reduce ? 'auto' : 'smooth' });
  }));
  g.addEventListener('scroll', show, { passive: true }); show();
})();
/* swipe the stories on touch screens */
(() => {
  const v = root.querySelector('.sl-view'); if (!v) return;
  let sx = null, sy = 0;
  v.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  v.addEventListener('touchend', (e) => {
    if (sx === null) return;
    const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; sx = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) go(slide + (dx < 0 ? 1 : -1));
  }, { passive: true });
})();
dots.forEach((b) => b.addEventListener('click', () => go(+b.dataset.go)));
root.querySelectorAll('[data-step]').forEach((b) => b.addEventListener('click', () => go(slide + (+b.dataset.step))));
/* one button: it always names the language you can switch to */
let langNow = 'uk';
root.querySelectorAll('[data-lang-sw]').forEach((b) => b.addEventListener('click', () => {
  langNow = langNow === 'uk' ? 'en' : 'uk';
  root.querySelectorAll('[data-lang-sw]').forEach((x) => { const toEn = langNow === 'uk'; x.textContent = toEn ? 'Eng' : 'Укр'; x.lang = toEn ? 'en' : 'uk'; x.setAttribute('aria-label', toEn ? 'Switch to English' : 'Перейти українською'); });
}));
const burger = $('burger'), mnav = $('mnav');
burger.addEventListener('click', () => { const open = mnav.hidden; mnav.hidden = !open; burger.setAttribute('aria-expanded', String(open)); });
$('subf').addEventListener('submit', (e) => { e.preventDefault(); e.target.querySelector('button').textContent = 'Дякуємо!'; });

/* finale: pull the thread → it untangles → join dialog */
const grip = $('grip'), hint = $('hint'), dlg = $('dlg'), kend = $('kend');
let drag = null, busy = false;
const setD = () => { main.setAttribute('d', knotD()); main.style.strokeDasharray = 'none'; };
const setOff = (x, y) => { knot.off = { x, y }; kend.style.setProperty('--gx', f(x) + 'px'); kend.style.setProperty('--gy', f(y) + 'px'); grip.style.setProperty('--gx', f(x) + 'px'); grip.style.setProperty('--gy', f(y) + 'px'); setD(); };
function animate(dur, fn, done) { const t0 = performance.now(); const st = (t) => { const k = Math.min(1, (t - t0) / dur); fn(k); if (k < 1) requestAnimationFrame(st); else if (done) done(); }; requestAnimationFrame(st); }
function resample() { sample(root.getBoundingClientRect()); cut = tot; }
function openDlg() {
  if (!dlg.open) { $('dlgf').hidden = false; $('dlgok').hidden = true; dlg.showModal(); setTimeout(() => $('f-name').focus(), 60); }
}
function release() {
  if (busy || !knot) return;
  if (knot.mix >= 1) { openDlg(); return; }
  busy = true; hint.textContent = 'Розплутується…'; hint.classList.add('busy');
  const ox = knot.off.x, oy = knot.off.y, m0 = knot.mix;
  animate(reduce ? 1 : 1150, (k) => { const s = 1 - k; knot.mix = m0 + (1 - m0) * k; setOff(ox * s, oy * s); }, () => {
    resample();
    setTimeout(() => { hint.textContent = 'Потягни, щоб розплутати'; hint.classList.remove('busy'); busy = false; openDlg(); }, 220);
  });
}
grip.addEventListener('pointerdown', (e) => { if (busy) return; drag = { x: e.clientX, y: e.clientY, moved: 0 }; grip.setPointerCapture(e.pointerId); grip.classList.add('drag'); });
grip.addEventListener('pointermove', (e) => {
  if (!drag || busy) return;
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y, dist = Math.hypot(dx, dy);
  drag.moved = Math.max(drag.moved, dist);
  const s = dist ? Math.min(0.55, 72 / dist) : 0;
  setOff(dx * s, dy * s);
  hint.textContent = dist > 30 ? 'Тягни сильніше' : 'Потягни, щоб розплутати';
  if (dist > 150) { drag = null; grip.classList.remove('drag'); release(); }
});
const endDrag = () => {
  if (!drag) return;
  const moved = drag.moved; drag = null; grip.classList.remove('drag');
  if (busy) return;
  if (moved < 6) { release(); return; }
  const ox = knot.off.x, oy = knot.off.y;
  hint.textContent = 'Потягни, щоб розплутати';
  animate(420, (k) => { const s = Math.pow(1 - k, 2) * Math.cos(k * 6); setOff(ox * s, oy * s); }, resample);
};
grip.addEventListener('pointerup', endDrag);
grip.addEventListener('pointercancel', endDrag);
grip.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); release(); } });
$('finbtn').addEventListener('click', release);
$('dlgx').addEventListener('click', () => dlg.close());
dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
$('dlgf').addEventListener('submit', (e) => {
  e.preventDefault();
  const name = $('f-name').value.trim(), tel = $('f-tel').value.trim(), mail = $('f-mail').value.trim(), err = $('ferr');
  let msg = '';
  if (!name) msg = 'Вкажи, як до тебе звертатися.';
  else if (!tel && !mail) msg = 'Залиш телефон або email, щоб ми могли звʼязатися.';
  else if (mail && !$('f-mail').checkValidity()) msg = 'Перевір email — схоже, в ньому помилка.';
  err.textContent = msg; err.hidden = !msg;
  if (msg) return;
  $('dlgf').hidden = true; $('dlgok').hidden = false;
});
['f-name', 'f-tel', 'f-mail'].forEach((id) => $(id).addEventListener('input', () => { $('ferr').hidden = true; }));

/* sequence: loader → headline → hero thread → scroll thread */
let rt;
new ResizeObserver(() => { clearTimeout(rt); rt = setTimeout(() => { if (heroDone) { drawHero(true); build(); } else alignHero(); }, 160); }).observe(root);
requestAnimationFrame(tick);
alignHero();
const fontsReady = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
fontsReady.then(alignHero);
Promise.all([runLoader(), fontsReady]).then(() => {
  $('hero').classList.add('in');
  setTimeout(() => drawHero(false), reduce ? 0 : 900);
});
}

/* ---- phone: page dots under sideways card rows ---- */
document.querySelectorAll('.pdots[data-dots-for]').forEach((dots) => {
  const row = document.querySelector(dots.dataset.dotsFor);
  if (!row) return;
  const pages = [...row.children].filter((c) => c.matches('.off-pg, .scard, .pol'));
  dots.innerHTML = pages.map((_, i) => '<button type="button" role="tab" aria-label="' + (i + 1) + ' з ' + pages.length + '"></button>').join('');
  const btns = [...dots.children];
  const left = (el) => el.offsetLeft - pages[0].offsetLeft;
  const cur = () => {
    if (row.scrollLeft >= row.scrollWidth - row.clientWidth - 2) return pages.length - 1;
    let k = 0, best = Infinity;
    pages.forEach((p, i) => { const dd = Math.abs(left(p) - row.scrollLeft); if (dd < best) { best = dd; k = i; } });
    return k;
  };
  const mark = () => { const k = cur(); btns.forEach((b, i) => b.setAttribute('aria-selected', i === k ? 'true' : 'false')); };
  btns.forEach((b, i) => b.addEventListener('click', () => row.scrollTo({ left: left(pages[i]), behavior: 'smooth' })));
  let q = false; row.addEventListener('scroll', () => { if (q) return; q = true; requestAnimationFrame(() => { q = false; mark(); }); }, { passive: true });
  addEventListener('resize', mark); mark();
});
</script>
