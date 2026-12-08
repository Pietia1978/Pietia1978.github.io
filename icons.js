const topicIcons = ['rocks', 'life', 'feeding', 'water', 'fish', 'river'];
const historyTopicIcons = ['prehistoric', 'city', 'river', 'pyramid', 'history', 'script'];

const activityIcons = {
  'Odkrywaj': 'book',
  'Ćwicz': 'pencil',
  'Eksperymentuj': 'flask',
  'Powtarzaj': 'cards',
  'Sprawdź się': 'checklist',
  'Klasyfikuj': 'sort',
  'Łańcuchy pokarmowe': 'chain',
  'Sieci pokarmowe - wersja łatwa': 'webBoard',
  'Sieci pokarmowe - wersja trudna': 'webBoardHard',
  'Co się stanie, gdy…?': 'predict',
  'Ułóż w kolejności': 'timeline',
  'Zbadaj źródło': 'evidence',
  'Moje postępy': 'progress',
  'Połącz w pary': 'pairs'
};

const iconShapes = {
  pairs: '<path d="M12 9h10m-10 16 10-16m-10 16h10"/><rect x="3" y="5" width="9" height="8" rx="2" fill="#b9ddbb"/><rect x="22" y="5" width="9" height="8" rx="2" fill="#f3c878"/><rect x="3" y="21" width="9" height="8" rx="2" fill="#9ad7ec"/><rect x="22" y="21" width="9" height="8" rx="2" fill="#d6e8aa"/>',
  progress: '<path d="M5 5v24h25"/><rect x="9" y="19" width="5" height="10" rx="1" fill="#9ad7ec"/><rect x="17" y="14" width="5" height="15" rx="1" fill="#a5d595"/><rect x="25" y="8" width="5" height="21" rx="1" fill="#f3c878"/>',
  history: '<path fill="#f3c878" d="M4 13 17 5l13 8ZM5 28h24v3H5z"/><path d="M8 16v10m6-10v10m6-10v10m6-10v10"/>',
  prehistoric: '<path fill="#f3c878" d="M17 5c1 6 8 8 8 15a8 8 0 0 1-16 0c0-4 3-7 5-9 0 3 2 3 2 3 2-3 2-6 1-9Z"/><path d="m6 29 22 3m0-3L6 32"/>',
  city: '<path fill="#eac796" d="M4 29v-8h5v-6h5V9h6v6h5v6h5v8Z"/><path d="M17 11v16m-4 0h8M3 30h28"/>',
  pyramid: '<path fill="#f5d894" d="M3 28 15 7l12 21H3Z"/><path d="m15 7 3 21m3-12 5-6 6 18h-5"/>',
  script: '<rect x="4" y="6" width="26" height="23" rx="4" fill="#eac796"/><path d="m9 12 7 0-5 3m8-3h6m-15 9h6m3 0 7 0-5 3"/>',
  timeline: '<path d="M4 23h26m-5-4 5 4-5 4"/><circle fill="#a5d595" cx="8" cy="15" r="3"/><circle fill="#f3c878" cx="17" cy="15" r="3"/><circle fill="#9ad7ec" cx="26" cy="15" r="3"/>',
  evidence: '<path fill="#f3c878" d="M5 5h17v24H5z"/><path d="M9 10h9m-9 5h6"/><circle fill="#9ad7ec" cx="21" cy="21" r="6"/><path d="m25 25 6 6"/>',
  rocks: '<path fill="#d9b795" d="m3 24 6-10 9 2 4 9-7 4H6Z"/><path fill="#bab8bd" d="m15 19 5-11h7l5 8-3 8h-9Z"/><path d="m5 23 9-3 5 5m2-13 5 2 3 4"/>',
  life: '<path fill="#a5d595" d="M17 25C8 27 3 21 4 12c8-1 14 3 13 13Zm1-3c-3-10 4-15 13-15 0 9-5 16-13 15Z"/><path d="M17 30v-9l-7-4m7 6 8-9"/>',
  feeding: '<path fill="#f3c878" d="M17 13c-5-5-12-2-12 5 0 5 4 12 8 12l4-2 4 2c4 0 8-7 8-12 0-7-7-10-12-5Z"/><path d="M17 13c0-4 2-7 5-9"/><path fill="#a5d595" d="M17 9C10 10 8 7 8 4c5-1 8 1 9 5Z"/>',
  water: '<path fill="#9ad7ec" d="M17 4C14 9 8 16 8 22a9 9 0 1 0 18 0c0-6-6-13-9-18Z"/><path d="M12 22c0 3 2 5 4 5"/>',
  fish: '<path fill="#9ad7ec" d="M24 13c-7-7-16-5-21 4 5 9 14 11 21 4l7 5V8Z"/><path d="M13 11c3 3 3 9 0 12"/><circle cx="9" cy="16" r="1" fill="#204b3c"/>',
  river: '<path fill="#b0d993" d="M3 9h28v18H3z"/><path stroke="#267696" stroke-width="4" d="M21 7c-24 6 14 10-1 16-3 1-7 2-7 5"/>',
  topic: '<path fill="#b9ddbb" d="M6 5h17l5 5v19H6z"/><path d="M22 5v7h6M10 17h13m-13 5h10"/>',
  chapter: '<path fill="#f5d894" d="M3 10h11l3 4h14v14H3z"/><path d="M7 10V6h17v8M9 20h15"/>',
  all: '<path fill="#a5d595" d="M4 13h8v15H4z"/><path fill="#f3c878" d="M12 7h8v21h-8z"/><path fill="#9ad7ec" d="m20 12 7-2 5 16-7 2Z"/><path d="M4 28h28"/>',
  book: '<path fill="#c2e0bd" d="M17 10C12 6 7 6 3 8v17c5-2 9-2 14 2 5-4 9-4 14-2V8c-4-2-9-2-14 2Z"/><path d="M17 10v17M7 13l6 1m8 0 6-1"/>',
  pencil: '<path fill="#f3c878" d="m7 21 14-14 6 6-14 14-8 2Z"/><path fill="#e9a29a" d="m21 7 3-3 6 6-3 3Z"/><path d="m7 21 6 6m-2-3 13-13"/>',
  flask: '<path fill="#d8eff3" d="M13 5h8v8l8 13c1 2 0 3-3 3H8c-3 0-4-1-3-3l8-13Z"/><path fill="#9ad7ec" d="M10 19h14l5 7c1 2 0 3-3 3H8c-3 0-4-1-3-3Z"/><path d="M11 5h12m-7 19h1"/>',
  cards: '<rect x="11" y="6" width="17" height="19" rx="3" fill="#9ad7ec"/><rect x="5" y="11" width="17" height="18" rx="3" fill="#d6e8aa"/><path d="M9 17h9m-9 5h6"/>',
  checklist: '<rect x="7" y="6" width="20" height="24" rx="3" fill="#d6e8aa"/><path d="M13 6V4h8v2m-9 9 2 2 3-4m-5 10 2 2 3-4m3-5h3m-3 8h3"/>',
  sort: '<path fill="#9ad7ec" d="M3 19h12v10H3z"/><path fill="#d6e8aa" d="M19 19h12v10H19z"/><path fill="#f3c878" d="m17 4 5 5-5 5-5-5Z"/><path d="m10 15-2 4m16-4 2 4"/>',
  chain: '<path fill="#bde1c6" d="M5 18l7-7a5 5 0 0 1 7 7l-7 7a5 5 0 0 1-7-7Z"/><path fill="#9ad7ec" d="m15 16 7-7a5 5 0 0 1 7 7l-7 7a5 5 0 0 1-7-7Z"/><path d="m12 22 10-10"/>',
  webBoard: '<path d="m9 10 16 0M9 10l16 14m-16 0 16 0" stroke="#9c7425"/><rect x="2" y="5" width="9" height="10" rx="2" fill="#c2e0bd"/><rect x="2" y="19" width="9" height="10" rx="2" fill="#c2e0bd"/><rect x="23" y="5" width="9" height="10" rx="2" fill="#f3c878"/><rect x="23" y="19" width="9" height="10" rx="2" fill="#eed1bf"/>',
  webBoardHard: '<path d="M7 18V8h20v10M17 8v10m-3-4 3 4 3-4" stroke="#9c7425"/><rect x="3" y="20" width="8" height="9" rx="2" fill="#c2e0bd"/><rect x="13" y="20" width="8" height="9" rx="2" fill="#f3c878"/><rect x="23" y="20" width="8" height="9" rx="2" fill="#eed1bf"/>',
  predict: '<path fill="#f3c878" d="M17 4C9 4 5 10 7 16c1 3 4 5 5 9h10c1-4 4-6 5-9 2-6-2-12-10-12Z"/><path d="M13 29h8m-7-17c0-4 7-4 7 0 0 2-4 2-4 5m0 4h.1"/>'
};

function iconButton(label, icon, onClick, parent) {
  const button = btn('', onClick, parent);
  button.className = 'icon-button';
  const img = el('img', '', button);
  img.alt = '';
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 34 34" fill="none" stroke="#204b3c" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'
    + iconShapes[icon] + '</svg>';
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  el('span', label, button);
  return button;
}
