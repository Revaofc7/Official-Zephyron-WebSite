(() => {
  const panel = document.querySelector('[data-reels]');
  const targetRow = panel.querySelector('[data-reel-target]');
  const machine = panel.querySelector('[data-reel-machine]');
  const status = panel.querySelector('[data-reel-status]');
  const launch = panel.querySelector('[data-reel-launch]');
  const next = panel.querySelector('[data-reel-next]');
  const t = window.ZephyronLocale.text;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const faces = [
    ['joy', 'Радость'], ['laughter', 'Смех'], ['affection', 'Нежность'],
    ['pride', 'Гордость'], ['surprise', 'Удивление'], ['sleepiness', 'Сонливость']
  ];
  const puzzles = [[2, 4, 1], [3, 0, 5], [1, 2, 3], [4, 5, 0], [5, 3, 2], [4, 1, 0]];
  let round = 0;
  let moving = false;
  let checked = false;
  let targetImages = [];

  function asset(index, size, small = false) {
    const image = new Image(size, size);
    image.src = 'assets/skyri/' + faces[index][0] + (small ? '-small' : '') + '.webp';
    image.alt = '';
    image.decoding = 'async';
    image.draggable = false;
    return image;
  }

  function makeColumn(index) {
    const lane = document.createElement('div');
    lane.className = 'reel';
    lane.dataset.number = String(index + 1).padStart(2, '0');
    const viewport = document.createElement('div');
    viewport.className = 'reel-window';
    viewport.setAttribute('aria-hidden', 'true');
    const choice = document.createElement('button');
    choice.className = 'reel-choice';
    choice.type = 'button';
    const icon = document.createElement('span');
    icon.textContent = '↻';
    icon.setAttribute('aria-hidden', 'true');
    const choiceImage = asset(0, 34, true);
    choice.append(choiceImage, icon);
    lane.append(viewport, choice);
    machine.append(lane);
    return { lane, viewport, choice, choiceImage, selected: 0, shown: 0 };
  }

  const columns = puzzles[0].map((_, index) => makeColumn(index));

  function render() {
    const target = puzzles[round];
    const total = columns.filter(({ shown }, index) => shown === target[index]).length;
    const complete = checked && total === target.length;
    targetImages.forEach((image, index) => { image.alt = t(faces[target[index]][1]); });
    columns.forEach(({ lane, choice, selected, shown }, index) => {
      choice.setAttribute('aria-label', t('Выбранный стикер {number}: {face}. Нажми, чтобы сменить.', {
        number: index + 1, face: t(faces[selected][1])
      }));
      choice.disabled = moving || complete;
      if (!moving) lane.dataset.match = checked ? String(shown === target[index]) : '';
    });
    if (moving) status.textContent = t('Барабаны крутятся…');
    else if (complete) status.textContent = t('Комбинация собрана!');
    else if (checked) status.textContent = t('Совпадения: {count} из 3.', { count: total });
    else status.textContent = t('Подбери три стикера по образцу.');
    launch.setAttribute('aria-disabled', String(moving));
    launch.hidden = complete;
    next.hidden = !complete;
  }

  function setChoice(column, index) {
    column.selected = index;
    column.choiceImage.src = 'assets/skyri/' + faces[index][0] + '-small.webp';
  }

  function showFace(column, index) {
    column.shown = index;
    column.viewport.replaceChildren(asset(index, 210));
  }

  async function roll(column, index) {
    const finish = column.selected;
    if (!reduced.matches && typeof column.viewport.animate === 'function') {
      const strip = document.createElement('div');
      strip.className = 'reel-strip';
      const steps = 7 + index * 2;
      for (let step = 0; step < steps; step++) {
        strip.append(asset((column.shown + step) % faces.length, 210));
      }
      strip.append(asset(finish, 210));
      column.viewport.replaceChildren(strip);
      const distance = steps / (steps + 1) * 100;
      const animation = strip.animate(
        [{ transform: 'translateY(0)' }, { transform: 'translateY(-' + distance + '%)' }],
        { duration: 540 + index * 190, delay: index * 65, easing: 'cubic-bezier(.22,.7,.17,1)', fill: 'both' }
      );
      await animation.finished.catch(() => {});
    }
    showFace(column, finish);
    column.lane.dataset.match = String(finish === puzzles[round][index]);
  }

  function startRound() {
    checked = false;
    const target = puzzles[round];
    targetImages = target.map(face => asset(face, 54, true));
    targetRow.replaceChildren(...targetImages);
    columns.forEach((column, index) => {
      const initial = (target[index] + faces.length - 1 - index) % faces.length;
      setChoice(column, initial);
      showFace(column, initial);
    });
    render();
  }

  columns.forEach(column => column.choice.addEventListener('click', () => {
    checked = false;
    setChoice(column, (column.selected + 1) % faces.length);
    render();
  }));

  launch.addEventListener('click', async () => {
    if (moving) return;
    moving = true;
    machine.setAttribute('aria-busy', 'true');
    columns.forEach(({ lane }) => { lane.dataset.match = ''; });
    render();
    await Promise.all(columns.map(roll));
    moving = false;
    checked = true;
    machine.removeAttribute('aria-busy');
    const restoreFocus = document.activeElement === launch;
    render();
    if (restoreFocus && !next.hidden) next.focus({ preventScroll: true });
  });

  next.addEventListener('click', () => {
    round = (round + 1) % puzzles.length;
    startRound();
    columns[0].choice.focus({ preventScroll: true });
  });
  document.addEventListener('zephyron-language', render);
  startRound();
})();
