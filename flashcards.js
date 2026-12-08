function flashcardsForLesson(lesson) {
  return lesson.cards.map(([term, answer]) => ({
    term, answer, photos: conceptPhotos(lesson, term),
    key: JSON.stringify([lesson.id ?? lesson.title, term, answer])
  }));
}

function startFlashcards(cards, title) {
  const difficult = [];
  let index = 0;
  let remembered = 0;
  draw();

  function draw() {
    const panel = $('panel');
    panel.replaceChildren();
    el('h2', 'Powtarzaj · ' + title);
    if (index >= cards.length) {
      el('h3', 'Koniec powtórki');
      el('p', '„Umiem!”: ' + remembered + ' z ' + cards.length + ' · Do powtórki: ' + difficult.length);
      if (difficult.length) {
        el('h4', 'Fiszki do powtórki');
        const list = el('ul', '');
        difficult.forEach(card => el('li', card.term + ' — ' + card.answer, list));
      }
      if (difficult.length) btn('Powtórz trudne fiszki', () => startFlashcards(difficult, title));
      btn('Od nowa', () => startFlashcards(cards, title));
      return;
    }

    const item = cards[index];
    el('p', 'Fiszka ' + (index + 1) + ' z ' + cards.length);
    const card = btn('', turnCard);
    card.className = 'flashcard';
    const side = el('span', '', card);
    side.className = 'flashcard-side';
    const content = el('strong', '', card);
    const hint = el('span', '', card);
    hint.className = 'flashcard-side';
    const media = el('div', '');
    media.className = 'flashcard-media';
    const actions = el('div', '');
    actions.className = 'flashcard-actions';
    let flipped = false;
    let rated = false;
    const again = btn('Jeszcze nie pamiętam', () => rate(false), actions);
    const know = btn('Umiem!', () => rate(true), actions);
    know.className = 'flashcard-know';
    showSide();

    function showSide() {
      side.textContent = flipped ? 'Odpowiedź' : 'Pytanie';
      content.textContent = flipped ? item.answer : item.term;
      hint.textContent = flipped ? 'Dotknij, aby wrócić do pytania' : 'Dotknij, aby odwrócić kartę';
      showAnswerImages();
    }

    function showAnswerImages() {
      media.replaceChildren();
      if (flipped || rated) drawSourceGallery(media, item.photos);
    }

    function turnCard() {
      if (rated) return;
      flipped = !flipped;
      showSide();
    }

    function rate(correct) {
      if (rated) return;
      rated = true;
      if (correct) remembered++;
      else difficult.push(item);
      recordLearningAttempt(item.key, correct, again.textContent);
      const answer = el('div', '', panel);
      answer.className = 'flashcard';
      el('span', 'Odpowiedź', answer).className = 'flashcard-side';
      el('strong', item.answer, answer);
      answer.tabIndex = -1;
      card.replaceWith(answer);
      if (!flipped) showAnswerImages();
      again.remove();
      know.remove();
      btn('Dalej', () => { index++; draw(); }, actions);
      answer.focus();
    }
  }
}
