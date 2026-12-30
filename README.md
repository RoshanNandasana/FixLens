# FixLens

FixLens is a local shopping cart that can repair three bugs in its own source code. Circle a problem on a screenshot and describe what you expected. The cart reloads after the proposed change passes its checks and the worker commits it to Git.

[Walkthrough video](demo/FixLens-Walkthrough.mp4) · [Decisions and limitations](docs/DECISIONS.md) · [AI log](docs/AI_LOG.md) · [Recorded results](docs/RUN.md)

## Run locally

Use **Node.js 24.12 or newer**, npm and Git. Start with a clean, writable checkout. Successful repairs create real commits on your current branch.

Run these commands in the project root.

```sh
npm ci
npm run setup
npx playwright install chromium
npm run demo
```

Open **[http://127.0.0.1:4100](http://127.0.0.1:4100)**. The demo needs no API key.

- Setup creates missing `.env` files. In a fresh extraction of the full project ZIP, it also restores Git history from `history.bundle`.
- If Chromium is already installed, skip the browser download and set `CHROMIUM_PATH` in `backend/.env` to its executable.

## Try the four reports in order

Start on `main`, which keeps the original bugs available for testing. Choose **Report a bug**, circle the item, enter the note and select **Send report**. Open **History → Repair details** to inspect the attempts.

| Circle | Report | What to check |
| --- | --- | --- |
| [Faint total](docs/evidence/report-1.png) | I can barely read the total on the white background. | The page reloads. The text gets darker and the amount stays the same. |
| [Subtotal](docs/evidence/report-2.png) | The subtotal ignores the quantity of headphones. | ₹2,697 becomes ₹3,996. Increase the headphone quantity to three and check for ₹5,295. Then select **Reset cart**. |
| [Product name](docs/evidence/report-3.png) | This looks wrong | The app asks for the expected result and leaves the code unchanged. |
| [Delivery fee](docs/evidence/report-4.png) | Delivery should cost 99 after discount. | The first proposal fails at exactly ₹3,600. The retry passes. This cart now shows ₹99 for delivery and ₹3,695 in total. |

**Undo last fix** creates a revert commit. **Reset cart** only resets quantities.

## Agent, model and cost

| Mode | Agent and model | Time per fix | Model fees |
| --- | --- | --- | --- |
| Recorded demo · `npm run demo` | Nearest-example text classifier and a search over a small set of colors and formulas. No language model runs. | **3.60 s median** across three fixes | **₹0** |
| Optional · `npm start` | Codex CLI via `codex exec`. Set `CODEX_MODEL` to select an image-capable model. A blank value omits the model flag. | No completed fix | Unmeasured |

The [recorded attempts](docs/evidence/recording.json) took 3.187, 3.603 and 3.676 seconds. These timings include retries, build, browser checks and commit. They exclude queue time and page reload.

For Codex, install and sign in to the CLI, use a writable CLI home and set a spending limit before paid use. Set `REPAIR_AGENT=codex` in `backend/.env`, stop the demo and run `npm start`. The [recorded Codex attempt](docs/evidence/codex-probe.json) stopped during startup. No model was confirmed.

## How repairs work

React captures the screenshot. Express stores the report in SQLite and streams progress to the browser. A worker checks that the note matches the marked area and that the current code fails a test. It validates the proposed edit, builds the cart and checks it in Chromium before committing one file.

## Verify the project

```sh
npm run check
npm test
npm run verify:demo
npm run test:e2e
```

The replay checks the saved attempts against Git history. It needs the full checkout, including the tracked file `demo/FixLens-Walkthrough.mp4`. The browser suite runs in a disposable clone on port 4328 and covers all four reports, duplicate submissions, reload and undo.
