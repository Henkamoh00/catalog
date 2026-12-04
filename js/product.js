import {
  loadStore,
  getStoreId,
  applyTheme,
  setText,
  setStoreHeader,
  formatPrice,
  safeImageUrl
} from './common.js';

import {
  getProductCategory,
  getProductSpecs,
  getCategoryLabel
} from './product-schema.js';

function renderProduct(data) {
  if (!data || String(data.id) !== String(getStoreId())) {
    throw new Error('Store ID mismatch');
  }

  const storeId = String(data.id);
  const catalogUrl = new URL('./', location.href);

  catalogUrl.searchParams.set('store', storeId);

  const previewMode = new URLSearchParams(location.search).get('preview') === '1';

  if (previewMode) {
    catalogUrl.searchParams.set('preview', '1');
  }

  for (const linkId of [
    'store-brand',
    'back-link',
    'back-products',
    'detail-footer-back'
  ]) {
    const link = document.getElementById(linkId);
    if (link) link.href = catalogUrl.href;
  }

  applyTheme(data.theme);
  setStoreHeader(data.store || {});

  const id = new URLSearchParams(location.search).get('id');
  const p = (data.products || []).find(item => String(item.id) === id);

  if (!p) throw new Error('Product not found');

  const image = document.getElementById('detail-image');
  const imgSrc = safeImageUrl(p.image) || 'assets/product-placeholder.svg';

  image.src = imgSrc;
  image.alt = p.name || '';

  const imageWrap = image.parentElement;

  if (imageWrap) {
    let bgImg = imageWrap.querySelector('.detail-image-bg');

    if (!bgImg) {
      bgImg = document.createElement('img');
      bgImg.className = 'detail-image-bg';
      bgImg.alt = '';
      bgImg.setAttribute('aria-hidden', 'true');
      imageWrap.prepend(bgImg);
    }

    bgImg.src = imgSrc;
  }

  setText('detail-category', getCategoryLabel(getProductCategory(p)));

  setText(
    'detail-brand',
    [p.brand, p.manufacturer].filter(Boolean).join(' · ')
  );

  setText(
    'detail-name',
    p.name || [p.brand || p.manufacturer, p.model].filter(Boolean).join(' ')
  );

  setText(
    'detail-description',
    [p.shortDescription, p.description].filter(Boolean).join('\n\n')
  );

  setText(
    'detail-price',
    data.store?.showPrices === false
      ? ''
      : formatPrice(p.price, data.store?.currency)
  );

  const specs = getProductSpecs(p);
  const wrap = document.getElementById('specs');

  wrap.replaceChildren();

  for (const spec of specs) {
    const item = document.createElement('div');
    item.className = 'spec-item';

    const span = document.createElement('span');
    span.textContent = spec.label;

    const strong = document.createElement('strong');
    strong.textContent = spec.value;

    item.append(span, strong);
    wrap.append(item);
  }

  wrap.classList.toggle('hidden', specs.length === 0);

  // حذف زر الاتصال من صفحة تفاصيل المنتج
  document.getElementById('product-phone')?.remove();

  // إعداد زر واتساب فقط
  const wa = (
    data.store?.whatsapp || data.store?.phone || ''
  ).replace(/\D/g, '');

  const whatsappLink = document.getElementById('product-whatsapp');

  if (whatsappLink) {
    whatsappLink.href = wa
      ? `https://wa.me/${wa}?text=${encodeURIComponent(
          `أريد الاستفسار عن ${p.name || p.model}`
        )}`
      : '#';

    whatsappLink.classList.toggle('hidden', !wa);
  }

  document.getElementById('product-detail').classList.remove('hidden');
  document.getElementById('product-error').classList.add('hidden');

  document.title = `${p.name || 'المنتج'} | ${data.store?.name || ''}`;

  setText('year', new Date().getFullYear());
}

const params = new URLSearchParams(location.search);

if (params.get('preview') === '1') {
  const storeId = getStoreId();

  if (!storeId || !('BroadcastChannel' in window)) {
    document.getElementById('product-error').classList.remove('hidden');
  } else {
    const channel = new BroadcastChannel(
      `electric-catalog-preview-${storeId}`
    );

    channel.onmessage = event => {
      if (event.data?.type !== 'snapshot') return;

      try {
        renderProduct(event.data.data);
      } catch (error) {
        console.error(error);
        document.getElementById('product-detail').classList.add('hidden');
        document.getElementById('product-error').classList.remove('hidden');
      }
    };

    channel.postMessage({ type: 'preview-ready' });
  }
} else {
  try {
    renderProduct(await loadStore());
  } catch (error) {
    document.getElementById('product-error').classList.remove('hidden');
    console.error(error);
  }
}
