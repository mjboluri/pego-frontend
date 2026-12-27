export function initializeNavigation() {
  const menu = document.querySelector('#mobileNav');
  const trigger = document.querySelector('[data-menu-button]');
  const header = document.querySelector('.site-header');

  if (!menu || !trigger || !header) return;

  // جای منوی باز را با موقعیت فعلی هدر هماهنگ می‌کنیم.
  function positionMenu() {
    const bottom = header.getBoundingClientRect().bottom;
    menu.style.setProperty('--mobile-menu-top', `${Math.round(bottom + 8)}px`);
  }

  function setOpen(open) {
    menu.classList.toggle('open', open);
    trigger.setAttribute('aria-expanded', String(open));
    trigger.setAttribute('aria-label', open ? 'بستن منو' : 'باز کردن منو');
    trigger.textContent = open ? '×' : '☰';
    if (open) positionMenu();
  }

  trigger.addEventListener('click', () => setOpen(!menu.classList.contains('open')));
  window.addEventListener('resize', positionMenu);
  window.addEventListener('scroll', () => {
    if (menu.classList.contains('open')) positionMenu();
  }, { passive: true });

  document.addEventListener('click', (event) => {
    if (!menu.contains(event.target) && !trigger.contains(event.target)) setOpen(false);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menu.classList.contains('open')) {
      setOpen(false);
      trigger.focus();
    }
  });
}
