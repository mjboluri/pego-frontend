export function initializeSectionFocus() {
  const main = document.querySelector('#main-content');
  if (!main || !('IntersectionObserver' in window)) return;

  // فقط بخش‌های معرفی که در قالب علامت خورده‌اند افکت محوشدن می‌گیرند.
  const sections = main.querySelectorAll(':scope > section[data-section-focus]');
  if (!sections.length) return;

  // ورود و خروج را مرورگر گزارش می‌کند؛ رویداد اسکرول یا محاسبهٔ دستی لازم نیست.
  const observer = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      target.classList.toggle('is-outside-view', !isIntersecting);
    }
    main.classList.add('section-focus-ready');
  }, { rootMargin: '-54px 0px -64px 0px' });

  sections.forEach((section) => observer.observe(section));
}
