import { catalog } from './store-data.js';
import { readStore, writeStore, escapeHTML, formatNumber } from './store-state.js';

const getProduct = slug => catalog.find(product => product.slug === slug);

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

function updateCounts(state) {
  const cartCount = Object.values(state.cart).reduce((sum, quantity) => sum + Number(quantity || 0), 0);
  document.querySelectorAll('[data-cart-count]').forEach(el => el.textContent = formatNumber.format(cartCount));
  document.querySelectorAll('[data-favorites-count]').forEach(el => el.textContent = formatNumber.format(state.favorites.length));
}

function updateFavoriteButtons(state) {
  document.querySelectorAll('[data-favorite-toggle]').forEach(button => {
    const saved = state.favorites.includes(button.dataset.favoriteToggle);
    button.setAttribute('aria-pressed', String(saved));
    const label = button.querySelector('[data-favorite-label]');
    if (label) label.textContent = saved ? 'حذف از علاقه‌مندی‌ها' : 'افزودن به علاقه‌مندی‌ها';
  });
}

function renderCart(state) {
  const host = document.querySelector('[data-cart-content]');
  if (!host) return;
  const items = Object.entries(state.cart)
    .map(([slug, quantity]) => ({ product: getProduct(slug), slug, quantity: Number(quantity) }))
    .filter(item => item.product && item.quantity > 0);
  const count = items.reduce((sum, item) => sum + item.quantity, 0);
  const itemMarkup = items.length ? items.map(({ product, slug, quantity }) => `
    <article class="form-panel cart-row">
      <div class="cart-picture"><div class="product-art sample-art"><img src="${product.image}" alt="${escapeHTML(product.name)}" width="640" height="640"></div></div>
      <div><h3>${escapeHTML(product.name)}</h3><p>${escapeHTML(product.price)}</p>
        <label>تعداد <input data-cart-quantity="${slug}" type="number" min="1" max="20" value="${quantity}"></label>
        <button class="outline-button" data-cart-update="${slug}" type="button">به‌روزرسانی</button>
        <button class="remove-button" data-cart-remove="${slug}" type="button">حذف از سبد</button>
      </div>
    </article>`).join('') : `
    <div class="empty-state"><h2>سبدت هنوز خالیه</h2><a class="outline-button" href="shop.html">رفتن به فروشگاه</a></div>`;
  host.innerHTML = `
    <div class="cart-layout">
      <div class="cart-list">${itemMarkup}</div>
      <aside class="summary-card">
        <h2>خلاصه انتخاب‌ها</h2>
        <div class="summary-line"><span>تعداد</span><strong>${formatNumber.format(count)}</strong></div>
        <div class="summary-line"><span>جمع کل</span><strong>پس از اتصال قیمت‌گذاری</strong></div>
        <a class="button button-dark" href="checkout.html">ادامه خرید</a>
      </aside>
    </div>`;
}

function renderFavorites(state) {
  const host = document.querySelector('[data-favorites-content]');
  if (!host) return;
  const items = state.favorites.map(getProduct).filter(Boolean);
  if (!items.length) {
    host.innerHTML = '<div class="empty-state"><h3>هنوز علاقه‌مندی‌ای ثبت نشده.</h3></div>';
    return;
  }
  host.innerHTML = `<div class="product-grid">${items.map(product => `
    <article class="product-card">
      <a class="product-card__link" href="product-${product.slug}.html">
        <div class="product-art sample-art"><img src="${product.image}" alt="${escapeHTML(product.name)}" width="640" height="640" loading="lazy"></div>
        <h3>${escapeHTML(product.name)}</h3>
      </a>
      <strong class="product-card__price">${escapeHTML(product.price)}</strong>
      <div class="card-actions"><button class="icon-button card-action card-action--favorite" type="button" data-favorite-toggle="${product.slug}" aria-pressed="true" aria-label="حذف از علاقه‌مندی‌ها">♡</button></div>
    </article>`).join('')}</div>`;
}

function refresh() {
  const state = readStore();
  updateCounts(state);
  updateFavoriteButtons(state);
  renderCart(state);
  renderFavorites(state);
}

export function initializeStoreUI() {
  function addToCart(slug, rawQuantity = 1) {
    const product = getProduct(slug);
    if (!product) {
      notify('این محصول در فهرست پیش‌نمایش موجود نیست.');
      return;
    }
    const state = readStore();
    const quantity = Math.max(1, Math.min(20, Number(rawQuantity) || 1));
    state.cart[slug] = Math.min(20, Number(state.cart[slug] || 0) + quantity);
    writeStore(state);
    refresh();
    notify('محصول به سبد آزمایشی اضافه شد. برای ثبت واقعی سفارش باید بک‌اند متصل شود.');
  }

  function toggleFavorite(slug) {
    const state = readStore();
    state.favorites = state.favorites.includes(slug)
      ? state.favorites.filter(item => item !== slug)
      : [...state.favorites, slug];
    writeStore(state);
    refresh();
  }

  document.addEventListener('submit', event => {
    const form = event.target;
    if (!form.matches('[data-cart-add]')) return;
    event.preventDefault();
    const slug = form.closest('[data-product-card]')?.dataset.productSlug
      || location.pathname.split('/').pop().replace(/^product-|\.html$/g, '');
    const quantity = form.querySelector('[name="quantity"]')?.value || 1;
    addToCart(slug, quantity);
  });

  document.addEventListener('click', event => {
    const favorite = event.target.closest('[data-favorite-toggle]');
    if (favorite) {
      event.preventDefault();
      toggleFavorite(favorite.dataset.favoriteToggle);
      return;
    }
    const remove = event.target.closest('[data-cart-remove]');
    if (remove) {
      const state = readStore();
      delete state.cart[remove.dataset.cartRemove];
      writeStore(state);
      refresh();
      return;
    }
    const update = event.target.closest('[data-cart-update]');
    if (update) {
      const state = readStore();
      const slug = update.dataset.cartUpdate;
      const input = document.querySelector(`[data-cart-quantity="${slug}"]`);
      state.cart[slug] = Math.max(1, Math.min(20, Number(input?.value) || 1));
      writeStore(state);
      refresh();
    }
  });

  refresh();
}
