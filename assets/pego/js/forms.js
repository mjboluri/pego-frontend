function notify(message) {
  const dialog = document.querySelector('[data-cart-popup]');
  const target = document.querySelector('[data-cart-popup-message]');
  if (dialog && target && typeof dialog.showModal === 'function') {
    target.textContent = message;
    if (!dialog.open) dialog.showModal();
    return;
  }
  let status = document.querySelector('[data-static-notice]');
  if (!status) {
    status = document.createElement('p');
    status.dataset.staticNotice = '';
    status.className = 'hint-box';
    status.setAttribute('role', 'status');
    document.querySelector('main')?.prepend(status);
  }
  if (status) status.textContent = message;
}

export function initializeStaticForms() {
  document.addEventListener('submit', event => {
    const form = event.target;
    if (form.matches('#loginForm')) {
      event.preventDefault();
      notify('ورود و ثبت‌نام هنوز به سرویس احراز هویت متصل نشده‌اند.');
    } else if (form.matches('#contactForm')) {
      event.preventDefault();
      notify('فرم تماس نمایشی است؛ برای دریافت پیام باید سرویس ارسال متصل شود.');
    } else if (form.matches('#checkoutForm')) {
      event.preventDefault();
      notify('این پیش‌نمایش سفارش ثبت نمی‌کند و پرداخت واقعی ندارد. پس از ساخت بک‌اند این فرم را متصل کن.');
    } else if (form.matches('.review-form')) {
      event.preventDefault();
      notify('ثبت دیدگاه پس از اتصال بک‌اند فعال می‌شود.');
    }
  });

  const search = document.querySelector('.header-search');
  search?.addEventListener('toggle', () => {
    if (search.open) search.querySelector('input')?.focus();
  });
  search?.addEventListener('keydown', event => {
    if (event.key === 'Escape' && search.open) {
      search.open = false;
      search.querySelector('summary')?.focus();
    }
  });
}
