import { flagUrl, isCorrect, shuffledStates, states } from "./quiz.js";
import { bindSuggestions } from "./suggestions.js";

const round = document.querySelector("#round");
const score = document.querySelector("#score");
const flagArea = document.querySelector("#flag-area");
const flag = document.querySelector("#flag");
const flagMessage = document.querySelector("#flag-message");
const form = document.querySelector("#guess-form");
const answerLabel = document.querySelector("#answer-label");
const answer = document.querySelector("#answer");
const submit = document.querySelector("#submit");
const skip = document.querySelector("#skip");
const next = document.querySelector("#next");
const feedback = document.querySelector("#feedback");
const replay = document.querySelector("#replay");
const scoreTable = document.querySelector("#score-table");
const scoreRows = document.querySelector("#score-rows");
const modePrompt = document.querySelector("#mode-prompt");
const capitalState = document.querySelector("#capital-state");
const subjectButtons = {
  flags: document.querySelector("#flags-subject"),
  capitals: document.querySelector("#capitals-subject"),
};
const playMode = document.querySelector("#play-mode");
const studyMode = document.querySelector("#study-mode");
const studyPrev = document.querySelector("#study-prev");
const studyNext = document.querySelector("#study-next");
const studyControls = document.querySelector("#study-controls");
const studyName = document.querySelector("#study-name");
const studyReveal = document.querySelector("#study-reveal");

const stateNames = states.map(({ name }) => name);
const capitalNames = states.map(({ capital }) => capital);
const closeSuggestions = bindSuggestions(
  answer,
  document.querySelector("#answer-suggestions"),
  () => subject === "capitals" ? capitalNames : stateNames,
);

const gameConfigs = {
  flags: {
    storageKey: "us-states:quiz:v1",
    field: "name",
    unit: "Flag",
    nextLabel: "Next flag",
    label: "State name",
    prompt: "Name the state for each flag.",
    noun: "state flags",
    studyStorageKey: "us-states:study:v1",
    studyPrompt: "Browse flags and reveal their states.",
    studyUnit: "flag",
    revealNoun: "state",
  },
  capitals: {
    storageKey: "us-states:capitals:v1",
    field: "capital",
    unit: "Capital",
    nextLabel: "Next state",
    label: "Capital city",
    prompt: "Name the capital of each state.",
    noun: "state capitals",
    studyStorageKey: "us-states:capitals-study:v1",
    studyPrompt: "Browse states and reveal their capitals.",
    studyUnit: "state",
    revealNoun: "capital",
  },
};
const viewStorageKey = "us-states:view:v1";

let subject = "flags";
let studying = false;
let game;

function newGame() {
  return { rounds: shuffledStates(), index: 0, correct: 0, guesses: [], draft: "" };
}

function saveGame() {
  if (!studying) game.draft = answer.value;
  try {
    localStorage.setItem(game.storageKey, JSON.stringify({
      codes: game.rounds.map(({ code }) => code),
      index: game.index,
      guesses: game.guesses,
      draft: game.draft,
    }));
  } catch {
    // The quiz remains playable when storage is unavailable.
  }
}

function loadGame(storageKey) {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (!saved) return null;
    const { codes, index, guesses, draft } = saved;
    if (!Number.isInteger(index) ||
        index < 0 || index > states.length || !Array.isArray(guesses) ||
        guesses.length < index || guesses.length > Math.min(index + 1, states.length) ||
        !guesses.every(guess => guess === null || typeof guess === "string") ||
        typeof draft !== "string") return null;

    const rounds = restoreOrder(codes);
    return rounds ? { rounds, index, correct: 0, guesses, draft } : null;
  } catch {
    return null;
  }
}

function restoreOrder(codes) {
  if (!Array.isArray(codes) || codes.length !== states.length ||
      new Set(codes).size !== states.length) return null;
  const order = codes.map(code => states.find(state => state.code === code));
  return order.every(Boolean) ? order : null;
}

function loadStudy(storageKey) {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    const rounds = restoreOrder(saved?.codes) ?? shuffledStates();
    const index = Number.isInteger(saved?.index) && saved.index >= 0 && saved.index < states.length ?
      saved.index : 0;
    return { rounds, index, studying: saved?.studying === true };
  } catch {
    return { rounds: shuffledStates(), index: 0, studying: false };
  }
}

const games = Object.fromEntries(Object.entries(gameConfigs).map(([name, config]) =>
  [name, { ...config, ...(loadGame(config.storageKey) ?? newGame()), study: loadStudy(config.studyStorageKey) }]
));

function flagGatesAnswers() {
  return game.field === "name";
}

