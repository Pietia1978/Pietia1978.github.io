function pairLearningKey(task, pair) {
  return JSON.stringify([task.title, pair[0], pair[1]]);
}

function startPairs(tasks, previous) {
  const task = nextTask(tasks, previous);
  const leftOrder = randomize(task.pairs);
  const rightOrder = randomize(task.pairs);
  if (rightOrder.every((pair, index) => pair === leftOrder[index])) {
    [rightOrder[0], rightOrder[1]] = [rightOrder[1], rightOrder[0]];
  }
  const panel = $('panel');
  panel.replaceChildren();
  el('h2', PAIRS_MODE + ' · ' + scope.title);
  el('h3', task.title);
  showSource(task);
  el('p', 'Wybierz kartę z lewej kolumny, a potem dopasuj do niej kartę z prawej.');
  const count = el('p', '');
  const feedback = el('p', '');
  feedback.className = 'pairs-feedback';
  feedback.setAttribute('role', 'status');
  feedback.tabIndex = -1;
  const board = el('div', '', panel);
  board.className = 'pairs-board';
  const left = el('section', '', board);
  const right = el('section', '', board);
  el('h4', task.labels[0], left);
  el('h4', task.labels[1], right);
  const matched = new Set();
  const firstChoices = new Map();
  let selected = null;
  const leftButtons = new Map(leftOrder.map(pair => [pair, btn(pair[0], () => {
    selected = selected === pair ? null : pair;
    feedback.textContent = selected ? 'Dopasuj do karty „' + pair[0] + '”.' : '';
    refresh();
  }, left)]));
  const rightButtons = new Map(rightOrder.map(pair => [pair, btn(pair[1], () => {
    if (!selected || matched.has(pair)) return;
    const correct = selected === pair;
    if (!firstChoices.has(selected)) firstChoices.set(selected, pair[1]);
    recordLearningAttempt(pairLearningKey(task, selected), correct, pair[1]);
    if (!correct) {
      feedback.textContent = 'Ta para nie pasuje. Spróbuj wybrać inną kartę z prawej.';
      return;
    }
    matched.add(pair);
    leftButtons.get(pair).textContent = matched.size + '. ' + pair[0];
    rightButtons.get(pair).textContent = matched.size + '. ' + pair[1];
    selected = null;
    progress[pack.id] = (progress[pack.id] || 0) + 1;
    save();
    const complete = matched.size === task.pairs.length;
    feedback.textContent = 'Pasuje: ' + pair[0] + ' → ' + pair[1] +
      (complete ? '. Wszystkie pary są połączone!' : '.');
    refresh();
    if (complete) {
      showAnswerSummary(task.pairs.map(([prompt, expected], index) => ({
        prompt, expected, actual: firstChoices.get(task.pairs[index])
      })), 'Pierwsze dopasowanie każdej pary');
      feedback.focus({ preventScroll: true });
    }
    else leftButtons.get(leftOrder.find(candidate => !matched.has(candidate)))
      .focus({ preventScroll: true });
  }, right)]));
  if (tasks.length > 1) btn('Kolejny zestaw', () => startPairs(tasks, task));
  else btn('Od nowa', () => startPairs(tasks));
  refresh();

  function refresh() {
    count.textContent = 'Połączone pary: ' + matched.size + ' z ' + task.pairs.length;
    for (const [pair, button] of leftButtons) {
      button.disabled = matched.has(pair);
      button.setAttribute('aria-pressed', String(selected === pair));
      button.classList.toggle('pair-matched', matched.has(pair));
    }
    for (const [pair, button] of rightButtons) {
      button.disabled = selected === null || matched.has(pair);
      button.classList.toggle('pair-matched', matched.has(pair));
    }
  }
}
