const learningStorageKey = 'learning-progress-v1';
let learningProgress = {};

function loadLearningProgress() {
  try {
    const saved = JSON.parse(localStorage.getItem(learningStorageKey) || '{}');
    if (saved && typeof saved === 'object' && !Array.isArray(saved)) learningProgress = saved;
  } catch {}
}

function quizLearningKey(lesson, question) {
  return JSON.stringify([lesson.id ?? lesson.title, question.prompt, question.answer]);
}

function classificationLearningKey(group, item) {
  return JSON.stringify([group.title, item.name, item.category]);
}

function learningRecordKey(key, activity = mode) {
  return JSON.stringify([activeSubject.id, pack.id, activity, key]);
}

function recordLearningAttempt(key, correct, choice) {
  if (!key) return;
  const recordKey = learningRecordKey(key);
  const record = learningProgress[recordKey] || { first: correct, attempts: 0 };
  record.attempts++;
  record.last = correct;
  record.lastAt = Date.now();
  if (!correct) record.lastMistake = choice;
  learningProgress[recordKey] = record;
  try { localStorage.setItem(learningStorageKey, JSON.stringify(learningProgress)); } catch {}
}

function learningSummary(keys, activity) {
  const distinct = [...new Set(keys)];
  const entries = distinct.map(key => [key, learningProgress[learningRecordKey(key, activity)]])
    .filter(([, record]) => record);
  const records = entries.map(([, record]) => record);
  const latestError = entries.filter(([, record]) => !record.last)
    .sort(([, a], [, b]) => b.lastAt - a.lastAt)[0];
  return {
    total: distinct.length,
    seen: records.length,
    first: records.filter(record => record.first).length,
    remembered: records.filter(record => record.last).length,
    repeat: records.reduce((sum, record) => sum + record.attempts - 1, 0),
    improved: records.filter(record => !record.first && record.last).length,
    pending: records.filter(record => !record.last).length,
    latestError: latestError && { prompt: JSON.parse(latestError[0])[1], choice: latestError[1].lastMistake }
  };
}

function quizProgressRows(lesson) {
  const groups = new Map();
  for (const question of quizForLesson(lesson)) {
    const label = question.testGroup || 'Pozostałe pytania';
    if (!groups.has(label)) groups.set(label, []);
    groups.get(label).push(question);
  }
  return Array.from(groups, ([label, list]) => {
    const keys = new Map(list.map(question => [question, quizLearningKey(lesson, question)]));
    const title = groups.size > 1 ? lesson.title + ' · ' + label : lesson.title;
    return {
      label: groups.size > 1 ? label : lesson.title,
      reviewTitle: title,
      groups: ['Ćwicz', 'Sprawdź się'].map(activity => learningSummary([...keys.values()], activity)),
      review: () => {
        const ordered = randomize(list).sort((a, b) => reviewRank(keys.get(a)) - reviewRank(keys.get(b)));
        openMode('Ćwicz', { title, keys, questions: ordered.slice(0, 6) });
      }
    };
  });
}

function reviewRank(key, activities = ['Ćwicz', 'Sprawdź się']) {
  const records = activities.map(activity => learningProgress[learningRecordKey(key, activity)]).filter(Boolean);
  const latest = records.sort((a, b) => b.lastAt - a.lastAt)[0];
  return latest ? (latest.last ? 2 : 0) : 1;
}

