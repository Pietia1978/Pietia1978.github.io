const webSvgNamespace = 'http://www.w3.org/2000/svg';
let foodWebResizeObserver;

function updateWebCards(cards, selected, done) {
  for (const [key, card] of cards) {
    card.disabled = done;
    card.setAttribute('aria-pressed', String(key === selected));
  }
}

function foodWebColumns(edges, allowCycles = true) {
  const keys = [...new Set(edges.flat())];
  const incoming = new Map(keys.map(key => [key, 0]));
  const outgoing = new Map(keys.map(key => [key, []]));
  for (const [from, to] of edges) {
    incoming.set(to, incoming.get(to) + 1);
    outgoing.get(from).push(to);
  }

  const columns = [];
  let column = keys.filter(key => incoming.get(key) === 0);
  while (column.length) {
    columns.push(column);
    const next = new Set();
    for (const key of column) {
      for (const to of outgoing.get(key)) {
        const remaining = incoming.get(to) - 1;
        incoming.set(to, remaining);
        if (remaining === 0) next.add(to);
      }
    }
    column = [...next];
  }
  // An imported network may contain cycles. Keep those cards on the board as well.
  const unresolved = keys.filter(key => incoming.get(key) > 0);
  if (unresolved.length && !allowCycles) return null;
  if (unresolved.length) columns.push(unresolved);
  return columns;
}

function createFoodWebGrid(parent, count, labelColumns) {
  const viewport = el('div', '', parent);
  viewport.className = 'web-board-viewport';
  const board = el('div', '', viewport);
  board.className = 'web-board';
  board.style.setProperty('--web-columns', count);
  const columns = Array.from({ length: count }, (_, index) => {
    const column = el('div', '', board);
    column.className = 'web-board-column';
    column.dataset.tier = String(Math.min(index, 2));
    if (labelColumns) el('h5', 'Kolumna ' + (index + 1), column);
    return column;
  });
  return { board, columns };
}

function drawFoodWebPlacement(parent, placement, keys, makeCard, onComplete) {
  el('h4', 'Etap 1. Rozmieść karty w kolumnach', parent);
  el('p', 'Wybierz kartę, a potem kolumnę. W pierwszej kolumnie umieść pokarm, do którego w tym modelu nie prowadzi żadna strzałka. Dla każdej kolejnej karty policz, ile kart ma najdłuższy łańcuch, który się na niej kończy. Ta liczba wskazuje kolumnę.', parent);
  const checkRow = el('div', '', parent);
  checkRow.className = 'web-check-row';
  btn('Sprawdź rozmieszczenie', checkPlacement, checkRow);
  const result = el('p', '', checkRow);
  result.setAttribute('role', 'status');
  const status = el('p', '', parent);
  status.setAttribute('role', 'status');
  const pool = el('div', '', parent);
  pool.className = 'food-row web-placement-pool';
  pool.setAttribute('aria-label', 'Karty do rozmieszczenia');
  const { columns } = createFoodWebGrid(parent, placement.solution.length, true);
  const { placed } = placement;
  let selected = null;
  const cards = new Map(keys.map(key => [key, makeCard(key, pool, () => {
    selected = selected === key ? null : key;
    refresh();
  })]));
  const targets = columns.map((column, index) => btn('Umieść tutaj', () => {
    if (selected === null) return;
    const key = selected;
    const moved = placed.get(key) !== index;
    if (moved) {
      placed.delete(key);
      placed.set(key, index);
      column.append(cards.get(key));
      result.textContent = '';
    }
    selected = null;
    refresh();
    cards.get(key).focus({ preventScroll: true });
  }, column));
  targets.forEach((button, index) => {
    button.className = 'web-placement-target';
    button.setAttribute('aria-label', 'Umieść w kolumnie ' + (index + 1));
  });
  refresh();

  function refresh() {
    updateWebCards(cards, selected, false);
    targets.forEach(button => { button.disabled = selected === null; });
    status.textContent = 'Rozmieszczone karty: ' + placed.size + '/' + keys.length + '. ' +
      (selected === null ? 'Wybierz kartę. Aby ją przenieść, dotknij jej ponownie.'
        : 'Wybierz kolumnę dla karty: ' + pack.food.nodes[selected].name + '.');
  }

  function checkPlacement() {
    if (placed.size !== keys.length) {
      result.textContent = 'Rozmieść jeszcze ' + (keys.length - placed.size) + ' kart.';
      return;
    }
    placement.firstRows ??= placement.solution.flatMap((column, index) => column.map(key => ({
      prompt: pack.food.nodes[key].name,
      actual: 'Kolumna ' + (placed.get(key) + 1),
      expected: 'Kolumna ' + (index + 1)
    })));
    const wrong = placement.solution.flatMap((column, index) =>
      column.filter(key => placed.get(key) !== index));
    if (wrong.length) {
      result.textContent = 'Sprawdź kolumny tych kart: ' +
        wrong.map(key => pack.food.nodes[key].name).join(', ') + '.';
      return;
    }
    placement.columns = columns.map((_, index) =>
      [...placed.keys()].filter(key => placed.get(key) === index));
    onComplete();
    const heading = parent.querySelector('h4');
    heading.tabIndex = -1;
    heading.focus();
  }
}

