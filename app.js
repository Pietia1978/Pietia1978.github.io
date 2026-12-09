const $ = id => document.getElementById(id);
const modes = ['Odkrywaj', 'Ćwicz', 'Eksperymentuj', 'Powtarzaj', 'Sprawdź się'];
let pack, L, mode = 'Odkrywaj', idx = 0, score = 0, questions = [], answered = false, progress = {};

function el(tag, text, parent = $('panel')) {
  const element = document.createElement(tag);
  element.textContent = text;
  parent.append(element);
  return element;
}

function btn(text, onClick, parent = $('panel')) {
  const button = el('button', text, parent);
  button.onclick = onClick;
  return button;
}

function save() {
  $('status').textContent = 'Poprawne odpowiedzi łącznie: ' + (progress[pack.id] || 0);
  try { localStorage.setItem('progress', JSON.stringify(progress)); } catch {}
}

function quizForLesson(lesson) {
  return lesson.quiz || lesson.cards.map(([term, answer]) => ({
    prompt: 'Co oznacza: ' + term + '?',
    answer,
    distractors: [...new Set(lesson.cards.map(card => card[1]).filter(value => value !== answer))]
  }));
}

let activeQuizItems = new Map();
let activeReview = null;
let quizAnswers = [];
let classAnswers = [];

function start(m, review = null) {
  mode = m;
  activeReview = review;
  quizAnswers = [];
  idx = score = 0;
  answered = false;
  if (m === 'Ćwicz' || m === 'Sprawdź się') {
    // Older packs provide only flashcards. Keep their options within the source lesson.
    const topicPools = scope.lessons.map(quizForLesson);
    activeQuizItems = new Map();
    topicPools.forEach((pool, index) => pool.forEach(question => {
      activeQuizItems.set(question, quizLearningKey(scope.lessons[index], question));
    }));
    if (review) {
      questions = review.questions;
      activeQuizItems = new Map(review.keys);
    } else if (m === 'Sprawdź się' && pack.balancedTests) {
      questions = selectBalancedTest(topicPools, 15);
    } else {
      questions = randomize(topicPools.flat());
      if (m === 'Sprawdź się') questions = questions.slice(0, 15);
    }
  }
  render();
}

function selectBalancedTest(topicPools, limit) {
  const shuffled = randomize(topicPools.flat());
  const selected = new Set();
  const coveredGroups = new Set();
  for (const question of shuffled) {
    if (selected.size === limit) break;
    if (question.testGroup && !coveredGroups.has(question.testGroup)) {
      coveredGroups.add(question.testGroup);
      selected.add(question);
    }
  }
  for (const topic of randomize(topicPools)) {
    if (selected.size === limit) break;
    if (!topic.some(question => selected.has(question))) selected.add(randomize(topic)[0]);
  }
  for (const question of shuffled) {
    if (selected.size === limit) break;
    selected.add(question);
  }
  return randomize([...selected]);
}

