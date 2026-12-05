(() => {
  const ticker = document.querySelector('.dispatch');
  const button = ticker.querySelector('.dispatch-toggle');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const t = window.ZephyronLocale.text;
  let paused = false;

  function updateButton() {
    const label = t(paused ? 'Запустить ленту' : 'Остановить ленту');
    button.setAttribute('aria-label', label);
    button.setAttribute('title', label);
    button.setAttribute('aria-pressed', String(paused));
    ticker.toggleAttribute('data-paused', paused);
  }

  function updateMotion() {
    ticker.classList.toggle('is-moving', !motion.matches);
  }

  button.addEventListener('click', () => {
    paused = !paused;
    updateButton();
  });
  document.addEventListener('zephyron-language', updateButton);
  motion.addEventListener('change', updateMotion);
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => ticker.classList.toggle('in-frame', entry.isIntersecting));
    observer.observe(ticker);
  } else ticker.classList.add('in-frame');
  updateMotion();
  updateButton();
})();
