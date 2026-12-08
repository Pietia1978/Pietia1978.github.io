function startTimeline(tasks, previous) {
  const task = nextTask(tasks, previous);
  const pool = randomize(task.order);
  if (pool.every((step, index) => step === task.order[index])) {
    [pool[0], pool[1]] = [pool[1], pool[0]];
  }
  const chosen = [];
  let solved = false;
  let message = '';
  let firstFullOrder;
  draw();

  function draw() {
    $('panel').replaceChildren();
    el('h2', TIMELINE_MODE + ' · ' + scope.title);
    el('h3', task.title);
    showSource(task);
    el('p', task.prompt);
    const sequence = el('ol', '');
    chosen.forEach(step => el('li', step, sequence));
    const choices = el('div', '');
    for (const step of pool.filter(value => !chosen.includes(value))) {
      btn(step, () => { chosen.push(step); message = ''; draw(); }, choices);
    }
    btn('Cofnij ostatni wybór', () => { chosen.pop(); message = ''; draw(); })
      .disabled = solved || !chosen.length;
    btn('Sprawdź kolejność', () => {
      if (chosen.length === task.order.length) firstFullOrder ??= [...chosen];
      const wrong = chosen.findIndex((step, index) => task.order[index] !== step);
      if (wrong >= 0) message = 'Sprawdź pozycję ' + (wrong + 1) + '.';
      else if (chosen.length < task.order.length) message = 'Uzupełnij wszystkie pozycje.';
      else {
        solved = true;
        progress[pack.id] = (progress[pack.id] || 0) + 1;
        save();
        message = 'Brawo! ' + task.explanation;
      }
      draw();
    }).disabled = solved;
    el('p', message).setAttribute('role', 'status');
    if (solved) showAnswerSummary(sequenceSummary(task.order, firstFullOrder), 'Pierwsza pełna próba');
    btn(solved ? 'Kolejne zadanie' : 'Nowe zadanie', () => startTimeline(tasks, task));
  }
}

function startSourceStudy(tasks, previous) {
  const task = nextTask(tasks, previous);
  $('panel').replaceChildren();
  el('h2', SOURCE_MODE + ' · ' + scope.title);
  el('h3', task.title);
  showSource(task);
  el('p', task.text);
  drawSourceGallery($('panel'), task.photos);
  el('h4', task.question);
  const explanation = el('p', '');
  explanation.setAttribute('role', 'status');
  const reveal = btn('Pokaż omówienie', () => {
    explanation.textContent = task.answer;
    reveal.disabled = true;
  });
  if (tasks.length > 1) btn('Kolejne zadanie', () => startSourceStudy(tasks, task));
}