function showRound() {
  closeSuggestions();
  const state = game.rounds[game.index];
  round.textContent = `${game.unit} ${game.index + 1} of ${game.rounds.length}`;
  score.textContent = `Score: ${game.correct}`;
  feedback.textContent = "";
  capitalState.hidden = game.field !== "capital";
  capitalState.textContent = `What is the capital of ${state.name}?`;
  answer.value = "";
  answer.disabled = false;
  submit.hidden = false;
  submit.disabled = flagGatesAnswers();
  skip.hidden = false;
  next.hidden = true;
  next.textContent = game.index === game.rounds.length - 1 ? "See results" : game.nextLabel;
  showFlag(state);
}

function showFlag(state) {
  flag.hidden = true;
  flagMessage.hidden = false;
  flagMessage.textContent = "Loading flag…";
  flag.src = flagUrl(state);
}

function showStudyName(revealed) {
  const { study } = game;
  studyName.textContent = revealed ? study.rounds[study.index][game.field] : "";
  studyReveal.textContent = `${revealed ? "Hide" : "Reveal"} ${game.revealNoun}`;
  studyReveal.setAttribute("aria-expanded", String(revealed));
}

function showStudyCard() {
  const { study } = game;
  const state = study.rounds[study.index];
  round.textContent = `${game.unit} ${study.index + 1} of ${study.rounds.length}`;
  capitalState.hidden = game.field !== "capital";
  capitalState.textContent = `What is the capital of ${state.name}?`;
  studyPrev.textContent = `Previous ${game.studyUnit}`;
  studyNext.textContent = `Next ${game.studyUnit}`;
  showStudyName(false);
  showFlag(state);
}

function saveStudy() {
  try {
    localStorage.setItem(game.studyStorageKey, JSON.stringify({
      studying,
      index: game.study.index,
      codes: game.study.rounds.map(({ code }) => code),
    }));
    localStorage.setItem(viewStorageKey, JSON.stringify({ subject, studying }));
  } catch {
    // Study mode remains usable when storage is unavailable.
  }
}

function setView(nextSubject, nextStudying) {
  if (subject === nextSubject && studying === nextStudying) return;
  if (!studying) saveGame();
  subject = nextSubject;
  studying = nextStudying;
  game = games[subject];
  closeSuggestions();
  for (const [name, button] of Object.entries(subjectButtons)) {
    button.setAttribute("aria-pressed", String(name === subject));
  }
  playMode.setAttribute("aria-pressed", String(!studying));
  studyMode.setAttribute("aria-pressed", String(studying));
  studyControls.hidden = !studying;
  score.hidden = studying;
  feedback.hidden = studying;
  if (studying) {
    modePrompt.textContent = game.studyPrompt;
    form.hidden = true;
    replay.hidden = true;
    scoreTable.hidden = true;
    flagArea.hidden = false;
    showStudyCard();
  } else {
    renderGame();
  }
  saveStudy();
}

function moveStudyCard(direction) {
  const { study } = game;
  study.index = (study.index + direction + study.rounds.length) % study.rounds.length;
  showStudyCard();
  saveStudy();
}

function addScoreRow(state, guess, matched) {
  const result = guess === null ? "Skipped" : matched ? "Correct" : "Incorrect";
  const row = scoreRows.insertRow(0);
  const stateCell = row.insertCell();
  const thumbnail = document.createElement("img");
  thumbnail.className = "score-flag";
  thumbnail.alt = "";
  thumbnail.addEventListener("error", () => thumbnail.remove(), { once: true });
  thumbnail.src = flagUrl(state);
  stateCell.append(thumbnail, game.field === "capital" ? `${state.name} (${state.capital})` : state.name);
  for (const value of [guess?.trim() ?? "—", result]) {
    row.insertCell().textContent = value;
  }
  scoreTable.hidden = false;
}

function showRoundResult(state, guess, matched) {
  closeSuggestions();
  const expected = state[game.field];
  feedback.textContent = matched ? `Correct! ${expected}.` :
    guess === null ? `Skipped. The answer was ${expected}.` :
    `The answer was ${expected}.`;
  answer.disabled = true;
  submit.hidden = true;
  skip.hidden = true;
  next.hidden = false;
}

function finishRound(guess) {
  const state = game.rounds[game.index];
  const matched = guess !== null && isCorrect(guess, state, game.field);
  game.guesses.push(guess);
  if (matched) game.correct++;
  score.textContent = `Score: ${game.correct}`;
  addScoreRow(state, guess, matched);
  if (matched) {
    advanceRound(`Correct! ${state[game.field]}.`);
    return;
  }
  showRoundResult(state, guess, matched);
  saveGame();
  next.focus();
}

