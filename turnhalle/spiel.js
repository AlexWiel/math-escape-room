'use strict';

const puzzles = {
  sprossenwand: {
    title: 'Sprossenwand',
    clue: 'Links unter den Fenstern führen hölzerne Sprossen nach oben.',
    question: 'In einer Übung steigt Mia ⅔ Meter hinauf und anschließend ¼ Meter hinab. Wie weit ist sie jetzt über ihrem Startpunkt? Gib die Höhe in Metern an.',
    answer: 5 / 12,
    tip: 'Schreibe ⅔ und ¼ mit dem gemeinsamen Nenner 12 und ziehe dann ab.',
  },
  basketballkorb: {
    title: 'Basketballkorb',
    clue: 'Schau nach oben zur weißen Tafel mit dem Ring und dem Netz.',
    question: 'Ein Team liegt 7 Punkte zurück. Danach erzielt es drei Körbe zu je 2 Punkten. Wie groß ist sein Punktestand im Vergleich zum anderen Team jetzt?',
    answer: -1,
    tip: 'Der Rückstand ist −7. Addiere die Punkte aus den drei Körben.',
  },
  sprungkasten: {
    title: 'Sprungkasten',
    clue: 'Links vorne steht ein hoher Kasten aus Holz mit einem braunen Polster.',
    question: 'Ein Sprungkasten ist 1,15 Meter hoch. Zwei Elemente mit jeweils 0,18 Metern werden entfernt. Wie hoch ist der Kasten jetzt in Metern?',
    answer: 0.79,
    tip: 'Ziehe zweimal 0,18 Meter von der ursprünglichen Höhe ab.',
  },
  schwebebalken: {
    title: 'Schwebebalken',
    clue: 'Rechts in der Halle liegt ein langer, schmaler Holzbalken auf zwei Stützen.',
    question: 'Ein Balken ist 3,6 Meter lang. In einem Durchgang gehst du ⅚ seiner Länge. Wie viele Meter gehst du?',
    answer: 3,
    tip: 'Teile die Länge durch 6 und nimm das Ergebnis mal 5.',
  },
  matte: {
    title: 'Turnmatte',
    clue: 'Suche die große blaue Fläche auf dem Boden im Vordergrund.',
    question: 'Bei einer Übung legst du zuerst ¾ und dann ⅝ einer Mattenlänge zurück. Wie viele Mattenlängen sind das zusammen?',
    answer: 11 / 8,
    tip: 'Schreibe ¾ als ⁶⁄₈. Addiere danach die Zähler.',
  },
  huetchen: {
    title: 'Hütchen',
    clue: 'Die orangefarbenen Hütchen stehen am rechten Spielfeldrand.',
    question: 'Die mittlere Markierung ist der Nullpunkt. Das erste Hütchen steht bei −1,25 Metern, das letzte bei 2,5 Metern. Wie groß ist der Abstand zwischen dem ersten und dem letzten Hütchen in Metern?',
    answer: 3.75,
    tip: 'Addiere die Abstände beider Hütchen zum Nullpunkt.',
  },
};

const storageKey = 'turnhalle-spielstand-v1';
const solved = new Set();

try {
  const saved = JSON.parse(localStorage.getItem(storageKey));
  if (Array.isArray(saved)) {
    saved.filter(id => Object.hasOwn(puzzles, id)).forEach(id => solved.add(id));
  }
} catch {
  // Spielen ist auch ohne verfügbaren Browserspeicher möglich.
}

const hotspots = [...document.querySelectorAll('.hotspot')];
const progress = document.querySelector('#progress');
const progressText = document.querySelector('#progress-text');
const complete = document.querySelector('#complete');
const roomHint = document.querySelector('#room-hint');
const roomHintText = document.querySelector('#room-hint-text');
const shownHints = new Set();
let hintedPuzzle;
const restart = document.querySelector('#restart');
const dialog = document.querySelector('#puzzle');
const title = document.querySelector('#puzzle-title');
const question = document.querySelector('#question');
const form = document.querySelector('#answer-form');
const input = document.querySelector('#answer');
const feedback = document.querySelector('#feedback');
const tip = document.querySelector('#tip');
const tipText = document.querySelector('#tip-text');
const close = document.querySelector('#close');
let activePuzzle;

