/* Компоновка только поисковых iframe. Календарь, гости и сервисная высота сохраняются. */
(() => {
  const cssURL = document.querySelector('script[data-ararat-booking-css]')?.dataset.araratBookingCss;
  if (!cssURL) return;
  const frames = new WeakSet();
  const documents = new WeakSet();
  function prepare(frame) {
    let doc;
    try { doc = frame.contentDocument; } catch (_) { return; }
    if (!doc || documents.has(doc)) return;
    function install() {
      if (!doc.head || !doc.querySelector('.sfl-container')) return false;
      doc.documentElement.classList.add('ararat-booking-frame');
      const link = doc.createElement('link');
      link.rel = 'stylesheet'; link.href = new URL(cssURL, window.document.baseURI).href;
      link.id = 'ararat-booking-compact';
      doc.head.appendChild(link);
      return true;
    }
    documents.add(doc);
    if (!install()) {
      const observer = new MutationObserver(() => {
        if (install()) observer.disconnect();
      });
      observer.observe(doc, {childList:true, subtree:true});
    }
  }
  function discover() {
    document.querySelectorAll('#tl-search-form iframe, #tl-search-form-inner iframe').forEach(frame => {
      if (!frames.has(frame)) {
        frames.add(frame);
        frame.addEventListener('load', () => prepare(frame));
      }
      prepare(frame);
    });
  }
  function init() {
    new MutationObserver(discover).observe(document.body, {childList:true, subtree:true});
    discover();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