function renderGame() {
  closeSuggestions();
  modePrompt.textContent = game.prompt;
  answerLabel.textContent = game.label;
  scoreRows.replaceChildren();
  scoreTable.hidden = true;
  flagArea.hidden = false;
  form.hidden = false;
  replay.hidden = true;
  game.correct = 0;
  game.guesses.forEach((guess, roundIndex) => {
    const state = game.rounds[roundIndex];
    const matched = guess !== null && isCorrect(guess, state, game.field);
    if (matched) game.correct++;
    addScoreRow(state, guess, matched);
  });
  if (game.index === game.rounds.length) {
    showResults();
    return;
  }
  showRound();
  answer.value = game.draft;
  if (game.index < game.guesses.length) {
    const guess = game.guesses[game.index];
    const state = game.rounds[game.index];
    showRoundResult(state, guess, guess !== null && isCorrect(guess, state, game.field));
  }
}

function startGame() {
  Object.assign(game, newGame());
  renderGame();
  saveGame();
}

flag.addEventListener("load", () => {
  flag.hidden = false;
  flagMessage.hidden = true;
  if (studying || !flagGatesAnswers()) return;
  submit.disabled = false;
  if (!submit.hidden) checkTypedAnswer();
});

flag.addEventListener("error", () => {
  flagMessage.textContent = studying || !flagGatesAnswers() ?
    "Flag image unavailable." : "Flag image unavailable. Skip to continue.";
});

form.addEventListener("submit", event => {
  event.preventDefault();
  if (submit.disabled || submit.hidden) return;
  if (!answer.value.trim()) {
    feedback.textContent = `Enter a ${game.label.toLowerCase()}.`;
    return;
  }
  finishRound(answer.value);
});

function checkTypedAnswer(event) {
  if (!studying && game.index < game.rounds.length && !event?.isComposing &&
      !submit.disabled && !submit.hidden &&
      isCorrect(answer.value, game.rounds[game.index], game.field)) {
    finishRound(answer.value);
    return;
  }
  saveGame();
}

answer.addEventListener("input", checkTypedAnswer);
answer.addEventListener("change", checkTypedAnswer);
answer.addEventListener("compositionend", checkTypedAnswer);
skip.addEventListener("click", () => finishRound(null));
next.addEventListener("click", () => advanceRound());

function advanceRound(message = "") {
  game.index++;
  if (game.index < game.rounds.length) {
    showRound();
    feedback.textContent = message;
    saveGame();
    answer.focus();
    return;
  }
  showResults();
  saveGame();
  replay.focus();
}

function showResults() {
  round.textContent = "Quiz complete";
  score.textContent = `Score: ${game.correct}`;
  flagArea.hidden = true;
  form.hidden = true;
  capitalState.hidden = true;
  feedback.textContent = `You identified ${game.correct} of ${game.rounds.length} ${game.noun}.`;
  replay.hidden = false;
}

replay.addEventListener("click", () => {
  startGame();
  answer.focus();
});

game = games.flags;
renderGame();
saveGame();

for (const [name, button] of Object.entries(subjectButtons)) {
  button.addEventListener("click", () => setView(name, studying));
}
playMode.addEventListener("click", () => setView(subject, false));
studyMode.addEventListener("click", () => setView(subject, true));
studyReveal.addEventListener("click", () => showStudyName(!studyName.textContent));
studyPrev.addEventListener("click", () => moveStudyCard(-1));
studyNext.addEventListener("click", () => moveStudyCard(1));

try {
  const view = JSON.parse(localStorage.getItem(viewStorageKey));
  if (view?.subject in games && typeof view.studying === "boolean") setView(view.subject, view.studying);
  else if (games.flags.study.studying) setView("flags", true);
} catch {
  // Default to playing flags when the saved view cannot be read.
}

if ("serviceWorker" in navigator) {
  const offlineStatus = document.querySelector("#offline-status");
  offlineStatus.hidden = false;
  offlineStatus.textContent = "Preparing offline play…";
  navigator.serviceWorker.register(new URL("../sw.js", import.meta.url), { type: "module" })
    .then(registration => {
      const worker = registration.installing;
      worker?.addEventListener("statechange", () => {
        if (worker.state === "redundant" && !registration.active) {
          offlineStatus.textContent = "Offline setup failed. Reload while online to retry.";
        }
      });
      return navigator.serviceWorker.ready;
    })
    .then(() => {
      offlineStatus.textContent = "Ready to play offline";
    })
    .catch(() => {
      offlineStatus.textContent = "Offline setup failed. Reload while online to retry.";
    });
}