function renderProgress() {
  progress.max = hotspots.length;
  progress.value = solved.size;
  progressText.textContent = `${solved.size} von ${hotspots.length} gelöst`;
  complete.textContent = solved.size === hotspots.length ? 'Geschafft! Du hast alle Rätsel in der Turnhalle gelöst.' : '';
  restart.disabled = solved.size === 0;
  roomHint.disabled = solved.size === hotspots.length;
  if (solved.has(hintedPuzzle)) {
    hintedPuzzle = undefined;
    roomHintText.textContent = '';
  }
  hotspots.forEach(button => {
    const id = button.dataset.puzzle;
    const isSolved = solved.has(id);
    button.setAttribute('aria-label', `${puzzles[id].title} ${isSolved ? 'ansehen, bereits gelöst' : 'untersuchen'}`);
  });
}

function saveProgress() {
  try {
    localStorage.setItem(storageKey, JSON.stringify([...solved]));
  } catch {
    // Der Spielstand bleibt für die Dauer des geöffneten Spiels verfügbar.
  }
}

function parseAnswer(text) {
  const normalized = text.trim().replaceAll('−', '-').replaceAll(',', '.');
  const decimal = /^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/;
  if (decimal.test(normalized)) return Number(normalized);

  const fraction = normalized.match(/^([+-]?\d+)\s*\/\s*([+-]?\d+)$/);
  if (!fraction || Number(fraction[2]) === 0) return NaN;
  return Number(fraction[1]) / Number(fraction[2]);
}

function showFeedback(message, correct = false) {
  feedback.textContent = message;
  feedback.classList.toggle('correct', correct);
}

hotspots.forEach(button => {
  button.addEventListener('click', () => {
    activePuzzle = button.dataset.puzzle;
    const puzzle = puzzles[activePuzzle];
    title.textContent = puzzle.title;
    question.textContent = puzzle.question;
    tipText.textContent = puzzle.tip;
    tip.open = false;
    form.reset();
    form.hidden = solved.has(activePuzzle);
    input.removeAttribute('aria-invalid');
    showFeedback(form.hidden ? 'Dieses Rätsel hast du bereits gelöst.' : '', form.hidden);
    dialog.showModal();
    if (form.hidden) close.focus();
  });
});

form.addEventListener('submit', event => {
  event.preventDefault();
  const answer = parseAnswer(input.value);
  const correct = Number.isFinite(answer) && Math.abs(answer - puzzles[activePuzzle].answer) < 1e-9;

  if (!correct) {
    input.setAttribute('aria-invalid', 'true');
    showFeedback(Number.isFinite(answer) ? 'Das stimmt noch nicht. Versuch es noch einmal.' : 'Gib eine gültige Zahl oder einen Bruch ein.');
    input.focus();
    input.select();
    return;
  }

  solved.add(activePuzzle);
  saveProgress();
  renderProgress();
  form.hidden = true;
  showFeedback(solved.size === hotspots.length ? 'Richtig! Damit hast du alle Rätsel gelöst.' : 'Richtig! Dieses Rätsel ist gelöst.', true);
  close.focus();
});

roomHint.addEventListener('click', () => {
  const openPuzzles = Object.keys(puzzles).filter(id => !solved.has(id));
  let choices = openPuzzles.filter(id => !shownHints.has(id));
  if (choices.length === 0) {
    shownHints.clear();
    choices = openPuzzles.length > 1 ? openPuzzles.filter(id => id !== hintedPuzzle) : openPuzzles;
  }

  hintedPuzzle = choices[Math.floor(Math.random() * choices.length)];
  shownHints.add(hintedPuzzle);
  roomHintText.textContent = puzzles[hintedPuzzle].clue;
});

close.addEventListener('click', () => dialog.close());
restart.addEventListener('click', () => {
  if (!window.confirm('Möchtest du den Spielstand in der Turnhalle zurücksetzen?')) return;
  solved.clear();
  shownHints.clear();
  hintedPuzzle = undefined;
  roomHintText.textContent = '';
  saveProgress();
  renderProgress();
  hotspots[0].focus();
});

renderProgress();
