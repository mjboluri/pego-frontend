import { formatNumber } from './store-state.js';

export function initializeShopFilters() {
  const form = document.querySelector('[data-shop-filters]');
  const results = document.querySelector('[data-shop-results]');
  if (!form || !results) return;

  const query = new URLSearchParams(location.search);
  for (const [name, value] of query) {
    const field = form.elements.namedItem(name);
    if (field) field.value = value;
  }

  function applyFilters() {
    const values = new FormData(form);
    const params = new URLSearchParams();
    for (const [key, value] of values) if (value) params.set(key, value);
    const term = String(values.get('q') || '').trim().toLocaleLowerCase('fa');
    const category = values.get('category');
    const availability = values.get('availability');
    const sort = values.get('sort');
    const grid = results.querySelector('.product-grid');
    if (!grid) return;

    const cards = [...grid.querySelectorAll('[data-product-card]')];
    cards.forEach(card => {
      const name = (card.dataset.productName || '').toLocaleLowerCase('fa');
      const matches = (!term || name.includes(term))
        && (!category || card.dataset.category === category)
        && (availability !== 'available' || card.dataset.available === 'true');
      card.hidden = !matches;
    });
    const visible = cards.filter(card => !card.hidden);
    if (sort === 'name') visible.sort((a, b) => a.dataset.productName.localeCompare(b.dataset.productName, 'fa'));
    visible.forEach(card => grid.appendChild(card));

    let empty = results.querySelector('[data-static-filter-empty]');
    if (!empty) {
      empty = document.createElement('div');
      empty.className = 'empty-state';
      empty.dataset.staticFilterEmpty = '';
      empty.innerHTML = '<h3>محصولی مطابق جست‌وجو و فیلترها پیدا نشد.</h3>';
      grid.after(empty);
    }
    empty.hidden = visible.length > 0;
    const feedback = document.querySelector('[data-shop-feedback]');
    if (feedback) feedback.textContent = `${formatNumber.format(visible.length)} محصول`;
    history.replaceState({}, '', `shop.html${params.toString() ? '?' + params.toString() : ''}`);
  }

  form.addEventListener('submit', event => { event.preventDefault(); applyFilters(); });
  form.addEventListener('change', event => { if (event.target.matches('select')) applyFilters(); });
  applyFilters();
}
