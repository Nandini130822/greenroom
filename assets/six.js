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

  /* the banner photo opens from a small window to the full screen as it scrolls in */
  const banner = document.querySelector('.banner'), frame = document.querySelector('.banner .frame');
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  let queued = false;
  const widen = () => {
    queued = false;
    const top = banner.getBoundingClientRect().top;
    frame.style.setProperty('--o', Math.max(0, Math.min(1, (1 - top / innerHeight) * 1.04)).toFixed(3));
  };
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(widen); } };
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);
  widen();
})();
