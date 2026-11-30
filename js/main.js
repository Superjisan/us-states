import { isCorrect, shuffledStates, states } from "./quiz.js";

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

document.querySelector("#states").replaceChildren(...states.map(({ name }) => {
  const option = document.createElement("option");
  option.value = name;
  return option;
}));

let rounds;
let index;
let correct;

function showRound() {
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
  flag.hidden = true;
  flagMessage.hidden = false;
  flagMessage.textContent = "Loading flag…";
  flag.src = `https://flagcdn.com/us-${rounds[index].code.toLowerCase()}.svg`;
}

function finishRound(guess) {
  const state = rounds[index];
  const matched = guess !== undefined && isCorrect(guess, state);
  if (matched) correct++;
  score.textContent = `Score: ${correct}`;
  const result = guess === undefined ? "Skipped" : matched ? "Correct" : "Incorrect";
  const row = scoreRows.insertRow(0);
  const stateCell = row.insertCell();
  const thumbnail = document.createElement("img");
  thumbnail.className = "score-flag";
  thumbnail.alt = "";
  thumbnail.addEventListener("error", () => thumbnail.remove(), { once: true });
  thumbnail.src = flag.src;
  stateCell.append(thumbnail, state.name);
  for (const value of [guess?.trim() ?? "—", result]) {
    row.insertCell().textContent = value;
  }
  scoreTable.hidden = false;
  feedback.textContent = matched ? `Correct! ${state.name}.` :
    guess === undefined ? `Skipped. The answer was ${state.name}.` :
    `The answer was ${state.name}.`;
  answer.disabled = true;
  submit.hidden = true;
  skip.hidden = true;
  next.hidden = false;
  next.focus();
}

function startGame() {
  rounds = shuffledStates();
  index = 0;
  correct = 0;
  scoreRows.replaceChildren();
  scoreTable.hidden = true;
  flagArea.hidden = false;
  form.hidden = false;
  replay.hidden = true;
  showRound();
}

flag.addEventListener("load", () => {
  flag.hidden = false;
  flagMessage.hidden = true;
  submit.disabled = false;
});

flag.addEventListener("error", () => {
  flagMessage.textContent = "Flag image unavailable. Skip to continue.";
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

skip.addEventListener("click", () => finishRound());
next.addEventListener("click", () => {
  index++;
  if (index < rounds.length) {
    showRound();
    answer.focus();
    return;
  }
  round.textContent = "Quiz complete";
  flagArea.hidden = true;
  form.hidden = true;
  feedback.textContent = `You identified ${correct} of ${rounds.length} state flags.`;
  replay.hidden = false;
  replay.focus();
});
replay.addEventListener("click", () => {
  startGame();
  answer.focus();
});

startGame();