function render() {
  resetDiscoverPhotos();
  $('panel').replaceChildren();
  el('h2', activeReview ? 'Powtórka · ' + activeReview.title : mode + ' · ' + L.title);
  if (L.pages) el('small', 'Strony ' + L.pages);
  $('status').textContent = 'Poprawne odpowiedzi łącznie: ' + (progress[pack.id] || 0);

  if (mode === 'Odkrywaj' || mode === 'Eksperymentuj') {
    scope.lessons.forEach(lesson => {
      if (scope.lessons.length > 1) el('h3', lesson.title);
      if (mode === 'Odkrywaj') {
        el('p', lesson.note || '');
        lesson.discover?.forEach(section => {
          el('h4', section.title);
          el('p', section.text);
        });
        if (lesson.discover?.length) el('h4', 'Pojęcia do zapamiętania');
        lesson.cards.forEach(([term, meaning]) => {
          const concept = el('section', '');
          concept.className = 'discovery-concept';
          el(lesson.discover?.length ? 'h5' : 'h4', term, concept);
          el('p', meaning, concept);
          drawDiscoverGallery(concept, conceptPhotos(lesson, term));
        });
      } else {
        el('p', lesson.experiment || 'Przygotuj własną obserwację i zapisz wnioski.');
      }
    });
    if (mode === 'Eksperymentuj') el('p', 'Zapisz obserwację i wniosek w zeszycie.');
    return;
  }

  if (idx >= questions.length) {
    el('h3', `Wynik: ${score} / ${questions.length}`);
    btn('Spróbuj ponownie', () => start(mode, activeReview));
    if (quizAnswers.length) showAnswerSummary(quizAnswers);
    return;
  }

  const question = questions[idx];
  el('p', `Pytanie ${idx + 1} z ${questions.length}`);
  el('h3', question.prompt);
  const feedback = el('p', '');
  feedback.id = 'feedback';
  feedback.setAttribute('role', 'status');
  const controls = el('div', '');

  function answer(correct, choice) {
    if (answered) return;
    answered = true;
    if (choice !== undefined) {
      quizAnswers.push({ prompt: question.prompt, actual: choice, expected: question.answer });
      recordLearningAttempt(activeQuizItems.get(question), correct, choice);
    }
    if (correct) {
      score++;
      progress[pack.id] = (progress[pack.id] || 0) + 1;
      save();
    }
    feedback.textContent = correct ? 'Brawo!' : 'Poprawna odpowiedź: ' + question.answer;
    for (const button of controls.children) button.disabled = true;
    btn('Dalej', () => { idx++; answered = false; render(); });
  }

  if (question.distractors.length) {
    const options = randomize([question.answer, ...randomize(question.distractors).slice(0, 3)]);
    options.forEach(option => btn(option, () => answer(option === question.answer, option), controls));
  } else {
    btn('Pokaż odpowiedź', () => {
      controls.replaceChildren();
      feedback.textContent = question.answer;
      btn('Miałem dobrą odpowiedź', () => answer(true), controls);
      btn('Chcę to powtórzyć', () => answer(false), controls);
    }, controls);
  }
}

const CLASS_MODE = 'Klasyfikuj';
const CHAIN_MODE = 'Łańcuchy pokarmowe';
const WEB_MODE = 'Sieci pokarmowe - wersja łatwa';
const WEB_HARD_MODE = 'Sieci pokarmowe - wersja trudna';
const ECO_MODE = 'Co się stanie, gdy…?';
const TIMELINE_MODE = 'Ułóż w kolejności';
const SOURCE_MODE = 'Zbadaj źródło';
const PAIRS_MODE = 'Połącz w pary';
const PROGRESS_MODE = 'Moje postępy';
const subjects = [
  { id: 'nature', label: 'Przyroda', icon: 'life', file: 'pack.json', idPrefix: 'przyroda-1', storageKey: 'customPack' },
  { id: 'history', label: 'Historia', icon: 'history', file: 'history-pack.json', idPrefix: 'historia-1', storageKey: 'historyCustomPack' }
];
let activeSubject = subjects[0];
const bundledPacks = new Map();
let scopes, scope, pools;

function filterTasks(tasks, activeScope) {
  return (tasks || []).filter(task => task.topicIds
    ? activeScope.lessons.some(lesson => task.topicIds.includes(lesson.id))
    : activeScope.all);
}

function showSource(task) {
  const source = task.source;
  if (!source) return;
  if (source.kind === 'extension') el('small', 'Rozszerzenie podręcznika');
  else if (source.pages) el('small', 'Podręcznik, s. ' + source.pages);
}

function load(p) {
  pack = p;
  classIndex = 0;
  previousRounds = new Map();
  foodLast = {};
  ecoLast = null;
  const units = [...new Set(p.lessons.map(l => l.unit).filter(Boolean))];
  scopes = p.lessons.map(lesson => ({
    lesson, title: lesson.title, label: lesson.title,
    lessons: [lesson]
  }));
  scopes.push(...units.map(unit => ({
    title: unit, label: 'Cały dział – ' + unit, lessons: p.lessons.filter(l => l.unit === unit)
  })));
  scopes.push({ title: 'Cały pakiet', label: 'Cały pakiet', lessons: p.lessons, all: true });
  const topics = $('topics');
  topics.replaceChildren();
  scopes.forEach((entry, index) => {
    const lessonIcons = activeSubject.id === 'history' ? historyTopicIcons : topicIcons;
    const icon = entry.lesson ? (p.id === activeSubject.idPrefix
      ? lessonIcons[entry.lesson.id] : null) || 'topic' : entry.all ? 'all' : 'chapter';
    const button = iconButton(entry.label, icon, () => chooseScope(index, mode), topics);
    button.setAttribute('aria-controls', 'nav panel');
  });
  chooseScope(0, 'Odkrywaj');
}