function drawFoodWebBoard(parent, groups, makeCard, labelColumns, onRemove) {
  const { board, columns } = createFoodWebGrid(parent, groups.length, labelColumns);
  const cards = new Map();
  const tiers = new Map();

  groups.forEach((keys, index) => {
    const column = columns[index];
    keys.forEach(key => {
      const card = makeCard(key, column);
      cards.set(key, card);
      tiers.set(key, index);
    });
  });

  const graph = document.createElementNS(webSvgNamespace, 'svg');
  graph.classList.add('web-board-arrows');
  graph.setAttribute('aria-hidden', 'true');
  board.append(graph);
  const defs = document.createElementNS(webSvgNamespace, 'defs');
  const arrowColors = { unchecked: '#000', correct: '#16723c', incorrect: '#b42318' };
  for (const [status, color] of Object.entries(arrowColors)) {
    const marker = document.createElementNS(webSvgNamespace, 'marker');
    for (const [key, value] of Object.entries({
      id: 'web-board-arrow-' + status, viewBox: '0 0 10 10', refX: '9', refY: '5',
      markerWidth: '7', markerHeight: '7', orient: 'auto'
    })) marker.setAttribute(key, value);
    const tip = document.createElementNS(webSvgNamespace, 'path');
    tip.setAttribute('d', 'M0 0 L10 5 L0 10 Z');
    tip.setAttribute('fill', color);
    marker.append(tip);
    defs.append(marker);
  }
  graph.append(defs);
  let selectedLink = null;
  let anchor;
  let done = false;
  const remove = btn('Usuń strzałkę', () => {
    const index = links.indexOf(selectedLink);
    if (!done && index >= 0) onRemove(index);
  }, board);
  remove.className = 'web-arrow-remove';
  remove.hidden = true;

  const paths = document.createElementNS(webSvgNamespace, 'g');
  graph.append(paths);

  let links = [];
  let verdicts = [];
  function drawArrows() {
    const bounds = board.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    graph.setAttribute('viewBox', '0 0 ' + bounds.width + ' ' + bounds.height);
    const rectangles = new Map(Array.from(cards, ([key, card]) => {
      const r = card.getBoundingClientRect();
      return [key, {
        left: r.left - bounds.left, right: r.right - bounds.left,
        centerY: (r.top + r.bottom) / 2 - bounds.top
      }];
    }));
    paths.replaceChildren();
    links.forEach((link, index) => {
      const [from, to] = link;
      const a = rectangles.get(from);
      const b = rectangles.get(to);
      const offset = tiers.get(to) - tiers.get(from);
      const path = document.createElementNS(webSvgNamespace, 'path');
      const shape = foodWebArrowPath(a, b, offset, bounds.height, index);
      path.setAttribute('d', shape);
      const status = verdicts[index] === undefined ? 'unchecked'
        : (verdicts[index] ? 'correct' : 'incorrect');
      path.setAttribute('stroke', arrowColors[status]);
      path.setAttribute('marker-end', 'url(#web-board-arrow-' + status + ')');
      path.classList.toggle('web-arrow-selected', link === selectedLink);
      paths.append(path);

      if (!done) {
        const target = document.createElementNS(webSvgNamespace, 'path');
        target.setAttribute('d', shape);
        target.classList.add('web-arrow-target');
        target.addEventListener('click', event => {
          selectedLink = selectedLink === link ? null : link;
          const currentBounds = board.getBoundingClientRect();
          anchor = { x: event.clientX - currentBounds.left, y: event.clientY - currentBounds.top };
          remove.setAttribute('aria-label', 'Usuń strzałkę: ' +
            pack.food.nodes[from].name + ' → ' + pack.food.nodes[to].name);
          drawArrows();
        });
        paths.append(target);
      }
    });
    remove.hidden = selectedLink === null;
    if (!remove.hidden) {
      const viewport = board.parentElement.getBoundingClientRect();
      const left = Math.max(0, viewport.left - bounds.left);
      const right = Math.min(bounds.width, viewport.right - bounds.left);
      const position = Math.max(left, Math.min(anchor.x, right - remove.offsetWidth));
      remove.style.left = position + 'px';
      remove.style.top = Math.max(0, Math.min(anchor.y + 10, bounds.height - remove.offsetHeight)) + 'px';
    }
  }

  foodWebResizeObserver = new ResizeObserver(drawArrows);
  foodWebResizeObserver.observe(board);
  for (const card of cards.values()) foodWebResizeObserver.observe(card);

  return {
    focusFirstCard(options) { cards.values().next().value.focus(options); },
    clearArrowSelection() { selectedLink = null; },
    update(nextLinks, selected, completed, nextVerdicts) {
      links = nextLinks;
      done = completed;
      if (done || !links.includes(selectedLink)) selectedLink = null;
      verdicts = nextVerdicts;
      updateWebCards(cards, selected, done);
      drawArrows();
    }
  };
}

function foodWebArrowPath(a, b, offset, height, index) {
  const ay = a.centerY;
  const by = b.centerY;
  if (offset === 0) {
    const lane = Math.max(a.right, b.right) + 10 + (index % 3) * 3;
    return `M ${a.right} ${ay} H ${lane} V ${by} H ${b.right + 3}`;
  }
  const direction = Math.sign(offset);
  const start = direction > 0 ? a.right : a.left;
  const end = (direction > 0 ? b.left : b.right) - 3 * direction;
  if (Math.abs(offset) === 1) return `M ${start} ${ay} L ${end} ${by}`;

  // Route long jumps beneath intermediate cards.
  const lane = height - 8 - (index % 4) * 5;
  const leave = start + 10 * direction;
  const enter = end - 10 * direction;
  return `M ${start} ${ay} H ${leave} V ${lane} H ${enter} V ${by} H ${end}`;
}
