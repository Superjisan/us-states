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

test("eager answers advance and Study mode preserves quiz progress", async () => {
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
  const studyCodes = [...saved.codes].reverse();
  let savedStudy = { studying: false, index: 0, codes: studyCodes };
  const storage = new Map([
    ["us-states:capitals:v1", JSON.stringify({ codes: studyCodes, index: 0, guesses: [], draft: "" })],
    ["us-states:capitals-study:v1", JSON.stringify({ studying: false, index: 0, codes: saved.codes })],
  ]);
  const globals = {
    document: { querySelector: element, createElement: () => new Element() },
    localStorage: {
      getItem: key => {
        if (key === "us-states:quiz:v1") return JSON.stringify(saved);
        if (key === "us-states:study:v1") return JSON.stringify(savedStudy);
        return storage.get(key) ?? null;
      },
      setItem: (key, value) => {
        if (key === "us-states:quiz:v1") saved = JSON.parse(value);
        else if (key === "us-states:study:v1") savedStudy = JSON.parse(value);
        else storage.set(key, value);
      },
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

    const click = selector => element(selector).dispatchEvent(new Event("click"));
    type("Ari");
    click("#study-mode");
    expect(element("#guess-form").hidden).toBe(true);
    expect(element("#score-table").hidden).toBe(true);
    expect(flag.src).toBe("./flags/us-wy.svg");
    expect(element("#study-name").textContent).toBe("");
    click("#study-reveal");
    expect(element("#study-name").textContent).toBe("Wyoming");
    click("#study-prev");
    expect(flag.src).toBe("./flags/us-al.svg");
    expect(element("#study-name").textContent).toBe("");
    click("#study-next");
    click("#study-next");
    expect(savedStudy).toEqual({ studying: true, index: 1, codes: studyCodes });
    expect(flag.src).toBe("./flags/us-wi.svg");
    flag.dispatchEvent(new Event("load"));
    expect(saved.guesses).toEqual(["Alabama", "Alaska"]);

    click("#play-mode");
    expect(element("#guess-form").hidden).toBe(false);
    expect(element("#score-table").hidden).toBe(false);
    expect(flag.src).toBe("./flags/us-az.svg");
    expect(answer.value).toBe("Ari");
    expect(saved.index).toBe(2);

    click("#capitals-subject");
    expect(JSON.parse(storage.get("us-states:view:v1"))).toEqual({ subject: "capitals", studying: false });
    expect(saved.draft).toBe("Ari");
    expect(element("#capital-state").textContent).toBe("What is the capital of Wyoming?");
    expect(element("#round").textContent).toBe("Capital 1 of 50");
    expect(element("#score").textContent).toBe("Score: 0");
    expect(element("#score-table").hidden).toBe(true);
    expect(answer.value).toBe("");
    type("Chey");
    expect(element("#answer-suggestions").children[0].textContent).toBe("Cheyenne");
    type("cheyenne");
    const capitals = () => JSON.parse(storage.get("us-states:capitals:v1"));
    expect(capitals().index).toBe(1);
    expect(capitals().guesses).toEqual(["cheyenne"]);
    expect(element("#round").textContent).toBe("Capital 2 of 50");
    expect(element("#score").textContent).toBe("Score: 1");
    expect(element("#capital-state").textContent).toBe("What is the capital of Wisconsin?");
    click("#skip");
    expect(element("#feedback").textContent).toBe("Skipped. The answer was Madison.");
    expect(capitals().guesses).toEqual(["cheyenne", null]);

    click("#study-mode");
    expect(element("#guess-form").hidden).toBe(true);
    expect(element("#capital-state").textContent).toBe("What is the capital of Alabama?");
    expect(element("#study-reveal").textContent).toBe("Reveal capital");
    click("#study-reveal");
    expect(element("#study-name").textContent).toBe("Montgomery");
    click("#study-next");
    expect(element("#round").textContent).toBe("Capital 2 of 50");
    expect(JSON.parse(storage.get("us-states:capitals-study:v1")).index).toBe(1);

    click("#flags-subject");
    expect(element("#study-name").textContent).toBe("");
    expect(element("#study-reveal").textContent).toBe("Reveal state");
    expect(element("#capital-state").hidden).toBe(true);
    expect(flag.src).toBe("./flags/us-wi.svg");

    click("#play-mode");
    expect(element("#capital-state").hidden).toBe(true);
    expect(element("#round").textContent).toBe("Flag 3 of 50");
    expect(element("#score").textContent).toBe("Score: 2");
    expect(answer.value).toBe("Ari");
    expect(saved.guesses).toEqual(["Alabama", "Alaska"]);

    click("#capitals-subject");
    expect(element("#feedback").textContent).toBe("Skipped. The answer was Madison.");
    expect(element("#next").hidden).toBe(false);
    expect(element("#score").textContent).toBe("Score: 1");
  } finally {
    for (const [key, descriptor] of Object.entries(original)) {
      if (descriptor) Object.defineProperty(globalThis, key, descriptor);
      else delete globalThis[key];
    }
  }
});
