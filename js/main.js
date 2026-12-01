import { flagUrl, isCorrect, shuffledStates, states } from "./quiz.js";
import { bindSuggestions } from "./suggestions.js";

const round = document.querySelector("#round");
const score = document.querySelector("#score");
const flagArea = document.querySelector("#flag-area");
const flag = document.querySelector("#flag");
const flagMessage = document.querySelector("#flag-message");
const form = document.querySelector("#guess-form");
const answer = document.querySelector("#answer");
const submit = document.querySelector("#submit");
const skip = document.querySelector("#skip");
const next = document.querySelector("#next");
const feedback = document.querySelector("#feedback");
const replay = document.querySelector("#replay");
const scoreTable = document.querySelector("#score-table");
const scoreRows = document.querySelector("#score-rows");
const modePrompt = document.querySelector("#mode-prompt");
const playMode = document.querySelector("#play-mode");
const studyMode = document.querySelector("#study-mode");
const studyControls = document.querySelector("#study-controls");
const studyName = document.querySelector("#study-name");
const studyReveal = document.querySelector("#study-reveal");

const closeSuggestions = bindSuggestions(
  answer,
  document.querySelector("#answer-suggestions"),
  states.map(({ name }) => name),
);

let rounds;
let index;
let correct;
let guesses;
let studying = false;
let studyIndex = 0;
let studyRounds = shuffledStates();
const storageKey = "us-states:quiz:v1";
const studyStorageKey = "us-states:study:v1";

function saveGame() {
  try {
    localStorage.setItem(storageKey, JSON.stringify({
      codes: rounds.map(({ code }) => code),
      index,
      guesses,
      draft: answer.value,
    }));
  } catch {
    // The quiz remains playable when storage is unavailable.
  }
}

function loadGame() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (!saved) return null;
    const { codes, index, guesses, draft } = saved;
    if (!Number.isInteger(index) ||
        index < 0 || index > states.length || !Array.isArray(guesses) ||
        guesses.length < index || guesses.length > Math.min(index + 1, states.length) ||
        !guesses.every(guess => guess === null || typeof guess === "string") ||
        typeof draft !== "string") return null;

    const restoredRounds = restoreOrder(codes);
    return restoredRounds ? { ...saved, rounds: restoredRounds } : null;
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

function showRound() {
  closeSuggestions();
  round.textContent = `Flag ${index + 1} of ${rounds.length}`;
  score.textContent = `Score: ${correct}`;
  feedback.textContent = "";
  answer.value = "";
  answer.disabled = false;
  submit.hidden = false;
  submit.disabled = true;
  skip.hidden = false;
  next.hidden = true;
  next.textContent = index === rounds.length - 1 ? "See results" : "Next flag";
  showFlag(rounds[index]);
}

function showFlag(state) {
  flag.hidden = true;
  flagMessage.hidden = false;
  flagMessage.textContent = "Loading flag…";
  flag.src = flagUrl(state);
}

function showStudyName(revealed) {
  studyName.textContent = revealed ? studyRounds[studyIndex].name : "";
  studyReveal.textContent = revealed ? "Hide state" : "Reveal state";
  studyReveal.setAttribute("aria-expanded", String(revealed));
}

function showStudyFlag() {
  round.textContent = `Flag ${studyIndex + 1} of ${studyRounds.length}`;
  showStudyName(false);
  showFlag(studyRounds[studyIndex]);
}

function saveStudy() {
  try {
    localStorage.setItem(studyStorageKey, JSON.stringify({
      studying,
      index: studyIndex,
      codes: studyRounds.map(({ code }) => code),
    }));
  } catch {
    // Study mode remains usable when storage is unavailable.
  }
}

function setStudyMode(enabled) {
  if (studying === enabled) return;
  studying = enabled;
  closeSuggestions();
  const completed = index === rounds.length;
  playMode.setAttribute("aria-pressed", String(!studying));
  studyMode.setAttribute("aria-pressed", String(studying));
  modePrompt.textContent = studying ? "Browse flags and reveal their states." : "Which state flies this flag?";
  studyControls.hidden = !studying;
  score.hidden = studying;
  form.hidden = studying || completed;
  flagArea.hidden = !studying && completed;
  feedback.hidden = studying;
  replay.hidden = studying || !completed;
  scoreTable.hidden = studying || !guesses.length;
  if (studying) {
    showStudyFlag();
  } else if (completed) {
    showResults();
  } else {
    round.textContent = `Flag ${index + 1} of ${rounds.length}`;
    submit.disabled = true;
    showFlag(rounds[index]);
  }
  saveStudy();
}

