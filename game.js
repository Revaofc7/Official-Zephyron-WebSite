(() => {
  const t = window.ZephyronLocale.text;
  const faces = [
    { name: 'Радость', file: 'joy.webp' },
    { name: 'Смех', file: 'laughter.webp' },
    { name: 'Гордость', file: 'pride.webp' },
    { name: 'Удивление', file: 'surprise.webp' }
  ];
  const board = document.getElementById('game-board');
  const status = document.getElementById('game-status');
  const reset = document.getElementById('game-reset');
  let first = null;
  let attempts = 0;
  let pairs = 0;
  let pending = 0;
  let latestStatus;
  function show(message, fields) {
    latestStatus = [message, fields];
    status.textContent = t(message, fields);
  }
  function cardLabel(card, open) {
    const template = open ? 'Карточка {number}: {face}' : 'Карточка {number}, закрыта';
    return t(template, { number: card.dataset.position, face: t(faces[Number(card.dataset.face)].name) });
  }
  function flip(card, open) {
    const face = faces[Number(card.dataset.face)];
    card.textContent = open ? '' : '?';
    if (open) {
      const img = new Image(100, 100);
      img.src = 'assets/skyri/' + face.file;
      img.alt = '';
      img.decoding = 'async';
      card.append(img);
    }
    card.setAttribute('aria-label', cardLabel(card, open));
    card.setAttribute('aria-pressed', String(open));
  }
  function choose(card) {
    if (pending || card === first || card.dataset.matched) return;
    flip(card, true);
    if (!first) {
      first = card;
      show('Открой вторую карточку.');
      return;
    }
    attempts += 1;
    const previous = first;
    first = null;
    if (previous.dataset.face === card.dataset.face) {
      pairs += 1;
      for (const match of [previous, card]) {
        match.dataset.matched = 'true';
        match.setAttribute('aria-disabled', 'true');
      }
      if (pairs === faces.length) show('Все пары найдены. Попыток: {attempts}.', { attempts });
      else show('Пара найдена. Пары: {pairs} из {total}.', { pairs, total: faces.length });
      return;
    }
    show('Попробуй ещё.');
    pending = setTimeout(() => {
      flip(previous, false);
      flip(card, false);
      pending = 0;
    }, 800);
  }
  function start(moveFocus = false) {
    clearTimeout(pending);
    pending = attempts = pairs = 0;
    first = null;
    const order = [...faces.keys(), ...faces.keys()];
    for (let index = order.length - 1; index > 0; index--) {
      const swap = Math.floor(Math.random() * (index + 1));
      [order[index], order[swap]] = [order[swap], order[index]];
    }
    const cards = order.map((face, index) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.dataset.face = face;
      card.dataset.position = index + 1;
      flip(card, false);
      card.addEventListener('click', () => choose(card));
      return card;
    });
    board.replaceChildren(...cards);
    show('Открой две карточки.');
    if (moveFocus) cards[0].focus();
  }
  document.addEventListener('zephyron-language', () => {
    show(...latestStatus);
    for (const card of board.children) card.setAttribute('aria-label', cardLabel(card, card.getAttribute('aria-pressed') === 'true'));
  });
  reset.addEventListener('click', () => start(true));
  start();
})();
