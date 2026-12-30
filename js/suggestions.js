export function bindSuggestions(input, listbox, getNames) {
  let activeIndex = -1;

  function close() {
    activeIndex = -1;
    listbox.hidden = true;
    input.setAttribute("aria-expanded", "false");
    input.removeAttribute("aria-activedescendant");
  }

  function choose(option) {
    input.value = option.textContent;
    input.focus();
    close();
    input.dispatchEvent(new Event("change", { bubbles: true }));
  }

  function render() {
    close();
    const query = input.value.trim().replace(/\s+/g, " ").toLowerCase();
    if (!query) return;

    const matches = getNames().filter(name => name.toLowerCase().includes(query)).slice(0, 12);
    if (!matches.length) return;

    listbox.replaceChildren(...matches.map((name, index) => {
      const option = document.createElement("div");
      option.id = `${listbox.id}-${index}`;
      option.tabIndex = -1;
      option.setAttribute("role", "option");
      option.setAttribute("aria-selected", "false");
      option.textContent = name;
      option.addEventListener("mousedown", event => event.preventDefault());
      option.addEventListener("click", () => choose(option));
      return option;
    }));
    listbox.hidden = false;
    input.setAttribute("aria-expanded", "true");
  }

  input.addEventListener("input", render);
  input.addEventListener("focus", render);
  input.addEventListener("blur", event => {
    if (!listbox.contains(event.relatedTarget)) close();
  });
  listbox.addEventListener("focusout", event => {
    if (event.relatedTarget !== input && !listbox.contains(event.relatedTarget)) close();
  });
  input.addEventListener("keydown", event => {
    if (listbox.hidden || event.isComposing) return;
    const options = listbox.children;

    if (event.key === "Escape") {
      event.preventDefault();
      close();
    } else if (event.key === "Enter") {
      event.preventDefault();
      choose(options[Math.max(0, activeIndex)]);
    } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const direction = event.key === "ArrowDown" ? 1 : -1;
      options[activeIndex]?.setAttribute("aria-selected", "false");
      if (activeIndex === -1 && direction === -1) activeIndex = 0;
      activeIndex = (activeIndex + direction + options.length) % options.length;
      const active = options[activeIndex];
      active.setAttribute("aria-selected", "true");
      input.setAttribute("aria-activedescendant", active.id);
      active.scrollIntoView({ block: "nearest" });
    }
  });

  return close;
}
