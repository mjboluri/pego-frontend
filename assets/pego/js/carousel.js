const AUTOPLAY_INTERVAL_MS = 5_000;
const MIN_SWIPE_DISTANCE = 48;

export function initializeHeroSlider() {
  const carousel = document.querySelector('[data-hero-carousel]');
  if (!carousel) return;

  const viewport = carousel.querySelector('.hero-carousel__viewport');
  const controls = carousel.querySelector('.hero-carousel__controls');
  const slides = [...carousel.querySelectorAll('[data-hero-slide]')];
  const previous = controls?.querySelector('[data-hero-prev]');
  const next = controls?.querySelector('[data-hero-next]');
  if (!viewport || !previous || !next || slides.length < 2) return;

  let current = Math.max(slides.findIndex((slide) => !slide.hidden), 0);
  let touchStart = null;
  let timer;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const wrap = (index) => (index + slides.length) % slides.length;

  function canAutoplay() {
    // در تب پنهان یا هنگام تعامل با محتوای بنر، اسلاید فعال ثابت می‌ماند.
    return !document.hidden && !reducedMotion.matches && !viewport.matches(':hover')
      && !viewport.contains(document.activeElement);
  }

  function scheduleAutoplay() {
    clearTimeout(timer);
    if (!canAutoplay()) return;
    timer = setTimeout(() => {
      if (canAutoplay()) showSlide(current + 1, false);
    }, AUTOPLAY_INTERVAL_MS);
  }

  function showSlide(index, announce = true) {
    viewport.setAttribute('aria-live', announce ? 'polite' : 'off');
    current = wrap(index);
    slides.forEach((slide, position) => {
      slide.hidden = position !== current;
      slide.classList.toggle('is-active', position === current);
    });
    // لینک‌ها برای اجرا بدون JS و باز کردن در تب جدید هم مقصد معتبر دارند.
    for (const [link, step] of [[previous, -1], [next, 1]]) {
      const address = new URL(link.href);
      address.searchParams.set('banner', wrap(current + step) + 1);
      link.href = address.href;
    }
    scheduleAutoplay();
  }

  for (const [link, step] of [[previous, -1], [next, 1]]) {
    link.addEventListener('click', (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      showSlide(current + step);
    });
  }

  controls.addEventListener('keydown', (event) => {
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    showSlide(current + (event.key === 'ArrowLeft' ? 1 : -1));
  });

  // حرکت عمودی انگشت برای اسکرول است و اسلاید را تغییر نمی‌دهد.
  viewport.addEventListener('touchstart', (event) => {
    touchStart = event.touches.length === 1 ? event.touches[0] : null;
  }, { passive: true });
  viewport.addEventListener('touchend', (event) => {
    const end = event.changedTouches[0];
    if (!touchStart || !end) return;
    const dx = end.clientX - touchStart.clientX;
    const dy = end.clientY - touchStart.clientY;
    touchStart = null;
    if (Math.abs(dx) < MIN_SWIPE_DISTANCE || Math.abs(dx) <= Math.abs(dy)) return;
    showSlide(current + (dx > 0 ? 1 : -1));
  }, { passive: true });
  viewport.addEventListener('touchcancel', () => { touchStart = null; }, { passive: true });

  viewport.addEventListener('mouseenter', scheduleAutoplay);
  viewport.addEventListener('mouseleave', scheduleAutoplay);
  viewport.addEventListener('focusin', scheduleAutoplay);
  viewport.addEventListener('focusout', () => queueMicrotask(scheduleAutoplay));
  document.addEventListener('visibilitychange', scheduleAutoplay);
  reducedMotion.addEventListener('change', scheduleAutoplay);

  showSlide(current, false);
}
