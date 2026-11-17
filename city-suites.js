/* Offline controls for the original suite galleries, including their native loop setting. */
(() => {
  for (const slider of document.querySelectorAll('.city-suite-slider')) {
    const slides = [...slider.querySelectorAll('.swiper-slide')];
    const loop = slider.dataset.loop === 'true';
    const prev = slider.querySelector('.elementor-swiper-button-prev');
    const next = slider.querySelector('.elementor-swiper-button-next');
    const pagination = slider.querySelector('.swiper-pagination');
    let current = 0, startX = null, dragged = false, timer = null;
    const stop = () => { clearInterval(timer); timer = null; };
    const dots = pagination ? slides.map((_, index) => {
      const dot = document.createElement('button');
      dot.type = 'button'; dot.className = 'swiper-pagination-bullet';
      dot.setAttribute('aria-label', `Фото ${index + 1}`);
      dot.addEventListener('click', () => { stop(); show(index); });
      pagination.append(dot);
      return dot;
    }) : [];
    if (pagination) pagination.classList.add('swiper-pagination-bullets', 'swiper-pagination-horizontal');
    function show(index) {
      current = loop ? (index + slides.length) % slides.length : Math.max(0, Math.min(index, slides.length - 1));
      slides.forEach((slide, i) => {
        slide.hidden = i !== current;
        if (i === current) for (const image of slide.querySelectorAll('img[data-src]')) {
          image.src = image.dataset.src; image.removeAttribute('data-src');
        }
      });
      for (const [button, disabled] of [[prev, !loop && current === 0], [next, !loop && current === slides.length - 1]]) {
        button.disabled = disabled;
        button.classList.toggle('swiper-button-disabled', disabled);
      }
      dots.forEach((dot, i) => {
        dot.classList.toggle('swiper-pagination-bullet-active', i === current);
        dot.setAttribute('aria-current', String(i === current));
      });
      slider.setAttribute('aria-description', `Слайд ${current + 1} из ${slides.length}`);
    }
    prev.addEventListener('click', () => { stop(); show(current - 1); });
    next.addEventListener('click', () => { stop(); show(current + 1); });
    slider.addEventListener('keydown', event => {
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault(); stop(); show(current + (event.key === 'ArrowLeft' ? -1 : 1));
      }
    });
    slider.addEventListener('pointerdown', event => { stop(); startX = event.clientX; dragged = false; });
    slider.addEventListener('dragstart', event => event.preventDefault());
    slider.addEventListener('pointercancel', () => { startX = null; dragged = false; });
    slider.addEventListener('pointerup', event => {
      if (startX !== null && Math.abs(event.clientX - startX) > 40) {
        dragged = true; show(current + (event.clientX < startX ? 1 : -1));
      }
      startX = null;
    });
    slider.addEventListener('click', event => {
      if (dragged) { event.preventDefault(); event.stopPropagation(); dragged = false; }
    }, true);
    show(0);
    if (loop && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      timer = setInterval(() => { if (!document.hidden) show(current + 1); }, 5000);
      slider.addEventListener('pointerenter', stop);
      slider.addEventListener('focusin', stop);
    }
  }
})();