function chooseScope(index, requestedMode) {
  scope = scopes[index];
  Array.from($('topics').children).forEach((button, position) => {
    button.setAttribute('aria-pressed', String(position === index));
  });
  L = scope.lesson || { title: scope.title, cards: scope.lessons.flatMap(l => l.cards) };
  pools = {
    classification: filterTasks(pack.classification, scope),
    chain: filterTasks(pack.food?.chains, scope),
    web: filterTasks(pack.food?.webs, scope),
    ecosystem: filterTasks(pack.ecosystems, scope),
    timelines: filterTasks(pack.timelines, scope),
    sources: filterTasks(pack.sources, scope),
    pairs: filterTasks(pack.pairs, scope)
  };
  classIndex = 0;
  const available = modes.filter(m => m !== 'Eksperymentuj' ||
    activeSubject.id === 'nature' || scope.lessons.some(lesson => lesson.experiment));
  if (pools.classification.length) available.push(CLASS_MODE);
  if (pools.chain.length) available.push(CHAIN_MODE);
  if (pools.web.length) available.push(WEB_MODE);
  if (pools.web.some(task => foodWebColumns(task.edges, false))) available.push(WEB_HARD_MODE);
  if (pools.ecosystem.length) available.push(ECO_MODE);
  if (pools.timelines.length) available.push(TIMELINE_MODE);
  if (pools.sources.length) available.push(SOURCE_MODE);
  if (pools.pairs.length) available.push(PAIRS_MODE);
  available.push(PROGRESS_MODE);
  const nav = $('nav');
  nav.replaceChildren();
  available.forEach(m => {
    iconButton(m, activityIcons[m], () => openMode(m), nav)
      .setAttribute('aria-controls', 'panel');
  });
  openMode(available.includes(requestedMode) ? requestedMode : 'Odkrywaj');
}

function openMode(m, review = null) {
  resetDiscoverPhotos();
  foodWebResizeObserver?.disconnect();
  mode = m;
  for (const button of $('nav').children) {
    button.setAttribute('aria-pressed', String(button.textContent === m));
  }
  $('status').textContent = 'Poprawne odpowiedzi łącznie: ' + (progress[pack.id] || 0);
  if (m === CLASS_MODE) {
    if (review) {
      classIndex = review.index;
      classRound = review.cards;
      classAnswers = [];
      classPos = classScore = 0;
      classLocked = false;
      drawClassification();
    } else newClassification();
  }
  else if (m === CHAIN_MODE || m === WEB_MODE || m === WEB_HARD_MODE) {
    foodType = m === CHAIN_MODE ? 'chain' : 'web';
    foodNew();
  } else if (m === ECO_MODE) ecoNew();
  else if (m === TIMELINE_MODE) startTimeline(pools.timelines);
  else if (m === SOURCE_MODE) startSourceStudy(pools.sources);
  else if (m === PAIRS_MODE) startPairs(review ? [review.task] : pools.pairs);
  else if (m === 'Powtarzaj') {
    startFlashcards(review?.cards || scope.lessons.flatMap(flashcardsForLesson), review?.title || scope.title);
  }
  else if (m === PROGRESS_MODE) renderLearningProgress();
  else start(m, review);
}

function nextTask(list, last) {
  const choices = list.filter(task => task !== last);
  return randomize(choices.length ? choices : list)[0];
}

