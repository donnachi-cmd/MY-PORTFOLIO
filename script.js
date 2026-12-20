// All code waits for the page to load, then adds the interactive features.
document.documentElement.classList.add('js'); // tells CSS that JavaScript works

document.addEventListener('DOMContentLoaded', () => {
  const $ = (id) => document.getElementById(id);

  // 1. MOBILE MENU: open/close and update the aria-expanded label for screen readers
  const menu = $('menu'), menuBtn = $('menuBtn');
  menuBtn.addEventListener('click', () => {
    const open = menu.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', open);
  });
  menu.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => {
    menu.classList.remove('open');
    menuBtn.setAttribute('aria-expanded', 'false');
  }));

  // 2. DAY / NIGHT THEME: saved in the browser so it is remembered next visit
  const root = document.documentElement, themeBtn = $('themeBtn');
  const setTheme = (night) => {
    if (night) root.setAttribute('data-theme', 'night'); else root.removeAttribute('data-theme');
    themeBtn.textContent = night ? '\u263E' : '\u2600';
    themeBtn.setAttribute('aria-pressed', night);
    try { localStorage.setItem('theme', night ? 'night' : 'day'); } catch (e) {}
  };
  let saved = null;
  try { saved = localStorage.getItem('theme'); } catch (e) {}
  setTheme(saved === 'night');
  themeBtn.addEventListener('click', () => setTheme(root.getAttribute('data-theme') !== 'night'));

  // 3. SCROLL REVEAL: elements fade in when they enter the screen
  const items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.15 });
    items.forEach((el) => io.observe(el));
  } else {
    items.forEach((el) => el.classList.add('in')); // old browsers: just show everything
  }

  // 4. BACK-TO-TOP BUTTON: appears after scrolling down
  const top = $('top');
  window.addEventListener('scroll', () => { top.hidden = window.scrollY < 500; }, { passive: true });
  top.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  // 5. HIGHLIGHT THE CURRENT SECTION IN THE MENU
  const links = [...menu.querySelectorAll('a')];
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) links.forEach((a) => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id));
    });
  }, { rootMargin: '-40% 0px -55% 0px' });
  document.querySelectorAll('main section[id]').forEach((s) => spy.observe(s));

  // 6. CONTACT FORM: there is no server, so we check the fields and open the visitor's email app.
  const form = $('form'), status = $('formStatus');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = $('name').value.trim(), email = $('email').value.trim(), msg = $('msg').value.trim();
    if (!name || !msg || !/^\S+@\S+\.\S+$/.test(email)) {
      status.textContent = 'Please fill in your name, a valid email, and a message.';
      return;
    }
    const to = 'your.email@example.com'; // <-- put YOUR email here
    const body = encodeURIComponent(msg + '\n\nFrom: ' + name + ' (' + email + ')');
    window.location.href = 'mailto:' + to + '?subject=' + encodeURIComponent('Hello from ' + name) + '&body=' + body;
    status.textContent = 'Opening your email app... just press send there!';
  });

  // 7. FOOTER YEAR
  $('year').textContent = new Date().getFullYear();
});