import { expect, test } from "bun:test";
import { states } from "../js/quiz.js";

class Element extends EventTarget {
  children = [];

  setAttribute() {}
  removeAttribute() {}
  focus() {}

  replaceChildren(...children) {
    this.children = children;
  }

  append(...children) {
    this.children.push(...children);
  }

  insertRow(index) {
    const row = new Element();
    this.children.splice(index, 0, row);
    return row;
  }

  insertCell() {
    const cell = new Element();
    this.append(cell);
    return cell;
  }
}

test("correct typed and selected state names advance without submitting the form", async () => {
  const elements = new Map();
  const element = selector => {
    if (!elements.has(selector)) elements.set(selector, new Element());
    return elements.get(selector);
  };
  let saved = {
    codes: states.map(({ code }) => code),
    index: 0,
    guesses: [],
    draft: "",
  };
  const globals = {
    document: { querySelector: element, createElement: () => new Element() },
    localStorage: {
      getItem: () => JSON.stringify(saved),
      setItem: (_, value) => { saved = JSON.parse(value); },
    },
  };
  const original = Object.fromEntries(Object.keys(globals).map(key =>
    [key, Object.getOwnPropertyDescriptor(globalThis, key)]
  ));
  for (const [key, value] of Object.entries(globals)) {
    Object.defineProperty(globalThis, key, { configurable: true, value });
  }

  try {
    await import("../js/main.js");
    const answer = element("#answer");
    const flag = element("#flag");
    const type = value => {
      answer.value = value;
      answer.dispatchEvent(new Event("input"));
    };

    flag.dispatchEvent(new Event("load"));
    type("Alabam");
    expect(saved.index).toBe(0);
    expect(saved.guesses).toEqual([]);

    type("Alabama");
    expect(saved.index).toBe(1);
    expect(saved.guesses).toEqual(["Alabama"]);
    expect(element("#round").textContent).toBe("Flag 2 of 50");
    expect(element("#score").textContent).toBe("Score: 1");
    expect(element("#score-rows").children[0].children[2].textContent).toBe("Correct");
    expect(answer.value).toBe("");

    flag.dispatchEvent(new Event("load"));
    type("Alas");
    const [suggestion] = element("#answer-suggestions").children;
    expect(suggestion.textContent).toBe("Alaska");
    suggestion.dispatchEvent(new Event("click"));

    expect(saved.index).toBe(2);
    expect(saved.guesses).toEqual(["Alabama", "Alaska"]);
    expect(element("#round").textContent).toBe("Flag 3 of 50");
    expect(element("#score").textContent).toBe("Score: 2");
  } finally {
    for (const [key, descriptor] of Object.entries(original)) {
      if (descriptor) Object.defineProperty(globalThis, key, descriptor);
      else delete globalThis[key];
    }
  }
});