function validPack(p) {
  if (!p?.id || !Array.isArray(p.lessons) || !p.lessons.length) return false;
  if (!p.lessons.every(l => l?.title && Array.isArray(l.cards) && l.cards.length &&
      l.cards.every(card => Array.isArray(card) && card.length === 2 && card.every(t => typeof t === 'string')))) return false;
  const nonEmptyText = value => typeof value === 'string' && value.trim().length > 0;
  if (p.balancedTests !== undefined && typeof p.balancedTests !== 'boolean') return false;
  if (!p.lessons.every(lesson => lesson.discover === undefined ||
    Array.isArray(lesson.discover) && lesson.discover.every(section =>
      section && nonEmptyText(section.title) && nonEmptyText(section.text)
    ))) return false;
  const normalized = value => value.trim().toLocaleLowerCase('pl');
  if (!p.lessons.every(lesson => lesson.quiz === undefined ||
    Array.isArray(lesson.quiz) && lesson.quiz.length > 0 && lesson.quiz.every(question =>
      question && nonEmptyText(question.prompt) && nonEmptyText(question.answer) &&
      (question.testGroup === undefined || nonEmptyText(question.testGroup)) &&
      Array.isArray(question.distractors) && question.distractors.length >= 1 &&
      question.distractors.every(nonEmptyText) &&
      new Set([question.answer, ...question.distractors].map(normalized)).size === question.distractors.length + 1
    ))) return false;
  const validTasks = (tasks, check) => tasks === undefined || Array.isArray(tasks) &&
    tasks.every(task => task && (task.topicIds === undefined ||
      Array.isArray(task.topicIds) && task.topicIds.length &&
      task.topicIds.every(id => p.lessons.some(l => l.id === id))) && check(task));
  const hasNode = key => Object.hasOwn(p.food?.nodes || {}, key) &&
    typeof p.food.nodes[key]?.name === 'string' && typeof p.food.nodes[key].svg === 'string';
  const validEdges = edges => Array.isArray(edges) && edges.length &&
    edges.every(edge => Array.isArray(edge) && edge.length === 2 && edge.every(hasNode) && edge[0] !== edge[1]);
  return validTasks(p.classification, task => task.title &&
    Array.isArray(task.categories) && task.categories.length && Array.isArray(task.items) &&
    task.items.length && task.items.every(item => item?.name && item.explanation && task.categories.includes(item.category))) &&
    validTasks(p.food?.chains, task => {
      const order = Array.isArray(task) ? task : task.order;
      return Array.isArray(order) && order.length >= 2 && new Set(order).size === order.length &&
        order.every(hasNode) && (task.distractors === undefined || Array.isArray(task.distractors) &&
          task.distractors.every(node => hasNode(node) && !order.includes(node)));
    }) &&
    validTasks(p.food?.webs, task => task.title && validEdges(task.edges)) &&
    validTasks(p.ecosystems, task => task.title && task.event && validEdges(task.edges) &&
      Array.isArray(task.questions) && task.questions.length &&
      task.questions.every(q => q && hasNode(q.node) && q.explanation &&
        ['mniej', 'bez zmian', 'więcej'].includes(q.answer))) &&
    validTasks(p.timelines, task => nonEmptyText(task.title) && nonEmptyText(task.prompt) &&
      Array.isArray(task.order) && task.order.length >= 2 && task.order.every(nonEmptyText) &&
      new Set(task.order).size === task.order.length && nonEmptyText(task.explanation)) &&
    validTasks(p.sources, task => nonEmptyText(task.title) && nonEmptyText(task.text) &&
      nonEmptyText(task.question) && nonEmptyText(task.answer)) &&
    validTasks(p.pairs, task => nonEmptyText(task.title) &&
      Array.isArray(task.labels) && task.labels.length === 2 && task.labels.every(nonEmptyText) &&
      Array.isArray(task.pairs) && task.pairs.length >= 2 &&
      task.pairs.every(pair => Array.isArray(pair) && pair.length === 2 && pair.every(nonEmptyText)) &&
      [0, 1].every(side => new Set(task.pairs.map(pair => normalized(pair[side]))).size === task.pairs.length));
}

$('import').onchange = async e => {
  const file = e.target.files[0];
  if (!file) return;
  const subject = activeSubject;
  try {
    const p = JSON.parse(await file.text());
    if (!validPack(p) || (p.subject && p.subject !== subject.id)) throw Error('Nieprawidłowy pakiet');
    localStorage.setItem(subject.storageKey, JSON.stringify(p));
    if (subject === activeSubject) {
      load(p);
      $('pack-status').textContent = 'Wczytano pakiet dla przedmiotu „' + subject.label + '”.';
    }
  } catch {
    if (subject === activeSubject) $('pack-status').textContent = 'Nie udało się wczytać pakietu dla tego przedmiotu.';
  } finally {
    e.target.value = '';
  }
};

$('default-pack').onclick = () => {
  try {
    const p = bundledPacks.get(activeSubject.id);
    localStorage.removeItem(activeSubject.storageKey);
    load(p);
    $('pack-status').textContent = 'Przywrócono pakiet „' + activeSubject.label + '”.';
  } catch {
    $('pack-status').textContent = 'Nie udało się wczytać pakietu.';
  }
};

async function loadBundledPack(subject) {
  const response = await fetch(subject.file);
  if (!response.ok) throw Error('Brak pakietu');
  const p = await response.json();
  if (!validPack(p)) throw Error('Nieprawidłowy pakiet');
  bundledPacks.set(subject.id, p);
}

