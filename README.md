# U.S. State Flags

Guess the state shown on each flag. Each game shuffles all 50 states and tracks how many you identify correctly.

## Run locally

Serve the repository with any static HTTP server. For example, run `python3 -m http.server 8000` and open `http://localhost:8000`. Use HTTPS or localhost so the browser can install the service worker.

Open the quiz while online and wait for **Ready to play offline**. Setup caches the app and all 50 flag images from [Flagpedia](https://flagpedia.net/us-states), so full rounds and score-table thumbnails work without a connection afterward. The web app manifest also provides home-screen icons where supported.

## Tests

Run `bun test` from the repository root.
