/* Shared navigation from the approved City / Fitness / SPA / Conservatory shell. */
(()=>{
const $=(s,root=document)=>root.querySelector(s);

  const header = $('.city-approved-header');
  const toggle = $('.elementor-menu-toggle', header);
  const menu = $('#city-mobile-menu');
  const desktop = () => innerWidth >= 1200;
  const items = [];
  function updateHeaderMetrics() {
    document.documentElement.style.setProperty('--city-header-height', header.getBoundingClientRect().height+'px');
    document.documentElement.style.setProperty('--city-layout-width', document.documentElement.clientWidth+'px');
  }
  function setExpanded(item, open) {
    if (open) items.forEach(other => { if (other !== item && other.nav === item.nav) setExpanded(other, false); });
    item.li.classList.toggle('is-expanded', open);
    item.button.setAttribute('aria-expanded', String(open));
  }
  function closeSubmenus() { items.forEach(item => setExpanded(item, false)); }
  function setMenu(open) {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    toggle.classList.toggle('elementor-active', open);
    menu.setAttribute('aria-hidden', String(!open));
    menu.inert = !open;
    if (!open) closeSubmenus();
  }
  header.querySelectorAll('li.menu-item-has-children').forEach((li, index) => {
    const link = li.querySelector(':scope > a');
    const submenu = li.querySelector(':scope > ul');
    if (!link || !submenu) return;
    link.querySelector('.sub-arrow')?.remove();
    link.removeAttribute('aria-expanded');
    const button = document.createElement('button');
    button.type = 'button'; button.className = 'city-submenu-toggle';
    button.setAttribute('aria-label', 'Разделы: '+link.textContent.trim());
    button.setAttribute('aria-expanded', 'false');
    submenu.id = 'city-submenu-'+index;
    button.setAttribute('aria-controls', submenu.id);
    button.innerHTML = '<svg class="city-nav-caret" viewBox="0 0 8 4" aria-hidden="true" focusable="false"><path d="M0 0H8L4 4Z"/></svg>';
    link.after(button);
    const item = { li, button, submenu, nav: li.closest('nav') }; items.push(item);
    button.addEventListener('click', () => setExpanded(item, !li.classList.contains('is-expanded')));
    li.addEventListener('mouseenter', () => { if (desktop()) setExpanded(item, true); });
    li.addEventListener('mouseleave', () => { if (desktop() && !submenu.contains(document.activeElement)) setExpanded(item, false); });
    li.addEventListener('focusout', event => { if (desktop() && !li.contains(event.relatedTarget)) setExpanded(item, false); });
    if (link.getAttribute('href') === '#pll_switcher') link.addEventListener('click', event => { event.preventDefault(); setExpanded(item, !li.classList.contains('is-expanded')); });
  });
  toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
  toggle.addEventListener('keydown', event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); toggle.click(); } });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !header.contains(event.target)) return;
    if (!desktop() && toggle.getAttribute('aria-expanded') === 'true') { setMenu(false); toggle.focus(); }
    else { const item = items.find(item => item.submenu.contains(event.target)); closeSubmenus(); item?.button.focus(); }
  });
  document.addEventListener('click', event => { if (!header.contains(event.target)) setMenu(false); });
  window.addEventListener('resize', () => { updateHeaderMetrics(); setMenu(false); }, { passive: true });
  updateHeaderMetrics();
  new ResizeObserver(updateHeaderMetrics).observe(header);
  // Original site's back-to-top threshold and icon, using the cached Woodmart font.
  const topButton = $('.city-top');
  function updateTopButton() {
    const visible = window.scrollY > 100;
    topButton.classList.toggle('button-show', visible);
    topButton.tabIndex = visible ? 0 : -1;
    topButton.setAttribute('aria-hidden', String(!visible));
  }
  window.addEventListener('scroll', updateTopButton, { passive: true });
  topButton.addEventListener('click', event => {
    event.preventDefault();
    window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  });
  updateTopButton();

})();