function selectSubject(subject) {
  activeSubject = subject;
  for (const button of $('subjects').children) {
    button.setAttribute('aria-pressed', String(button.textContent === subject.label));
  }
  $('pack-status').textContent = '';
  let custom;
  try {
    localStorage.setItem('activeSubject', subject.id);
    custom = JSON.parse(localStorage.getItem(subject.storageKey) || 'null');
  } catch {}
  load(validPack(custom) ? custom : bundledPacks.get(subject.id));
}

async function init() {
  loadLearningProgress();
  let selected;
  try {
    progress = JSON.parse(localStorage.getItem('progress') || '{}') || {};
    selected = localStorage.getItem('activeSubject');
  } catch {}
  try {
    await Promise.all(subjects.map(loadBundledPack));
    subjects.forEach(subject => {
      iconButton(subject.label, subject.icon, () => {
        if (subject !== activeSubject) selectSubject(subject);
      }, $('subjects')).setAttribute('aria-controls', 'topics nav panel');
    });
    selectSubject(subjects.find(subject => subject.id === selected) || subjects[0]);
  } catch {
    $('panel').textContent = 'Nie udało się wczytać aplikacji. Otwórz ją przez serwer HTTP lub HTTPS.';
  }
}
// Generic classification engine: data-driven, no network assets.
let classIndex=0, classRound=[], classPos=0, classScore=0, classLocked=false, previousRounds=new Map();
function randomize(items) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
function newClassification(){let g=pools.classification[classIndex];let buckets=g.categories.map(c=>randomize(g.items.filter(x=>x.category===c)));let chosen=[];let target=Math.min(10,g.items.length);while(chosen.length<target&&buckets.some(b=>b.length)){for(let b of buckets)if(b.length&&chosen.length<target)chosen.push(b.pop())}let old=previousRounds.get(g)||[];if(chosen.every(x=>old.includes(x.name))){let extra=g.items.find(x=>!chosen.includes(x));if(extra){let i=chosen.findIndex(x=>x.category===extra.category);if(i>=0)chosen[i]=extra}}previousRounds.set(g,chosen.map(x=>x.name));classRound=randomize(chosen);classAnswers=[];classPos=classScore=0;classLocked=false;drawClassification()}
function drawClassification(){mode='Klasyfikuj';let p=$('panel');p.replaceChildren();el('h2','Klasyfikuj · '+scope.title);let groups=pools.classification;if(!groups.length){el('p','Ten pakiet nie zawiera ćwiczeń klasyfikacji.');return}let select=el('select','');select.setAttribute('aria-label','Rodzaj klasyfikacji');groups.forEach((g,i)=>{let o=el('option',g.title,select);o.value=i});select.value=classIndex;select.onchange=()=>{classIndex=+select.value;newClassification()};btn('Nowy zestaw',newClassification);showSource(groups[classIndex]);if(classPos>=classRound.length){el('h3',`Wynik: ${classScore} / ${classRound.length}`);showAnswerSummary(classAnswers);return}let g=groups[classIndex],item=classRound[classPos];el('p',`Obiekt ${classPos+1} z ${classRound.length} · Punkty: ${classScore}`);const cardRow=el('div','');cardRow.className='class-example';let card=el('div','',cardRow);card.className='class-card';card.draggable=true;card.ondragstart=e=>e.dataTransfer.setData('text/plain','classification');if(item.svg){let img=el('img','',card);img.alt='';img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(item.svg)}else if(item.icon){el('span',item.icon,card).setAttribute('aria-hidden','true')};el('h3',item.name,card);showSource(item);drawClassificationPhoto(cardRow,item);el('p',g.instruction || 'Przeciągnij kartę do kategorii lub wybierz kategorię.');let zones=el('div','');zones.className='class-zones';let feedback=el('p','');feedback.setAttribute('aria-live','polite');function answer(c){if(classLocked)return;classLocked=true;let correct=c===item.category;classAnswers.push({prompt:item.name,actual:c,expected:item.category});recordLearningAttempt(classificationLearningKey(g,item),correct,c);if(correct){classScore++;progress[pack.id]=(progress[pack.id]||0)+1;save()}feedback.textContent=(correct?'Brawo! ':'Poprawna kategoria: '+item.category+'. ')+item.explanation;zones.querySelectorAll('button').forEach(b=>{b.disabled=true;if(b.textContent===item.category)b.classList.add('correct')});btn('Następny obiekt',()=>{classPos++;classLocked=false;drawClassification()})}g.categories.forEach(c=>{let b=btn(c,()=>answer(c),zones);b.ondragover=e=>e.preventDefault();b.ondrop=e=>{e.preventDefault();if(e.dataTransfer.getData('text/plain')==='classification')answer(c)}})}
// Food exercises use the current scope for both chains and webs.
let foodType='chain', foodTask, foodExercise, foodPool=[], foodLinks=[], foodSelected=null, foodOrder=[], foodMessage='', foodDone=false, foodLast={};
let webPlacement;
let firstFoodOrder;

