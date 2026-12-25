/* card 6: light and dark switch. The saved choice is applied in <head>, before the first paint */
(() => {
  const root = document.documentElement, btn = document.querySelector('.theme'), meta = document.querySelector('meta[name=theme-color]');
  const label = () => {
    const dark = root.classList.contains('noir');
    btn.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
    btn.title = dark ? 'Light mode' : 'Dark mode';
    meta.content = dark ? '#0a0a0a' : '#ffffff';
  };
  const flip = () => {
    const dark = root.classList.toggle('noir');
    try { localStorage.setItem('greenroom-theme', dark ? 'dark' : 'light'); } catch (e) {}
    label();
  };
  btn.onclick = () => document.startViewTransition && !matchMedia('(prefers-reduced-motion:reduce)').matches ? document.startViewTransition(flip) : flip();
  label();

  /* the booking sentence */
  const f = document.querySelector('#say');
  for (let i = 1; i <= 12; i++) f.guests.add(new Option(i));
  f.guests.value = 2;
  for (let i = 0; i < 21; i++) {
    const d = new Date(); d.setDate(d.getDate() + i);
    const day = d.toLocaleDateString('en-IN', { weekday: 'long' });
    f.date.add(new Option(`${day} ${d.getDate()}`, d.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })));
  }
  for (let m = 780; m <= 1320; m += 30) f.time.add(new Option(`${(m / 60 | 0) - 12 || 12}:${String(m % 60).padStart(2, '0')} pm`));
  f.time.value = '8:00 pm';
  f.onsubmit = e => {
    e.preventDefault();
    const msg = `Hi, I'd like to reserve a table at The Green Room.\nName: ${f.guest.value.trim()}\nDate: ${f.date.value}\nTime: ${f.time.value}\nGuests: ${f.guests.value}`;
    open('https://wa.me/918130068346?text=' + encodeURIComponent(msg), '_blank', 'noopener');
  };

  const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const seen = (el, fn) => new IntersectionObserver(es => fn(es[es.length - 1].isIntersecting), { threshold: .25 }).observe(el);

  /* the gallery: columns wrap round on themselves, so no photo is ever on the wall twice */
  const wall = document.querySelector('.frames'), plane = wall.querySelector('.plane'), big = wall.querySelector('.big'), shots = [...plane.children];
  let cols = [], cell = 0, gap = 0, W = 0, H = 0, px = 0, py = 0, vx = 0, vy = 0, live = false, held = null, moved = 0, last = 0;
  const ratio = b => { const [w, h] = b.style.aspectRatio.split('/').map(Number); return h / w; };
  const wrap = (v, n) => ((v % n) + n) % n;
  const lay = () => {
    W = wall.clientWidth; H = wall.clientHeight; gap = Math.max(8, W * .009);
    const n = W > H ? 3 : 4, groups = [];
    for (let i = 0; i < shots.length; i += n) groups.push(shots.slice(i, i + n));
    cell = W > H ? W * .225 : W * .56;
    for (const g of groups) { const r = g.map(ratio), sum = r.reduce((a, b) => a + b); cell = Math.max(cell, (H - n * gap) / (sum - Math.max(...r))); }
    cell = Math.max(cell, (W - groups.length * gap) / (groups.length - 1));
    plane.style.setProperty('--w', cell + 'px');
    cols = groups.map(g => { let y = 0; const items = g.map(b => { const h = cell * ratio(b), it = { b, y, h }; y += h + gap; return it; }); return { items, len: y }; });
    draw();
  };
  const draw = () => {
    const span = cols.length * (cell + gap);
    cols.forEach((c, i) => {
      const x = wrap(px + i * (cell + gap) + cell, span) - cell, tall = Math.max(...c.items.map(o => o.h));
      for (const o of c.items) o.b.style.transform = `translate3d(${x.toFixed(1)}px,${(wrap(py * (i % 2 ? 1.18 : 1) + o.y + i * cell * .37 + tall, c.len) - tall).toFixed(1)}px,0)`;
    });
  };
  const tick = now => {
    if (!live) return;
    const dt = Math.min(50, now - last) / 16.7; last = now;
    if (!held && !big.open) {
      px += (vx - (still ? 0 : .35)) * dt; py += (vy - (still ? 0 : .18)) * dt;
      vx *= Math.pow(.94, dt); vy *= Math.pow(.94, dt);
      draw();
    }
    requestAnimationFrame(tick);
  };
  seen(wall, on => { if (on && !live) { live = true; last = performance.now(); requestAnimationFrame(tick); } else if (!on) live = false; });
  plane.onpointerdown = e => { if (e.button) return; held = { x: e.clientX, y: e.clientY }; moved = 0; vx = vy = 0; };
  addEventListener('pointermove', e => {
    if (!held) return;
    const dx = e.clientX - held.x, dy = e.clientY - held.y;
    held = { x: e.clientX, y: e.clientY }; moved += Math.abs(dx) + Math.abs(dy);
    if (moved > 6) plane.classList.add('held');
    px += dx; py += dy; vx = dx * .7; vy = dy * .7; draw();
  });
  const drop = () => { held = null; plane.classList.remove('held'); };
  addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
  shots.forEach(b => {
    b.onclick = e => {
      if (e.detail && moved > 6) return;
      const im = b.firstElementChild, to = big.querySelector('img');
      to.src = im.src; to.alt = im.alt; big.querySelector('p').textContent = im.alt; big.showModal();
    };
    b.onfocus = () => { if (!b.matches(':focus-visible')) return; wall.scrollTop = wall.scrollLeft = 0; const r = b.getBoundingClientRect(), q = wall.getBoundingClientRect(); px += (W - r.width) / 2 - (r.left - q.left); draw(); const s = b.getBoundingClientRect(); py += ((H - s.height) / 2 - (s.top - q.top)) / 1.09; vx = vy = 0; draw(); };
  });
  big.onclick = e => { if (e.target.tagName !== 'IMG') big.close(); };
  addEventListener('resize', lay);
  lay();

  /* the reels: the front clip plays to its end, then steps aside for the next */
  const deck = document.querySelector('.deck'), clips = [...deck.children], cap = document.querySelector('.cap'), ticks = [...document.querySelectorAll('.ticks i')];
  let front = 0, onAir = false, sx = 0, swiped = false;
  const vid = i => clips[i].firstElementChild;
  const stage = () => {
    clips.forEach((c, i) => {
      const k = wrap(i - front, clips.length);
      c.style.setProperty('--i', Math.min(k, 4));
      c.classList.toggle('gone', k === clips.length - 1); c.classList.toggle('off', k === 4);
      c.tabIndex = k > 3 ? -1 : 0;
      if (k) vid(i).pause();
      ticks[i].style.setProperty('--t', i < front ? 1 : 0);
    });
    cap.textContent = clips[front].dataset.c;
    if (onAir && !still) { vid(front).currentTime = 0; vid(front).play().catch(() => {}); }
  };
  const go = i => { front = wrap(i, clips.length); stage(); };
  clips.forEach((c, i) => {
    const v = vid(i);
    v.onended = () => go(front + 1);
    v.ontimeupdate = () => { if (i === front && v.duration) ticks[i].style.setProperty('--t', v.currentTime / v.duration); };
    c.onclick = () => { if (swiped) { swiped = false; return; } if (i !== front) go(i); else v.paused ? v.play().catch(() => {}) : v.pause(); };
  });
  deck.onpointerdown = e => { sx = e.clientX; swiped = false; };
  deck.onpointerup = e => { const d = e.clientX - sx; if (Math.abs(d) > 40) { swiped = true; go(front + (d < 0 ? 1 : -1)); } };
  seen(deck, on => { onAir = on; if (!on) vid(front).pause(); else if (!still) vid(front).play().catch(() => {}); });
  stage();

  /* one drag helper for the wheel and the book */
  const drag = (el, { down, move, end }) => el.addEventListener('pointerdown', e => {
    if (e.button || e.target.closest('.ar')) return;
    let lx = e.clientX, lt = e.timeStamp, v = 0; const x0 = lx;
    down();
    const mv = m => { if (m.pointerId !== e.pointerId) return; v = (m.clientX - lx) / Math.max(1, m.timeStamp - lt); lx = m.clientX; lt = m.timeStamp; move(lx - x0); };
    const up = m => { if (m.pointerId !== e.pointerId) return; removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); end(lx - x0, m.timeStamp - lt > 90 ? 0 : v, m); };
    addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  });
  const mid = (v, a, b) => Math.max(a, Math.min(b, v));
  /* runs fn every frame while the section is on screen */
  const during = (el, fn) => { let on = false, was = 0; const f = t => { if (!on) return; fn(Math.min(40, t - was) / 16.7); was = t; requestAnimationFrame(f); }; new IntersectionObserver(es => { const now = es[es.length - 1].isIntersecting; if (now && !on) { on = true; was = performance.now(); requestAnimationFrame(f); } else on = now; }).observe(el); };

  /* tonight's cast: the wheel */
  if (document.querySelector('.cast')) {
    const sec = document.querySelector('.cast'), ws = [...sec.querySelectorAll('.w')], N = ws.length, G = 360 / N, who = sec.querySelector('.who');
    let a = 0, to = 0, from = 0, grab = false, cur = 0, tm;
    const off = i => wrap(i * G + a + 180, 360) - 180;
    const name = i => {
      if (i === cur) return;
      cur = i; who.classList.add('out'); clearTimeout(tm);
      tm = setTimeout(() => { who.firstElementChild.textContent = ws[i].dataset.n; who.lastElementChild.textContent = ws[i].dataset.d; who.classList.remove('out'); }, 200);
    };
    const pick = i => { to = Math.round((a - off(i)) / G) * G; };
    drag(sec, {
      down: () => { grab = true; from = a; },
      move: dx => { a = to = from + dx / (innerWidth * (innerWidth > innerHeight ? .28 : .6)) * G; },
      end: (dx, v, e) => {
        grab = false;
        if (Math.abs(dx) < 6) { const i = ws.indexOf(e.target.closest && e.target.closest('.w')); to = Math.round(a / G) * G; if (i >= 0) pick(i); }
        else to = Math.round((a + mid(v * 22, -G * 1.4, G * 1.4)) / G) * G;
      }
    });
    ws.forEach((w, i) => { w.onclick = e => { if (!e.detail) pick(i); }; });
    sec.querySelector('.pv').onclick = () => { to += G; };
    sec.querySelector('.nx').onclick = () => { to -= G; };
    let drawn = NaN;
    const turn = dt => {
      if (!grab) a = still ? to : a + (to - a) * (1 - Math.pow(.91, dt));
      if (Math.abs(to - a) < .01) a = to;
      if (a === drawn) return;
      drawn = a;
      ws.forEach((w, i) => {
        const g = off(i), k = mid(1 - Math.abs(g) / G * .3, .7, 1);
        w.style.setProperty('--g', g.toFixed(3) + 'deg'); w.style.setProperty('--k', k.toFixed(3));
        w.style.zIndex = Math.round(k * 100); w.style.visibility = Math.abs(g) > 100 ? 'hidden' : '';
      });
      name(wrap(Math.round(-a / G), N));
    };
    turn(1); during(sec, turn);
  }

  /* the menu: a leaf follows the hand, then falls to whichever side is nearer */
  {
    const sec = document.querySelector('.script'), book = sec.querySelector('.tome'), leaves = [...book.querySelectorAll('.leaf')], pages = [...leaves.map(l => l.firstElementChild), book.querySelector('.base')], A = leaves.map(() => 0), T = leaves.map(() => 0);
    const pv = sec.querySelector('.pv'), nx = sec.querySelector('.nx'), tall = () => innerWidth <= innerHeight;
    let at = 0, hold = -1, used = false;
    const place = () => {
      at = mid(at, 0, leaves.length);
      leaves.forEach((_, i) => { T[i] = i < at ? 1 : 0; });
      book.style.setProperty('--shift', tall() || !at ? '-25%' : '0%');
      pages.forEach((p, i) => p.setAttribute('aria-hidden', i !== at));
      pv.disabled = !at; nx.disabled = at === leaves.length;
    };
    const step = d => { used = true; at += d; place(); };
    pv.onclick = () => step(-1); nx.onclick = () => step(1);
    book.onkeydown = e => { if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); };
    drag(book, {
      down: () => { hold = -2; },
      move: dx => {
        const w = book.offsetWidth * (tall() ? .5 : 1);
        if (hold === -2 && Math.abs(dx) > 6) hold = dx < 0 ? (at < leaves.length ? at : -1) : at - 1;
        if (hold >= 0) T[hold] = A[hold] = mid(hold === at ? -dx / w : 1 - dx / w, 0, 1);
      },
      end: (dx, v, e) => {
        const b = book.getBoundingClientRect();
        if (e.type === 'pointercancel') place();
        else if (Math.abs(dx) < 7) step(e.clientX > (tall() ? innerWidth / 2 : b.left + b.width / 2) ? 1 : -1);
        else if (Math.abs(dx) > b.width * .16 || Math.abs(v) > .45) step(dx < 0 ? 1 : -1); else place();
        hold = -1;
      }
    });
    const shown = leaves.map(() => NaN);
    during(sec, dt => leaves.forEach((l, i) => {
      if (hold !== i) A[i] = still || Math.abs(T[i] - A[i]) < .0005 ? T[i] : A[i] + (T[i] - A[i]) * (1 - Math.pow(.9, dt));
      if (A[i] === shown[i]) return;
      shown[i] = A[i];
      l.style.setProperty('--a', A[i].toFixed(4)); l.style.setProperty('--sh2', Math.sin(A[i] * Math.PI).toFixed(3));
      l.style.zIndex = A[i] > .5 ? 10 + i : 20 - i;
    }));
    /* the cover opens by itself the first time the book is in full view */
    const io = new IntersectionObserver(es => { if (!es[es.length - 1].isIntersecting) return; io.disconnect(); setTimeout(() => { if (!used) step(1); }, 600); }, { threshold: .8 });
    io.observe(sec);
    addEventListener('resize', place); place();
  }

  /* the room photo opens from a small window to the full screen as it scrolls in */
  const view = document.querySelector('.view'), frame = document.querySelector('.view .frame');
  if (still) return;
  let queued = false;
  const widen = () => {
    queued = false;
    const top = view.getBoundingClientRect().top;
    frame.style.setProperty('--o', Math.max(0, Math.min(1, (1 - top / innerHeight) * 1.04)).toFixed(3));
  };
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(widen); } };
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);
  widen();
})();
