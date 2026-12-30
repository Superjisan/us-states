import { expect, test } from "bun:test";
import { isCorrect, shuffledStates, states } from "../js/quiz.js";

test("includes 50 states with distinct names and flag codes", () => {
  expect(states).toHaveLength(50);
  expect(new Set(states.map(state => state.name)).size).toBe(50);
  expect(new Set(states.map(state => state.code)).size).toBe(50);
});

test("a game includes each state once without changing the source order", () => {
  const original = [...states];
  expect(new Set(shuffledStates())).toEqual(new Set(original));
  expect(states).toEqual(original);
});

test("matches full state names regardless of case or extra spaces", () => {
  const state = states.find(({ code }) => code === "WV");
  expect(isCorrect("  west   VIRGINIA ", state)).toBe(true);
  expect(isCorrect("Virginia", state)).toBe(false);
  expect(isCorrect("WV", state)).toBe(false);
});

test("includes 50 distinct capitals", () => {
  expect(new Set(states.map(state => state.capital)).size).toBe(50);
  expect(states.every(state => state.capital)).toBe(true);
});

test("matches capitals, accepting St. for Saint", () => {
  const minnesota = states.find(({ code }) => code === "MN");
  expect(isCorrect("saint paul", minnesota, "capital")).toBe(true);
  expect(isCorrect(" St.  Paul", minnesota, "capital")).toBe(true);
  expect(isCorrect("st paul", minnesota, "capital")).toBe(true);
  expect(isCorrect("Minnesota", minnesota, "capital")).toBe(false);
  const ohio = states.find(({ code }) => code === "OH");
  expect(isCorrect("COLUMBUS", ohio, "capital")).toBe(true);
  expect(isCorrect("Columbia", ohio, "capital")).toBe(false);
});