function foodNew() {
  const hard = mode === WEB_HARD_MODE;
  const tasks = hard ? pools.web.filter(task => foodWebColumns(task.edges, false)) : pools[foodType];
  foodExercise = nextTask(tasks, foodLast[mode]);
  foodLast[mode] = foodExercise;
  foodTask = foodType === 'chain' ? foodExercise.order || foodExercise : foodExercise;
  foodLinks = [];
  foodOrder = [];
  firstFoodOrder = undefined;
  foodSelected = null;
  foodMessage = '';
  foodDone = false;
  if (foodType === 'chain') {
    const distractors = foodExercise.distractors ??
      randomize(Object.keys(pack.food.nodes).filter(n => !foodTask.includes(n))).slice(0, 2);
    foodPool = randomize([...foodTask, ...distractors]);
  } else {
    foodPool = randomize([...new Set(foodTask.edges.flat())]);
  }
  webPlacement = hard ? {
    solution: foodWebColumns(foodTask.edges, false),
    placed: new Map(),
    columns: null
  } : null;
  foodDraw();
}
function foodDraw() {
  foodWebResizeObserver?.disconnect();
  const panel = $('panel');
  panel.replaceChildren();
  el('h2', mode + ' · ' + scope.title);
  btn('Nowe zadanie', foodNew);
  showSource(foodExercise);
  el('p', 'Strzałka prowadzi od pokarmu do organizmu, który go zjada.');
  const name = key => pack.food.nodes[key].name;
  if (foodType === 'chain') {
    const feedback = el('p', foodMessage);
    feedback.setAttribute('role', 'status');
    drawFoodChain();
    return;
  }
  el('h3', foodTask.title);
  if (webPlacement && !webPlacement.columns) {
    drawFoodWebPlacement(panel, webPlacement, foodPool, foodCard, foodDraw);
    return;
  }
  if (webPlacement) el('h4', 'Etap 2. Połącz karty strzałkami');
  el('p', 'Wybierz pokarm, a potem organizm, który go zjada. Połącz karty ' +
    foodTask.edges.length + ' strzałkami. Aby usunąć połączenie, dotknij strzałki.');
  const checkRow = el('div', '');
  checkRow.className = 'web-check-row';
  let firstLinks;
  let checked = false;
  const isCorrectLink = ([from, to]) =>
    foodTask.edges.some(([a, b]) => a === from && b === to);
  const check = btn('Sprawdź sieć', () => {
    if (foodDone) return;
    if (foodLinks.length) firstLinks ??= [...foodLinks];
    checked = true;
    const good = foodLinks.filter(isCorrectLink).length;
    if (good === foodTask.edges.length && good === foodLinks.length) {
      recordFoodSuccess();
      result.textContent = foodMessage;
      foodMessage = '';
      foodSelected = null;
      refresh();
      if (webPlacement?.firstRows) {
        showAnswerSummary(webPlacement.firstRows, 'Rozmieszczenie kart · pierwsza pełna próba');
      }
      showNetworkSummary(firstLinks, foodTask.edges, name);
      result.focus({ preventScroll: true });
    } else {
      result.textContent = 'Poprawne połączenia: ' + good + '. Do usunięcia lub zmiany: ' +
        (foodLinks.length - good) + '. Brakujące: ' + (foodTask.edges.length - good) + '.';
      refresh();
    }
  }, checkRow);
  const result = el('p', '', checkRow);
  result.setAttribute('role', 'status');
  result.tabIndex = -1;
  const feedback = el('p', foodMessage);
  feedback.className = 'web-feedback';
  feedback.setAttribute('role', 'status');

  const view = drawFoodWebBoard(panel, webPlacement?.columns || foodWebColumns(foodTask.edges),
    foodWebCard, Boolean(webPlacement), index => {
      removeLink(index);
      view.focusFirstCard({ preventScroll: true });
    });
  const linksHeading = el('h4', 'Twoje połączenia');
  const linksList = el('ul', '');
  linksList.className = 'web-links';
  const cancel = btn('Anuluj wybór', () => {
    foodSelected = null;
    foodMessage = 'Wybór anulowany. Wskaż pokarm.';
    refresh();
    view.focusFirstCard();
  });

  function foodWebCard(key, parent) {
    return foodCard(key, parent, () => {
      view.clearArrowSelection();
      if (foodSelected === null) {
        foodSelected = key;
        foodMessage = 'Wybierz organizm, który zjada: ' + name(key) + '.';
      } else {
        const source = foodSelected;
        foodSelected = null;
        if (source === key) foodMessage = 'Wybór anulowany. Wskaż pokarm.';
        else if (foodLinks.some(([a, b]) => a === source && b === key)) {
          foodMessage = 'To połączenie już istnieje.';
        } else {
          const reverseIndex = foodLinks.findIndex(([a, b]) => a === key && b === source);
          if (reverseIndex >= 0) foodLinks.splice(reverseIndex, 1);
          foodLinks.push([source, key]);
          checked = false;
          result.textContent = '';
          foodMessage = (reverseIndex >= 0 ? 'Zmieniono kierunek: ' : 'Dodano: ') +
            name(source) + ' → ' + name(key) + '.';
        }
      }
      refresh();
    });
  }

  function removeLink(index) {
    const [[a, b]] = foodLinks.splice(index, 1);
    view.clearArrowSelection();
    checked = false;
    result.textContent = '';
    foodMessage = 'Usunięto: ' + name(a) + ' → ' + name(b) + '.';
    refresh();
  }

  function refresh() {
    feedback.textContent = foodMessage;
    const verdicts = checked ? foodLinks.map(isCorrectLink) : [];
    view.update(foodLinks, foodSelected, foodDone, verdicts);
    linksHeading.textContent = 'Twoje połączenia (' + foodLinks.length + ')';
    linksList.replaceChildren();
    foodLinks.forEach(([a, b], index) => {
      const row = el('li', '', linksList);
      const verdict = checked ? (verdicts[index] ? ' (poprawne)' : ' (błędne)') : '';
      el('span', name(a) + ' → ' + name(b) + verdict, row);
      const remove = btn('Usuń', () => {
        removeLink(index);
        (linksList.children[index] || linksList.lastElementChild)?.querySelector('button').focus();
        if (!linksList.children.length) check.focus();
      }, row);
      remove.setAttribute('aria-label', 'Usuń połączenie: ' + name(a) + ' → ' + name(b));
      remove.disabled = foodDone;
    });
    cancel.hidden = foodSelected === null || foodDone;
    check.disabled = foodDone;
  }

  refresh();
}

