export function getStoreId() {
  const id = new URLSearchParams(location.search).get('store');
  return id && /^[a-zA-Z0-9_-]{1,40}$/.test(id) ? id : null;
}

export async function loadStore() {
  const id = getStoreId();
  if (!id) throw new Error('Missing or invalid store ID');

  const response = await fetch(`data/${encodeURIComponent(id)}.json`, {
    cache: 'no-store'
  });

  if (!response.ok) throw new Error('Store data not found');

  const data = await response.json();
  if (String(data.id) !== id) throw new Error('Store ID mismatch');

  return data;
}

export function applyTheme(theme = {}) {
  const root = document.documentElement;

  const map = {
    brand: '--brand',
    brandDark: '--brand-dark',
    accent: '--accent',
    pageBg: '--page-bg',
    surface: '--surface',
    text: '--text',
    muted: '--muted'
  };

  for (const [key, variable] of Object.entries(map)) {
    const value = theme[key];

    if (typeof value === 'string' && /^#[0-9a-fA-F]{6}$/.test(value)) {
      root.style.setProperty(variable, value);
    }
  }
}

export function setText(id, value) {
  const el = document.getElementById(id);
  if (el) el.textContent = value ?? '';
}

// إنشاء الزر العائم لمنصة كتالوج
function addCatalogBadge() {
  if (document.querySelector('.catalog-floating-badge')) return;

  const badge = document.createElement('a');
  badge.className = 'catalog-floating-badge';
  badge.href = 'https://henkamoh00.github.io/catalog/';
  badge.target = '_blank';
  badge.rel = 'noopener noreferrer';
  badge.textContent = 'أنشئ كتالوجك';

  document.body.appendChild(badge);
}

export function setStoreHeader(store) {
  addCatalogBadge();
  setText('store-name', store.name);
  setText('footer-store-name', store.name);
  setText('hero-title', store.tagline || `اكتشف منتجات ${store.name}`);
  setText('store-description', store.description || '');
  setText('store-address', store.address || '');

  const hero = document.querySelector('.hero');
  const cover = document.getElementById('hero-cover-image');

  if (hero && cover) {
    const coverUrl = safeImageUrl(store.coverImage);

    if (coverUrl) {
      cover.src = coverUrl;
      cover.classList.remove('hidden');
      hero.classList.add('has-cover');
    } else {
      cover.removeAttribute('src');
      cover.classList.add('hidden');
      hero.classList.remove('has-cover');
    }
  }

  const logo = document.getElementById('store-logo');

  if (logo) {
    const monogram = logo.parentElement?.querySelector('.brand-monogram');

    if (store.logo) {
      logo.src = store.logo;
      logo.classList.remove('hidden');
      if (monogram) monogram.classList.add('hidden');
    } else {
      logo.classList.add('hidden');
      if (monogram) monogram.classList.remove('hidden');
    }
  }

  // حذف زر الاتصال نهائياً
  document.getElementById('phone-link')?.remove();

  // الإبقاء على زر واتساب
  const whatsapp = (store.whatsapp || store.phone || '').replace(/\D/g, '');
  const waLink = document.getElementById('whatsapp-link');

  if (waLink) {
    waLink.href = whatsapp ? `https://wa.me/${whatsapp}` : '#';
    waLink.classList.toggle('hidden', !whatsapp);
  }

  setText('year', new Date().getFullYear());
}

export function formatPrice(price, currency) {
  if (price === null || price === undefined || price === '') {
    return 'السعر عند الطلب';
  }

  return `${price} ${currency || 'دج'}`;
}

export function safeImageUrl(value) {
  if (typeof value !== 'string' || !value.trim()) return '';

  try {
    const u = new URL(value, location.href);
    return ['http:', 'https:'].includes(u.protocol) ? u.href : '';
  } catch {
    return '';
  }
}
