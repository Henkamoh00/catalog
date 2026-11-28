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