function foodCard(key, parent, onClick) {
  const node = pack.food.nodes[key];
  const button = btn('', onClick, parent);
  button.className = 'food-card';
  const img = el('img', '', button);
  img.alt = '';
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(node.svg);
  el('span', node.name, button);
  return button;
}

function recordFoodSuccess() {
  if (!foodDone) {
    foodDone = true;
    progress[pack.id] = (progress[pack.id] || 0) + 1;
    save();
  }
  foodMessage = 'Brawo! Zadanie rozwiązane.';
}

function drawFoodChain() {
  const card = foodCard;
  function finish() { recordFoodSuccess(); foodDraw(); }
el('h3',foodExercise.title||'Ułóż łańcuch pokarmowy');el('p','Wybieraj karty w kolejności od producenta. Liczba ogniw: '+foodTask.length+'.'+(foodPool.length>foodTask.length?' Nie wszystkie karty pasują do tego modelu.':''));let row=el('div','');row.className='food-row';for(let i=0;i<foodTask.length;i++){if(i)el('span','→',row);if(foodOrder[i])card(foodOrder[i],row,()=>{}).disabled=true;else el('span','?',row).className='food-slot'}let pool=el('div','');pool.className='food-row';foodPool.filter(n=>!foodOrder.includes(n)).forEach(n=>{card(n,pool,()=>{if(foodDone)return;foodOrder.push(n);foodMessage='';foodDraw()}).disabled=foodDone||foodOrder.length===foodTask.length});btn('Cofnij',()=>{if(!foodDone){foodOrder.pop();foodMessage='';foodDraw()}}).disabled=foodDone;btn('Sprawdź',()=>{if(foodDone)return;if(foodOrder.length===foodTask.length)firstFoodOrder??=[...foodOrder];if(foodOrder.every((n,i)=>n===foodTask[i])&&foodOrder.length===foodTask.length)finish();else{let i=foodOrder.findIndex((n,i)=>n!==foodTask[i]);foodMessage=i<0?'Uzupełnij wszystkie ogniwa.':'Sprawdź ogniwo '+(i+1)+'. Czy pasuje do tego łańcucha?';foodDraw()}}).disabled=foodDone;
  if (foodDone) showAnswerSummary(sequenceSummary(foodTask, firstFoodOrder,
    key => pack.food.nodes[key].name), 'Pierwsza pełna próba');
}

