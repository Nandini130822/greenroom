(() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches;

  /* menu */
  const bar = $('.bar'), menu = $('.menu'), mb = $('.menu-btn');
  const setMenu = o => { menu.classList.toggle('open', o); bar.classList.remove('away'); mb.setAttribute('aria-expanded', o); mb.textContent = o ? 'Close' : 'Menu'; document.body.style.overflow = o ? 'hidden' : ''; tint(); };
  const room = $('.room'), frame = $('.frame'), line = $('.line'), words = $$('.line span');
  let last = 0;
  const tint = () => {
    const over = s => { const b = s.getBoundingClientRect(); return b.top < 40 && b.bottom > 40; };
    const open = menu.classList.contains('open'), dish = over($('.kitchen')), tall = innerWidth <= innerHeight;
    bar.classList.toggle('ink', open || !(over($('.hero')) || over(room) || (dish && tall)));
    bar.classList.toggle('half', !open && dish && !tall);
  };
  mb.onclick = () => setMenu(!menu.classList.contains('open'));
  menu.onclick = $('.res').onclick = e => { if (e.target.closest('a')) setMenu(false); };
  addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('open')) { setMenu(false); mb.focus(); } });

  /* scroll: the sentence inks in, the room opens to the full screen */
  const enter = s => Math.min(1, Math.max(0, 1 - s.getBoundingClientRect().top / innerHeight));
  let q = false;
  const paint = () => {
    q = false; const y = scrollY; tint();
    if (Math.abs(y - last) > 6) { bar.classList.toggle('away', y > last && y > innerHeight * .4 && !menu.classList.contains('open')); last = y; }
    if (still) { words.forEach(w => w.classList.add('on')); return; }
    const p = (enter(line) - .45) / .5;
    words.forEach((w, i) => w.classList.toggle('on', p > i / words.length));
    frame.style.setProperty('--o', Math.min(1, enter(room) * 1.04).toFixed(3));
  };
  const queue = () => { if (!q) { q = true; requestAnimationFrame(paint); } };
  addEventListener('scroll', queue, { passive: true }); addEventListener('resize', queue); paint();

  /* cocktails, one at a time */
  const pics = $$('.pic img'), made = $$('.made li'), picks = $$('.picks button'), names = $$('.pour h2, .pic b'); let n = 0;
  const pour = i => {
    n = (i + pics.length) % pics.length;
    pics.forEach((p, k) => { p.loading = 'eager'; p.classList.toggle('on', k === n); });
    made.forEach((m, k) => m.classList.toggle('on', k === n));
    picks.forEach((b, k) => b.setAttribute('aria-pressed', k === n));
    names.forEach(e => { e.textContent = made[n].dataset.n; e.classList.toggle('long', e.textContent.length > 14); });
  };
  picks.forEach((b, k) => b.onclick = () => pour(k));
  $('.prev').onclick = () => pour(n - 1); $('.next').onclick = () => pour(n + 1); pour(0);

  /* happy hour button: plays once, then waits at the first frame */
  const bell = $('.bell'), v = $('.bell video'), happy = $('.happy'); let lit;
  const reset = () => { clearTimeout(lit); v.pause(); v.currentTime = 0; bell.classList.remove('playing'); happy.classList.remove('on'); };
  bell.onclick = () => {
    if (bell.classList.contains('playing')) return;
    bell.classList.add('playing'); v.currentTime = 0; v.play().catch(reset);
    lit = setTimeout(() => happy.classList.add('on'), still ? 0 : 1300);
  };
  v.onended = reset;

  /* time in GK-2 */
  const now = $('.now'), at = o => new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', ...o }).format(new Date());
  const tick = () => { const h = +at({ hour: 'numeric', hourCycle: 'h23' }); now.textContent = at({ hour: 'numeric', minute: '2-digit', hour12: true }) + (h >= 13 && h < 19 ? ', two for one is on' : ', two for one from 1 to 7 pm'); };
  tick(); setInterval(tick, 15000);

  /* the booking sentence */
  const f = $('#say'), pad = x => String(x).padStart(2, '0');
  for (let i = 1; i <= 12; i++) f.guests.add(new Option(i));
  f.guests.value = 2;
  for (let i = 0; i < 21; i++) {
    const d = new Date(); d.setDate(d.getDate() + i);
    const full = d.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' });
    f.date.add(new Option(d.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric' }).replace(/^(\d+) (\w+)$/, '$2 $1'), full));
  }
  for (let m = 780; m <= 1320; m += 30) f.time.add(new Option(`${(m / 60 | 0) > 12 ? (m / 60 | 0) - 12 : 12 + (m / 60 | 0) - 12}:${pad(m % 60)} pm`));
  f.time.selectedIndex = 14;
  f.onsubmit = e => {
    e.preventDefault();
    const msg = `Hi, I'd like to reserve a table at The Green Room.\nName: ${f.guest.value.trim()}\nDate: ${f.date.value}\nTime: ${f.time.value}\nGuests: ${f.guests.value}`;
    open('https://wa.me/918130068346?text=' + encodeURIComponent(msg), '_blank', 'noopener');
  };
})();
