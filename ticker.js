(() => {
  const ticker = document.querySelector('.dispatch');
  const button = ticker.querySelector('.dispatch-toggle');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const t = window.ZephyronLocale.text;
  let paused = motion.matches;

  function label() {
    const text = t(paused ? 'Включить анимацию' : 'Остановить анимацию');
    button.setAttribute('aria-label', text);
    button.title = text;
    button.setAttribute('aria-pressed', String(paused));
  }

  function update() {
    // When motion is disabled the strip remains manually scrollable.
    ticker.classList.toggle('is-moving', !motion.matches || !paused);
    ticker.toggleAttribute('data-paused', paused);
    document.body.classList.toggle('motion-paused', paused);
    document.dispatchEvent(new CustomEvent('zephyron-motion', {detail: {paused}}));
    label();
  }

  button.addEventListener('click', () => { paused = !paused; update(); });
  document.addEventListener('zephyron-language', label);
  motion.addEventListener('change', () => { paused = motion.matches; update(); });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => ticker.classList.toggle('in-frame',entry.isIntersecting)).observe(ticker);
  } else ticker.classList.add('in-frame');
  update();
})();