// Ecosystem predictions: authored causal explanations, not numerical simulation.
let ecoLast=null,ecoTask=null,ecoAnswers={},ecoRecorded=false;
function ecoNew() {
  ecoTask = nextTask(pools.ecosystem, ecoLast);
  ecoLast = ecoTask;
  ecoAnswers = {};
  ecoRecorded = false;
  ecoDraw();
}
function ecoDraw(){mode='Co się stanie, gdy…?';let p=$('panel');p.replaceChildren();el('h2',mode+' · '+scope.title);if(!ecoTask){el('p','Ten pakiet nie zawiera zadań o zmianach w ekosystemie.');return}btn('Nowe zadanie',ecoNew);showSource(ecoTask);el('h3',ecoTask.title);el('p','Rozważ tylko pokazane zależności. Inne warunki pozostają bez zmian. W prawdziwej przyrodzie wynik może być inny.');let nodes=pack.food.nodes;let graph=el('div','');graph.className='eco-graph';graph.setAttribute('aria-label','Zależności pokarmowe');function tile(n,parent){let d=el('span','',parent);d.className='eco-tile';let im=el('img','',d);im.alt='';im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(nodes[n].svg);el('span',nodes[n].name,d)}ecoTask.edges.forEach(([a,b])=>{let r=el('div','',graph);r.className='eco-edge';tile(a,r);el('span','→',r);tile(b,r)});el('small','Strzałka: pokarm → konsument');el('h3',ecoTask.event);el('p','Jak zmieni się liczebność lub ilość każdego z poniższych organizmów albo pokarmów?');let qs=ecoTask.questions;let summary=el('p','');summary.setAttribute('aria-live','polite');function update(){let done=Object.keys(ecoAnswers).length;let correct=qs.filter((q,i)=>ecoAnswers[i]===q.answer).length;summary.textContent=`Odpowiedzi: ${done}/${qs.length} · Poprawne: ${correct}`;if(done===qs.length&&!ecoRecorded){ecoRecorded=true;progress[pack.id]=(progress[pack.id]||0)+correct;save();$('status').textContent='Poprawne odpowiedzi łącznie: '+progress[pack.id];el('h3',`Koniec zadania! Wynik: ${correct}/${qs.length}`);showAnswerSummary(qs.map((q,i)=>({prompt:nodes[q.node].name,actual:ecoAnswers[i],expected:q.answer})));btn('Kolejne zadanie',ecoNew)}}qs.forEach((q,i)=>{let r=el('section','');r.className='eco-question';tile(q.node,r);let controls=el('div','',r);let feedback=el('p','',r);feedback.setAttribute('aria-live','polite');function show(){let a=ecoAnswers[i];if(a===undefined)return;controls.querySelectorAll('button').forEach(b=>{b.disabled=true;if(b.dataset.answer===q.answer)b.classList.add('eco-correct');else if(b.dataset.answer===a)b.classList.add('eco-wrong')});feedback.textContent=(a===q.answer?'Brawo! ':'Nie tym razem. Poprawna odpowiedź: '+q.answer+'. ')+q.explanation;feedback.className='eco-feedback'}[['↓ Mniej','mniej'],['↔ Bez zmian','bez zmian'],['↑ Więcej','więcej']].forEach(([label,a])=>{let b=btn(label,()=>{if(ecoAnswers[i]!==undefined)return;ecoAnswers[i]=a;show();update()},controls);b.dataset.answer=a});show()});update()}

init();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(console.error);