function renderLearningProgress() {
  const panel = $('panel');
  panel.replaceChildren();
  el('h2', PROGRESS_MODE + ' · ' + activeSubject.label);
  el('p', scope.title);
  el('p', 'Pierwsza odpowiedź liczy się osobno dla każdego pytania w danym trybie. Powtórki pokazują, ile razy wrócono do tych samych zadań.');
  const lessons = scope.lessons.map(lesson => ({ title: lesson.title, rows: quizProgressRows(lesson) }));
  const classification = pools.classification.map((group, index) => {
    const key = item => classificationLearningKey(group, item);
    return {
      label: group.title,
      groups: [learningSummary(group.items.map(key), CLASS_MODE)],
      review: () => {
        openMode(CLASS_MODE, { index, cards: randomize(group.items).sort((a, b) =>
          reviewRank(key(a), [CLASS_MODE]) - reviewRank(key(b), [CLASS_MODE])).slice(0, 10) });
      }
    };
  });
  const pairs = pools.pairs.map(task => ({
    label: task.title,
    groups: [learningSummary(task.pairs.map(pair => pairLearningKey(task, pair)), PAIRS_MODE)],
    review: () => openMode(PAIRS_MODE, { task })
  }));
  const flashcards = scope.lessons.map(lesson => {
    const cards = flashcardsForLesson(lesson);
    return {
      label: lesson.title,
      groups: [learningSummary(cards.map(card => card.key), 'Powtarzaj')],
      review: () => openMode('Powtarzaj', { title: lesson.title, cards: [...cards].sort((a, b) =>
        reviewRank(a.key, ['Powtarzaj']) - reviewRank(b.key, ['Powtarzaj'])).slice(0, 6) })
    };
  });
  const quizAndExercises = [...lessons.flatMap(lesson => lesson.rows), ...classification, ...pairs];
  const rows = [...quizAndExercises, ...flashcards];
  const strength = quizAndExercises.find(row => row.groups.some(group =>
    group.seen >= 3 && group.first / group.seen >= .75 && !group.pending));
  if (strength) {
    const success = el('div', '', panel);
    success.className = 'learning-recommendation';
    el('h3', 'Dobrze idzie', success);
    el('p', strength.label, success);
  }
  const next = rows.find(row => row.groups.some(group => group.pending)) ||
    rows.find(row => row.groups.every(group => !group.seen));
  if (next) {
    const recommendation = el('div', '', panel);
    recommendation.className = 'learning-recommendation';
    el('h3', next.groups.some(group => group.pending) ? 'Warto powtórzyć' : 'Spróbuj teraz', recommendation);
    el('p', next.reviewTitle || next.label, recommendation);
    addReviewButton(next, recommendation);
  }

  for (const lesson of lessons) {
    el('h3', lesson.title);
    drawProgressTable(lesson.rows, ['Ćwicz', 'Sprawdź się']);
  }
  if (classification.length) {
    el('h3', 'Klasyfikacja');
    drawProgressTable(classification, ['Klasyfikuj']);
  }
  if (pairs.length) {
    el('h3', PAIRS_MODE);
    drawProgressTable(pairs, [PAIRS_MODE]);
  }
  el('h3', 'Fiszki · samoocena');
  drawProgressTable(flashcards, ['Powtarzaj']);
}

function addReviewButton(row, parent) {
  const button = iconButton('Powtórz to', 'cards', row.review, parent);
  button.setAttribute('aria-label', 'Powtórz to: ' + row.label);
}

function drawProgressTable(rows, activities) {
  const wrap = el('div', '');
  wrap.className = 'learning-table-wrap';
  const table = el('table', '', wrap);
  table.className = 'learning-table';
  const header = el('tr', '', el('thead', '', table));
  for (const label of ['Zagadnienie', ...activities, 'Powtórka']) {
    el('th', label, header).setAttribute('scope', 'col');
  }
  const body = el('tbody', '', table);
  for (const row of rows) {
    const tr = el('tr', '', body);
    el('th', row.label, tr).setAttribute('scope', 'row');
    for (const [index, s] of row.groups.entries()) {
      const cell = el('td', '', tr);
      if (!s.seen) {
        el('span', 'Brak prób', cell);
        el('small', 'Przerobione: 0 z ' + s.total, cell);
        continue;
      }
      if (activities[index] === 'Powtarzaj') {
        el('strong', '„Umiem!”: ' + s.remembered + ' · Do powtórki: ' + s.pending, cell);
        el('small', 'Według ostatniej oceny każdej fiszki', cell);
        el('small', 'Ocenione: ' + s.seen + ' z ' + s.total + ' · Powtórki: ' + s.repeat, cell);
        if (s.improved) el('small', 'Zapamiętane po powtórce: ' + s.improved, cell);
        continue;
      }
      el('strong', s.first + ' z ' + s.seen + ' za pierwszym razem', cell);
      el('small', 'Przerobione: ' + s.seen + ' z ' + s.total + ' · Powtórki: ' + s.repeat, cell);
      if (s.improved) el('small', 'Poprawione przy kolejnej próbie: ' + s.improved, cell);
      if (s.latestError) {
        const detail = el('details', '', cell);
        el('summary', 'Ostatnia pomyłka do powtórki', detail);
        el('p', s.latestError.prompt, detail);
        el('small', 'Wybrano: ' + s.latestError.choice, detail);
      }
    }
    addReviewButton(row, el('td', '', tr));
  }
}
