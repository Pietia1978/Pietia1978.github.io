function showAnswerSummary(rows, title = 'Podsumowanie odpowiedzi') {
  const section = el('section', '');
  section.className = 'answer-summary';
  el('h3', title, section);
  const correct = rows.filter(row => row.actual === row.expected);
  const wrong = rows.filter(row => row.actual !== row.expected);
  el('p', 'Poprawne: ' + correct.length + ' · Błędne: ' + wrong.length, section);
  if (wrong.length) {
    el('h4', 'Odpowiedzi do poprawy', section);
    const list = el('ul', '', section);
    for (const row of wrong) {
      const item = el('li', '', list);
      el('strong', row.prompt, item);
      el('div', 'Twoja odpowiedź: ' + row.actual, item);
      el('div', 'Poprawna odpowiedź: ' + row.expected, item);
    }
  }
  if (correct.length) {
    const details = el('details', '', section);
    el('summary', 'Zobacz poprawne odpowiedzi (' + correct.length + ')', details);
    const list = el('ul', '', details);
    for (const row of correct) el('li', row.prompt + ' — ' + row.expected, list);
  }
  return section;
}

function sequenceSummary(expected, submitted, name = value => value) {
  return expected.map((value, index) => ({
    prompt: 'Pozycja ' + (index + 1), expected: name(value), actual: name(submitted[index])
  }));
}

function showNetworkSummary(submitted, expected, name) {
  const contains = (list, [from, to]) => list.some(([a, b]) => a === from && b === to);
  const label = ([from, to]) => name(from) + ' → ' + name(to);
  const section = showAnswerSummary(submitted.map(edge => ({
    prompt: 'Strzałka', actual: label(edge),
    expected: contains(expected, edge) ? label(edge) : 'Tę strzałkę trzeba usunąć.'
  })), 'Strzałki · pierwsze sprawdzenie');
  const missing = expected.filter(edge => !contains(submitted, edge));
  if (missing.length) {
    el('h4', 'Brakujące poprawne strzałki (' + missing.length + ')', section);
    const list = el('ul', '', section);
    missing.forEach(edge => el('li', label(edge), list));
  }
}
