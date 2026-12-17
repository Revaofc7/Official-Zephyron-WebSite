(() => {
  const items = [...document.querySelectorAll('[data-news]')];
  const selection = new URLSearchParams(location.search).get('id');
  const current = items.find(item => item.id === selection);
  if (current) {
    items.forEach(item => { item.hidden = item !== current; });
    const heading = current.querySelector('h2');
    heading.hidden = true;
    function setTitle() {
      const title = heading.textContent;
      document.querySelector('.page-head h1').textContent = title;
      document.title = title + ' — Zephyron';
    }
    setTitle();
    document.addEventListener('zephyron-language', setTitle);
  }
})();

(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window) || !Element.prototype.animate) return;
  const items = document.querySelectorAll('[data-reveal], .page-head, .feature-grid > *, .platform-grid > *, .highlights article, .release-section > *, .release-entry > *, .article-body > section, .footer-inner');
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      if (entry.target.hasAttribute('data-gauge')) entry.target.classList.add('in-view');
      entry.target.animate([{ transform: 'translateY(22px)', opacity: .36 }, { transform: 'none', opacity: 1 }],
        { duration: 680, easing: 'cubic-bezier(.2,.8,.2,1)' });
    }
  }, { threshold: .12 });
  items.forEach(item => observer.observe(item));
})();

// A soft reflection follows the pointer on glass surfaces.
if (matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)').matches) {
  for (const card of document.querySelectorAll('.card')) {
    card.addEventListener('pointermove',event=>{
      const rect=card.getBoundingClientRect();
      card.style.setProperty('--x',event.clientX-rect.left+'px');
      card.style.setProperty('--y',event.clientY-rect.top+'px');
    });
  }
}