function moveStudyFlag(direction) {
  studyIndex = (studyIndex + direction + studyRounds.length) % studyRounds.length;
  showStudyFlag();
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
  stateCell.append(thumbnail, state.name);
  for (const value of [guess?.trim() ?? "—", result]) {
    row.insertCell().textContent = value;
  }
  scoreTable.hidden = false;
}

function showRoundResult(state, guess, matched) {
  closeSuggestions();
  feedback.textContent = matched ? `Correct! ${state.name}.` :
    guess === null ? `Skipped. The answer was ${state.name}.` :
    `The answer was ${state.name}.`;
  answer.disabled = true;
  submit.hidden = true;
  skip.hidden = true;
  next.hidden = false;
}

function finishRound(guess) {
  const state = rounds[index];
  const matched = guess !== null && isCorrect(guess, state);
  guesses.push(guess);
  if (matched) correct++;
  score.textContent = `Score: ${correct}`;
  addScoreRow(state, guess, matched);
  if (matched) {
    advanceRound(`Correct! ${state.name}.`);
    return;
  }
  showRoundResult(state, guess, matched);
  saveGame();
  next.focus();
}

function startGame() {
  rounds = shuffledStates();
  index = 0;
  correct = 0;
  guesses = [];
  scoreRows.replaceChildren();
  scoreTable.hidden = true;
  flagArea.hidden = false;
  form.hidden = false;
  replay.hidden = true;
  showRound();
  saveGame();
}

flag.addEventListener("load", () => {
  flag.hidden = false;
  flagMessage.hidden = true;
  if (studying) return;
  submit.disabled = false;
  if (!submit.hidden) checkTypedAnswer();
});

flag.addEventListener("error", () => {
  flagMessage.textContent = studying ? "Flag image unavailable." : "Flag image unavailable. Skip to continue.";
});

form.addEventListener("submit", event => {
  event.preventDefault();
  if (submit.disabled || submit.hidden) return;
  if (!answer.value.trim()) {
    feedback.textContent = "Enter a state name.";
    return;
  }
  finishRound(answer.value);
});

function checkTypedAnswer(event) {
  if (!studying && index < rounds.length && !event?.isComposing && !submit.disabled &&
      !submit.hidden && isCorrect(answer.value, rounds[index])) {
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
  index++;
  if (index < rounds.length) {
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
  score.textContent = `Score: ${correct}`;
  flagArea.hidden = true;
  form.hidden = true;
  feedback.textContent = `You identified ${correct} of ${rounds.length} state flags.`;
  replay.hidden = false;
}
replay.addEventListener("click", () => {
  startGame();
  answer.focus();
});

const saved = loadGame();
if (saved) {
  ({ rounds, index, guesses } = saved);
  correct = 0;
  guesses.forEach((guess, roundIndex) => {
    const state = rounds[roundIndex];
    const matched = guess !== null && isCorrect(guess, state);
    if (matched) correct++;
    addScoreRow(state, guess, matched);
  });
  if (index === rounds.length) {
    showResults();
  } else {
    showRound();
    answer.value = saved.draft;
    if (index < guesses.length) {
      const guess = guesses[index];
      showRoundResult(rounds[index], guess, guess !== null && isCorrect(guess, rounds[index]));
    }
  }
} else {
  startGame();
}

playMode.addEventListener("click", () => setStudyMode(false));
studyMode.addEventListener("click", () => setStudyMode(true));
studyReveal.addEventListener("click", () => showStudyName(!studyName.textContent));
document.querySelector("#study-prev").addEventListener("click", () => moveStudyFlag(-1));
document.querySelector("#study-next").addEventListener("click", () => moveStudyFlag(1));

try {
  const savedStudy = JSON.parse(localStorage.getItem(studyStorageKey));
  studyRounds = restoreOrder(savedStudy?.codes) ?? studyRounds;
  if (Number.isInteger(savedStudy?.index) && savedStudy.index >= 0 && savedStudy.index < states.length) {
    studyIndex = savedStudy.index;
    if (savedStudy.studying === true) setStudyMode(true);
  }
} catch {
  // Default to Play when the saved mode cannot be read.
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
