/* Local page interactions. TravelLine is initialized separately by city-booking-native.js. */
(() => {
  'use strict';
  const $ = (s, root = document) => root.querySelector(s);
  const rooms = window.ARARAT_CITY_ROOMS || [];
  const search = $('#city-search');
  const booking = $('#city-booking-dialog');
  const form = $('form', booking);
  const gallery = $('#city-gallery');
  let previousFocus, galleryRoom, photoIndex = 0;
  const localDate = date => `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
  const tomorrow = value => { const d = new Date(value+'T12:00:00'); d.setDate(d.getDate()+1); return localDate(d); };
  const today = localDate(new Date());
  search.elements.arrival.value = today;
  search.elements.arrival.min = today;
  search.elements.departure.value = tomorrow(today);
  search.elements.departure.min = tomorrow(today);
  const isModalOpen = () => !!document.querySelector('dialog[open]');
  function openDialog(dialog) {
    previousFocus = document.activeElement;
    dialog.showModal();
    document.body.style.overflow = 'hidden';
  }
  for (const dialog of [booking, gallery]) {
    $('[data-close]', dialog).addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const r = dialog.getBoundingClientRect();
      if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close();
    });
    dialog.addEventListener('close', () => { if (!isModalOpen()) document.body.style.overflow = ''; previousFocus?.focus(); });
  }
  function updateOnlineLink() {
    const params = new URLSearchParams({ 'tl-booking-open': 'true' });
    if (form.elements.room.value) params.set('room-type', form.elements.room.value);
    // Category is the verified provider parameter. Dates/guest mapping must be integrated
    // with the production TravelLine API rather than inventing URL parameters.
    $('[data-online-booking]', form).href = 'https://araratparkhotel.ru/centr-goroda/?' + params;
  }
  function openBooking(room = '') {
    form.elements.room.value = room;
    for (const key of ['arrival', 'departure', 'adults']) form.elements[key].value = search.elements[key].value;
    form.elements.children.value = 0;
    form.elements.arrival.min = today;
    form.elements.departure.min = tomorrow(form.elements.arrival.value);
    $('[role=status]', form).textContent = '';
    form.elements.departure.setCustomValidity('');
    updateOnlineLink();
    openDialog(booking);
  }
  function syncDates(targetForm) {
    const arrival = targetForm.elements.arrival;
    const departure = targetForm.elements.departure;
    departure.setCustomValidity('');
    if (!arrival.value) return;
    departure.min = tomorrow(arrival.value);
    if (departure.value <= arrival.value) departure.value = tomorrow(arrival.value);
  }
  search.elements.arrival.addEventListener('change', () => syncDates(search));
  form.elements.arrival.addEventListener('change', () => syncDates(form));
  search.addEventListener('submit', event => {
    event.preventDefault();
    if (search.elements.departure.value <= search.elements.arrival.value) search.elements.departure.setCustomValidity('Выезд должен быть позже заезда.');
    if (search.reportValidity()) openBooking();
  });
  search.addEventListener('input', () => search.elements.departure.setCustomValidity(''));
  form.addEventListener('input', () => { form.elements.departure.setCustomValidity(''); $('[role=status]', form).textContent = ''; updateOnlineLink(); });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const departure = form.elements.departure;
    departure.setCustomValidity(departure.value <= form.elements.arrival.value ? 'Выезд должен быть позже заезда.' : '');
    if (!form.reportValidity()) return;
    $('[role=status]', form).textContent = 'Параметры выбраны. Это локальная версия: наличие и стоимость не запрашивались, бронирование не создано. На официальном сайте выберите эти даты и гостей повторно.';
  });
  function showPhoto() {
    const photo = galleryRoom.gallery[photoIndex];
    const img = $('.city-gallery__photo', gallery);
    img.src = photo.src; img.alt = photo.alt;
    $('#city-gallery-title').textContent = galleryRoom.name;
    $('[data-gallery-count]', gallery).textContent = `${photoIndex+1} / ${galleryRoom.gallery.length}`;
    $('figcaption', gallery).textContent = photo.alt;
  }
  function changePhoto(step) { photoIndex = (photoIndex + step + galleryRoom.gallery.length) % galleryRoom.gallery.length; showPhoto(); }
  for (const button of gallery.querySelectorAll('[data-step]')) button.addEventListener('click', () => changePhoto(Number(button.dataset.step)));
  gallery.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') { event.preventDefault(); changePhoto(event.key === 'ArrowRight' ? 1 : -1); }
  });
  document.addEventListener('click', event => {
    const room = event.target.closest('[data-book-room]');
    if (room) { event.preventDefault(); openBooking(room.dataset.bookRoom); return; }
    const image = event.target.closest('[data-gallery]');
    if (image) {
      galleryRoom = rooms.find(r => r.id === image.dataset.gallery);
      if (!galleryRoom) return;
      event.preventDefault(); photoIndex = Number(image.dataset.galleryIndex || 0); showPhoto(); openDialog(gallery);
      return;
    }
  });
  // Shared approved navigation, progressively enhanced without Elementor.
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
