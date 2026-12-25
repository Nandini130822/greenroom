(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches;

  /* nav */
  const nav = $('.nav'), tog = $('.nav-toggle');
  const setMenu = o => { nav.classList.toggle('open', o); tog.setAttribute('aria-expanded', o); tog.textContent = o ? 'Close' : 'Menu'; document.body.style.overflow = o ? 'hidden' : ''; };
  tog.onclick = () => setMenu(!nav.classList.contains('open'));
  $$('.nav a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); tog.focus(); } });
  matchMedia('(min-width:768px)').addEventListener('change', () => setMenu(false));

  /* scroll-linked: nav, hero drift, closing curtain */
  const final = $('.final'), heroImg = $('.hero-room');
  let last = 0, queued = false;
  const paint = () => {
    queued = false;
    const y = scrollY, h = innerHeight;
    nav.classList.toggle('solid', y > h * .72);
    if (Math.abs(y - last) > 6) { nav.classList.toggle('away', y > last && y > h * .5 && !nav.classList.contains('open')); last = y; }
    if (still) return;
    if (heroImg && y < h) heroImg.style.transform = `translateY(${y * .16}px)`;
    if (!final) return;
    const t = Math.min(1, Math.max(0, 1 - final.getBoundingClientRect().top / h));
    final.style.setProperty('--c', (.16 + .84 * Math.min(1, t * 1.06)).toFixed(4));
  };
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(paint); } };
  addEventListener('scroll', queue, { passive: true }); addEventListener('resize', queue); paint();

  /* reveals and clips */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  $$('.rv').forEach(e => io.observe(e));
  const vio = new IntersectionObserver(es => es.forEach(e => { e.isIntersecting ? e.target.play().catch(() => {}) : e.target.pause(); }), { threshold: .2 });
  if (still) $$('video.loop').forEach(v => v.controls = true); else $$('video.loop').forEach(v => vio.observe(v));

  /* cast list */
  const cast = [
    ['Doesn’t try too hard, yet the whole table ends up talking about them.', ''],
    ['The nonchalant friend. Orders for the table, keeps everyone fed.', ''],
    ['Doesn’t like following plans.', 'Patrón Reposado, yogurt, mango, citric acid, pink salt'],
    ['Says “trust me guys” before everything.', ''],
    ['Keeps tiny souvenirs. Will keep the photo to remember.', '']
  ];
  const shots = $$('.stage img'), names = $$('.names button'), line = $('.role');
  const deal = n => {
    shots.forEach((s, i) => s.classList.toggle('on', i === n));
    names.forEach((b, i) => b.setAttribute('aria-pressed', i === n));
    line.textContent = cast[n][0];
    if (cast[n][1]) { const s = document.createElement('small'); s.textContent = cast[n][1]; line.append(s); }
  };
  const mouse = matchMedia('(hover:hover)').matches;
  names.forEach((b, i) => { b.onclick = () => deal(i); if (mouse) b.onmouseenter = () => deal(i); });
  if (names.length) deal(2);

  /* the room: open one doorway at a time */
  const doors = $$('.doors button'), enter = n => doors.forEach((d, i) => d.setAttribute('aria-pressed', i === n));
  doors.forEach((d, i) => { d.onclick = () => enter(i); if (mouse) d.onmouseenter = () => enter(i); });
  enter(0);

  /* poster wall: drag with a mouse */
  const wall = $('.wall'); let wx = null, wl = 0;
  wall.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') { wx = e.clientX; wl = wall.scrollLeft; } });
  addEventListener('pointermove', e => { if (wx !== null) { wall.classList.add('drag'); wall.scrollLeft = wl - (e.clientX - wx); } });
  addEventListener('pointerup', () => { wx = null; wall.classList.remove('drag'); });
  wall.addEventListener('dragstart', e => e.preventDefault());

  /* happy hour button */
  const lift = $('.lift'), hv = lift && $('video', lift), happy = $('.happy');
  let lit;
  if (lift) lift.onclick = () => {
    if (lift.classList.contains('playing')) return;
    lift.classList.add('playing'); hv.currentTime = 0;
    hv.play().catch(() => reset());
    lit = setTimeout(() => happy.classList.add('on'), still ? 0 : 1300);
  };
  /* when the clip ends, go back to the opening frame and wait for the next press */
  const reset = () => { clearTimeout(lit); hv.pause(); hv.currentTime = 0; lift.classList.remove('playing'); happy.classList.remove('on'); };
  if (lift) hv.onended = reset;

  /* ticket */
  if (!$('#ticket')) return; /* card 6 books with a sentence instead, see six.js */
  const f = $('#ticket'), out = $('#guests'), when = $('.tk-when'), adm = $('.admit b'); let g = 2;
  const pad = n => String(n).padStart(2, '0'), iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const now = new Date(); f.date.min = f.date.value = iso(now);
  for (let m = 13 * 60; m <= 22 * 60; m += 30) { const h = m / 60 | 0; f.time.add(new Option(`${h > 12 ? h - 12 : h}:${pad(m % 60)} pm`)); }
  f.time.value = '8:00 pm';
  const nice = () => f.date.value ? new Date(f.date.value + 'T12:00').toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' }) : 'Pick a date';
  const sync = () => { out.value = g; adm.textContent = g; when.innerHTML = ''; nice().split(', ').forEach(x => when.append(x, document.createElement('br'))); when.append(f.time.value); };
  $('.less').onclick = () => { g = Math.max(1, g - 1); sync(); }; $('.more').onclick = () => { g = Math.min(20, g + 1); sync(); };
  f.addEventListener('input', sync);
  f.onsubmit = e => {
    e.preventDefault();
    const msg = `Hi, I'd like to reserve a table at The Green Room.\nName: ${f.guest.value.trim()}\nDate: ${nice()}\nTime: ${f.time.value}\nGuests: ${g}`;
    open('https://wa.me/918130068346?text=' + encodeURIComponent(msg), '_blank', 'noopener');
  };
  sync();
})();
