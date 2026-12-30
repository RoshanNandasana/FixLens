# FixLens

A shopper circles a bug on a screenshot. FixLens proposes a small source change, tests it in Chromium, commits it and reloads the cart. A failed check keeps the previous page live.

[Watch the 3:25 walkthrough](demo/FixLens-Walkthrough.mp4) · [AI log](docs/AI_LOG.md) · [Decisions and limits](docs/DECISIONS.md) · [Recorded results](docs/RUN.md) · [Video prompts](docs/VIDEO.md)

![The shopper marks a delivery charge that ignores the discount](docs/evidence/report-4.png)

The cart above shows why the order of operations matters. ₹3,996 qualifies for a ₹400 discount. That leaves ₹3,596, four rupees below free delivery. The first proposed fix worked for this cart but failed for a different customer spending exactly ₹3,600.

## Run the cart

Use **Node.js 24.12 or later**, npm and Git in a writable checkout. Start from a Git clone or the supplied ZIP with its history bundle. Run these commands in the folder containing this README.

```sh
npm ci
npm run setup
npx playwright install chromium
npm run demo
```

Open [the local cart](http://127.0.0.1:4100). No API key or database service is required for the recorded mode. A successful report changes a tracked source file and makes a local Git commit. Commit any work in progress before testing.

Setup creates missing environment files from [frontend defaults](frontend/.env.example) and [backend defaults](backend/.env.example). It restores Git history on a fresh ZIP extraction. An existing checkout keeps its history. If the browser download is unavailable, set `CHROMIUM_PATH` in `backend/.env` to a compatible local Chromium executable.

## Reproduce the four reports

Click **Report a bug**, circle one value, enter the note and send. Open **History → Repair details** for the proposed expression, verification result and duration. On a phone, use **Zoom to order summary** for the amounts.

| Mark | Enter this note | Expected behavior |
| --- | --- | --- |
| [Faint total](docs/evidence/report-1.png) | I can barely read the total on the white background. | Contrast on white improves from 1.40 to 13.97. The amount stays the same. |
| [Subtotal](docs/evidence/report-2.png) | The subtotal ignores the quantity of headphones. | ₹2,697 becomes ₹3,996. Increase the headphones to three and expect ₹5,295. Then click **Reset cart**. |
| [Product name](docs/evidence/report-3.png) | This looks wrong | A request for detail appears. No patch, commit or reload occurs. |
| [Free delivery](docs/evidence/report-4.png) | Delivery should cost 99 after discount. | The first proposal fails the exact threshold test. The retry charges ₹99 on this order. The total becomes ₹3,695. |

**Undo last fix** reverts the most recent change with a new commit. **Reset cart** only restores quantities. To repeat the demonstration, undo the three fixes in reverse order or use a clean clone.

## Which agent runs?

| Mode | Method | Time per verified repair | Provider cost |
| --- | --- | --- | --- |
| `npm run demo` · recorded | Nearest-example text classifier and a bounded search over colors and arithmetic expressions. No hosted language model runs. | 3.603 seconds median for three repairs, 3.187–3.676 seconds observed | ₹0 |
| `npm start` · Codex CLI | `codex exec` with an image-capable model selected by `CODEX_MODEL`, or the CLI default if blank | No completed inference in the test environment | Unmeasured |

The recorded time includes failed attempts, build and browser checks. It excludes queue time. The **offline agent** uses the mark position and note, with a fixed set of candidate operations. It can address only three regions. The [Codex probe](docs/evidence/codex-probe.json) failed during startup because the CLI home was read-only. The app reported the failure and created no commit.

### Optional Codex run

1. Install a native Codex CLI on the same PATH as Node and Git. Check `codex --version`, `codex exec --help` and `codex login status`. Use a writable CLI home. On Windows, WSL is an option if all three tools and Chromium run there.
2. Set an account spending limit before paid use. Use the sample catalog without private data. The CLI gets a PNG, one relevant source file and a fixed symptom description. The raw note stays in the local report database.
3. Stop demo mode. In a clean checkout, set `REPAIR_AGENT=codex` in `backend/.env`, optionally pin an accessible image-capable model with `CODEX_MODEL`, and run `npm start`.
4. Check the footer for **Codex mode**. A failed invocation stays visible. The app allows 90 seconds per invocation by default and at most two proposals. The second is allowed after a failed regression check. A remote model may solve the threshold on its first try.

## How a repair reaches the browser

1. React captures the cart. The annotation canvas maps the mark to a region. [Validation](backend/src/validation/report.ts) checks the PNG and note before SQLite stores the report.
2. The [worker](backend/src/services/queue.ts) processes the oldest waiting report. Server-sent events update connected tabs. A reconnect restores the full snapshot.
3. The [classifier](backend/src/agent/diagnose.ts) checks the note against the region. A failing baseline is required. The agent proposes a replacement for one server-selected expression.
4. A [syntax check](backend/src/validation/patch.ts) restricts the edit. The [verifier](backend/src/services/verify.ts) runs independent checks and builds a candidate that Playwright can inspect before publication.
5. The server [commits one file](backend/src/services/git.ts), switches the served build and publishes a new revision. Clients reload and keep their cart quantities.

## Verify the claims

```sh
npm run check
npm test
npm run verify:demo
npm run build
npm run test:e2e
```

- `verify:demo` checks the saved proposals against the recorded Git objects. Use a full clone with history. The script compares the undo with the exact earlier file tree.
- `test:e2e` uses a disposable Git clone on port 4328. It tests screenshot drawing, duplicate reports, all four outcomes, reload, undo and mobile width. It runs locally without Codex access.
- `npm run log:export` saves timings, statuses and commit references under `.runtime/`. Add `-- --include-text` for a private copy with notes, outputs and expressions. Review and redact that copy before sharing. Neither export includes images or credentials from environment files.

The main branch retains the planted defects and the real repair commits in its history. See [the evidence guide](docs/RUN.md) to inspect them without changing your checkout.
