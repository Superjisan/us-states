import { mkdir } from "node:fs/promises";
import { flagUrl, states } from "../js/quiz.js";

const downloaded = [];
for (let index = 0; index < states.length; index += 6) {
  const batch = states.slice(index, index + 6);
  downloaded.push(...await Promise.all(batch.map(async state => {
    const destination = flagUrl(state);
    const source = new URL(destination.split("/").at(-1), "https://flagcdn.com/");
    const response = await fetch(source, { signal: AbortSignal.timeout(30_000) });
    if (!response.ok) throw new Error(`${state.name}: HTTP ${response.status}`);
    const svg = await response.text();
    if (!/<svg[\s>]/i.test(svg)) throw new Error(`${state.name}: expected an SVG image`);
    return { destination, svg };
  })));
}

await mkdir(new URL("../flags/", import.meta.url), { recursive: true });
await Promise.all(downloaded.map(({ destination, svg }) =>
  Bun.write(new URL(`../${destination}`, import.meta.url), svg)
));
console.log(`Saved ${downloaded.length} flag images in flags/.`);
