'use strict';

const puzzles = {
  uhr: {
    title: 'Wanduhr',
    clue: 'Links oben an der Wand verraten zwei Zeiger die Zeit.',
    question: 'Eine Besprechung dauert ¾ Stunde. Ein Drittel dieser Zeit ist schon vorbei. Wie viele Minuten bleiben?',
    answer: 30,
    tip: 'Rechne ¾ Stunde zuerst in Minuten um. Von diesen Minuten bleiben noch zwei Drittel.',
  },
  pinnwand: {
    title: 'Pinnwand',
    clue: 'An der Rückwand hängen zwischen Fotos auch Pläne und Aushänge.',
    question: 'Auf dem Pausenplan stehen zwei Temperaturen: morgens −4,5 °C und mittags 2,75 °C. Um wie viele Grad ist es wärmer geworden?',
    answer: 7.25,
    tip: 'Ziehe die Morgentemperatur von der Mittagstemperatur ab: 2,75 − (−4,5).',
  },
  tasse: {
    title: 'Tasse',
    clue: 'Auf dem Tisch steht links ein einzelnes Gefäß mit Henkel.',
    question: 'Die Tasse ist zu ⅔ gefüllt. Davon wird ¼ getrunken. Welcher Bruchteil der ganzen Tasse ist noch gefüllt?',
    answer: 1 / 2,
    tip: 'Nach dem Trinken bleiben ¾ der ursprünglichen Füllung. Rechne ¾ mal ⅔.',
  },
  notizbuch: {
    title: 'Notizbuch',
    clue: 'Schau auf den roten Einband vorne auf dem Tisch.',
    question: 'In einem Quiz steht im Notizbuch ein Punktestand von −2,5. Für jede von zwei richtigen Antworten kommen 0,75 Punkte dazu. Wie lautet der neue Punktestand?',
    answer: -1,
    tip: 'Multipliziere zuerst 0,75 mit 2 und addiere das Ergebnis zu −2,5.',
  },
  kaffeemaschine: {
    title: 'Kaffeemaschine',
    clue: 'Rechts auf dem Schrank steht das Gerät für die Kaffeepause.',
    question: 'Im Wassertank sind 1,2 Liter. Jede Tasse benötigt 0,15 Liter. Wie viele volle Tassen kann die Maschine damit füllen?',
    answer: 8,
    tip: 'Teile die Wassermenge im Tank durch die Menge für eine Tasse.',
  },
  pflanze: {
    title: 'Zimmerpflanze',
    clue: 'Suche das dichte Grün auf der Fensterbank.',
    question: 'Ein Blatt hängt ⅜ Meter unter dem Fensterbrett. Ein Trieb reicht ¼ Meter darüber. Wie groß ist der Höhenunterschied in Metern?',
    answer: 5 / 8,
    tip: 'Setze das Fensterbrett bei 0 an. Ziehe −⅜ von ¼ ab und verwende den gemeinsamen Nenner 8.',
  },
  arbeitsblaetter: {
    title: 'Arbeitsblätter',
    clue: 'Vorne links auf dem Tisch siehst du einen Stapel mit roten Korrekturen.',
    question: 'Das Kollegium hat ⅖ eines Stapels Arbeitsblätter am Vormittag und ¼ des ganzen Stapels am Nachmittag korrigiert. Welcher Bruchteil des Stapels ist noch offen?',
    answer: 7 / 20,
    tip: 'Addiere die beiden korrigierten Anteile mit dem Nenner 20 und ziehe die Summe vom ganzen Stapel ab.',
  },
  wochenplaner: {
    title: 'Wochenplaner',
    clue: 'Das aufgeschlagene Buch mit dem Wochenraster liegt hinten auf dem Tisch.',
    question: 'Im Wochenplaner steht ein Zeitkonto von −0,75 Stunden. Zwei ausgefallene Aufsichten werden mit je 0,25 Stunden abgezogen. Wie lautet der neue Stand in Stunden?',
    answer: -1.25,
    tip: 'Berechne zuerst die Zeit für beide Aufsichten. Ziehe diese Zeit von −0,75 Stunden ab.',
  },
  ordner: {
    title: 'Ordner',
    clue: 'Suche rechts auf dem Tisch nach dem blauen Einband mit den bunten Registern.',
    question: 'In einem Ordner sind 48 Kopien. ⅜ davon gehören zur Klasse 2A. Wie viele Kopien gehören zu den anderen Klassen?',
    answer: 30,
    tip: 'Die anderen Klassen bekommen ⅝ aller Kopien. Teile 48 durch 8 und multipliziere das Ergebnis mit 5.',
  },
  taschenrechner: {
    title: 'Taschenrechner',
    clue: 'Auf den Kopien vorne rechts liegt ein kleines Gerät mit Zahlentasten.',
    question: 'Welche Zahl zeigt der Taschenrechner nach dieser Rechnung an? (−0,6) ÷ (¾) + 0,15',
    answer: -0.65,
    tip: 'Durch ¾ zu teilen ist dasselbe wie mit ⁴⁄₃ zu multiplizieren. Addiere erst danach 0,15.',
  },
};

const storageKey = 'lehrerzimmer-spielstand-v1';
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
  complete.textContent = solved.size === hotspots.length ? 'Geschafft! Du hast alle Rätsel im Lehrerzimmer gelöst.' : '';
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
  if (!window.confirm('Möchtest du den Spielstand im Lehrerzimmer zurücksetzen?')) return;
  solved.clear();
  shownHints.clear();
  hintedPuzzle = undefined;
  roomHintText.textContent = '';
  saveProgress();
  renderProgress();
  hotspots[0].focus();
});

renderProgress();
