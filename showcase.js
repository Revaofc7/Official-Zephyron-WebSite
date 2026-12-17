(() => {
  const lessMotion = matchMedia('(prefers-reduced-motion: reduce)');
  for (const gallery of document.querySelectorAll('[data-gallery]')) {
    const buttons = [...gallery.querySelectorAll('[data-sticker-file]')];
    const stage = gallery.querySelector('.sticker-stage');
    const label = gallery.querySelector('[data-sticker-label]');
    const position = gallery.querySelector('[data-sticker-position]');
    let selection = 0;
    let pending = 0;

    function select(index, focus = false) {
      if (focus) buttons[index].focus();
      if (selection === index) return;
      selection = index;
      const request = ++pending;
      const chosen = buttons[index];
      const name = chosen.getAttribute('aria-label');
      buttons.forEach((button, number) => button.setAttribute('aria-pressed', String(index === number)));
      label.textContent = name;
      position.textContent = `${index + 1} / ${buttons.length}`;
      const image = new Image(344, 344);
      image.alt = name;
      image.decoding = 'async';
      image.src = 'assets/skyri/' + chosen.dataset.stickerFile + '.webp';
      function show(ready) {
        if (request !== pending) return;
        ready.alt = chosen.getAttribute('aria-label');
        stage.replaceChildren(ready);
        if (!lessMotion.matches && typeof ready.animate === 'function') {
          ready.animate([{ opacity: 0.3, transform: 'translateY(12px) scale(.82) rotate(-8deg)' }, { opacity: 1, transform: 'none' }],
            { duration: 520, easing: 'cubic-bezier(.17,1.35,.35,1)' });
        }
      }
      const decoded = typeof image.decode === 'function' ? image.decode() : Promise.resolve();
      decoded.then(() => show(image), () => show(chosen.querySelector('img').cloneNode()));
    }

    document.addEventListener('zephyron-language', () => {
      const name = buttons[selection].getAttribute('aria-label');
      label.textContent = name;
      stage.querySelector('img').alt = name;
    });
    let startX, startY;
    stage.addEventListener('pointerdown', e => {
      startX=e.clientX;
      startY=e.clientY;
      stage.setPointerCapture(e.pointerId);
    });
    stage.addEventListener('dragstart', e => e.preventDefault());
    stage.addEventListener('pointerup', e => {
      const dx=e.clientX-startX;
      if(Math.abs(dx)>40 && Math.abs(dx)>Math.abs(e.clientY-startY))
        select((selection+buttons.length-Math.sign(dx))%buttons.length);
    });
    buttons.forEach((button, index) => {
      button.addEventListener('click', () => select(index, true));
      button.addEventListener('keydown', event => {
        const movement = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -6, ArrowDown: 6 }[event.key];
        if (movement === undefined && event.key !== 'Home' && event.key !== 'End') return;
        event.preventDefault();
        const next = event.key === 'Home' ? 0 : event.key === 'End' ? buttons.length - 1
          : (index + movement + buttons.length) % buttons.length;
        select(next, true);
      });
    });
  }
})();
