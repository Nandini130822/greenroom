(() => {
  const start = document.querySelector('.film.start'), end = document.querySelector('.film.end'), btn = document.querySelector('.pause');
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let paused = still;
  const run = (el, on) => el.querySelectorAll('video').forEach(v => on && !paused && v.offsetWidth ? v.play().catch(() => {}) : v.pause());
  const label = () => btn.textContent = paused ? 'Play film' : 'Pause film';
  if (btn) { btn.onclick = () => { paused = !paused; run(start, true); label(); }; label(); }

  setTimeout(() => start.classList.add('open'), 60);
  addEventListener('resize', () => { if (start.getBoundingClientRect().bottom > 0) run(start, true); });
  /* the ending arrives wide open, then closes back to a single doorway */
  if (end) end.classList.add('open');
  let wait;
  new IntersectionObserver(([e]) => run(start, e.isIntersecting), { threshold: .1 }).observe(start);
  if (end) new IntersectionObserver(([e]) => {
    run(end, e.intersectionRatio > .1);
    clearTimeout(wait);
    if (e.intersectionRatio > .85) wait = setTimeout(() => end.classList.remove('open'), 600);
    else if (e.intersectionRatio < .25) end.classList.add('open');
  }, { threshold: [0, .11, .24, .86] }).observe(end);

  /* the time in GK-2, and whether two for one is on */
  const clock = document.querySelector('.clock');
  const tick = () => {
    const at = o => new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', ...o }).format(new Date());
    const h = +at({ hour: 'numeric', hourCycle: 'h23' }), b = document.createElement('b');
    b.textContent = at({ hour: 'numeric', minute: '2-digit', hour12: true });
    const where = document.createElement('span');
    where.textContent = ' in GK\u20112';
    clock.replaceChildren(b, where, !/Sat|Sun/.test(at({ weekday: 'short' })) && h >= 13 && h < 19 ? '. Two for one is on.' : '. Two for one, Mon to Fri, 1 to 7 pm.');
  };
  tick(); setInterval(tick, 15000);
})();
