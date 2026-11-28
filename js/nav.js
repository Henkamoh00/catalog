/* مسار شعار المنصة. اتركه فارغاً لعرض علامة المربعات الافتراضية.
   أمثلة: 'assets/platform-logo.svg' أو 'https://example.com/logo.png' */
const PLATFORM_LOGO = '';

/* ---------- شعار المنصة (يظهر في الصفحة التعريفية فقط) ---------- */
(function applyPlatformLogo() {
  if (!PLATFORM_LOGO || new URLSearchParams(location.search).has('store')) return;

  let src = '';
  try {
    const url = new URL(PLATFORM_LOGO, location.href);
    if (url.protocol === 'http:' || url.protocol === 'https:') src = url.href;
  } catch (error) {
    src = '';
  }
  if (!src) return;

  const targets = [
    document.getElementById('store-logo'),
    document.querySelector('.footer-brand .brand-symbol')
  ];

  for (const target of targets) {
    if (!target) continue;

    let img = target;
    if (target.tagName !== 'IMG') {
      img = document.createElement('img');
      img.className = 'store-logo';
      img.alt = 'شعار المنصة';
      target.append(img);
    }

    img.addEventListener('error', () => img.classList.add('hidden'));
    img.addEventListener('load', () => img.classList.remove('hidden'));
    img.src = src;
  }
})();

/* ---------- قائمة الهاتف ---------- */
const toggle = document.getElementById('nav-toggle');

if (toggle) {
  const closeMenu = () => {
    toggle.checked = false;
  };

  const nav = document.querySelector('.main-nav');
  if (nav) {
    nav.addEventListener('click', (event) => {
      if (event.target.closest('a')) closeMenu();
    });
  }

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeMenu();
  });

  document.addEventListener('click', (event) => {
    if (toggle.checked && !event.target.closest('.site-header')) closeMenu();
  });

  window.matchMedia('(min-width: 900px)').addEventListener('change', closeMenu);
}