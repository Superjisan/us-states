# U.S. States Trivia

Guess the state shown on each flag. Each game shuffles all 50 states and tracks how many you identify correctly.  Switch to **Capitals** to name each state's capital instead.  Both subjects have **Play** and **Study** modes, and each keeps its own saved progress.

## Run locally

The quiz reads all 50 state flags from `flags/`. To populate or refresh that directory, run `bun scripts/download-flags.js` while online. The source is [Flagpedia](https://flagpedia.net/us-states).

Once the files are present, run `bun start` and open `http://localhost:8000`.  Set `PORT` to use a different port. A local server works without internet access, including on the first visit. On an HTTPS host, open the quiz and wait for **Ready to play offline** to cache the page and its assets in the browser.

## Tests

Run `bun test` from the repository root.
