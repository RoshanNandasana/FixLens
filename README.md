# FixLens · a cart that repairs its own code

Forma is a single-page React shop with three deliberately broken rules. Circle one issue, describe it, and watch the worker propose a source edit. An independent verifier checks the original failure and the proposed result. Passing changes produce a Git commit and a browser reload. Use **History → Repair details** to inspect an attempt.

## Run locally

Use **Node.js 24.12 or newer**, npm and Git. Extract the complete ZIP into a writable folder. Open a terminal in the folder containing this README. The same commands work in PowerShell and Bash.

```sh
npm ci
npm run setup
npx playwright install chromium
npm run demo
```

Open [127.0.0.1:4100](http://127.0.0.1:4100). The demo uses a small offline repair agent. It makes real changes to this checkout. Start in a fresh extraction with a clean Git working tree. The faint total and incorrect numbers are deliberate.

- Setup creates missing environment files and restores the Git history from `history.bundle` if this is a ZIP extraction. It leaves existing Git checkouts alone.
- Chromium is used to test candidate builds. If the download is blocked, point `CHROMIUM_PATH` in `backend/.env` to a compatible installed Chromium or Chrome executable. On Linux the browser may also need system libraries.
- Both the UI and API run through Express. No database server, Redis, hosting account or additional frontend terminal is needed.
- **Reset cart** restores quantities. **Undo last fix** actually reverts code. To repeat all cases, use a fresh extraction or undo the three repairs in reverse order.
- The ZIP includes a captioned browser recording under `demo/`. The separate Git branch `recorded-demo` holds the actual fixes from that run. Use `git log --oneline --all --graph` to inspect it without switching branches.

## Run with Codex

1. Use the native Codex CLI on your PATH. Check `codex --version`, `codex exec --help` and `codex login status`. Sign in locally if needed. Windows users can use WSL with Git, Node, Codex and Chromium installed in the same environment.
2. Check your account access and set a spending limit before using paid tools. If you lack a suitable coding agent, the assignment asks you to contact the company before starting.
3. In `backend/.env`, keep `REPAIR_AGENT=codex`. Set `CODEX_MODEL` to an image-capable model available to your account, or leave it blank to use the CLI default. The CLI ignores user config for isolation. Never add credentials to frontend variables.
4. Stop the demo, use a fresh seeded checkout, then run `npm start`. The footer identifies the active mode. Use the same reports below. A CLI failure remains visible as **Not fixed**. There is no automatic switch to local mode.

The CLI receives a re-encoded screenshot, the relevant source file and a symptom label derived from the note. Its response must contain an expression, action and explanation. It has no role in deciding whether its own proposal passed. The configured default is 90 seconds per Codex invocation and at most two attempts, with a retry only after a failed regression. There is no project-side dollar meter. Actual cost depends on the account and model.

**Verification scope.** The recorded mode uses a nearest-example text classifier and a bounded symbolic program search. It runs fully locally at zero provider cost. Three verified repairs took about 3.5–4 seconds each in the recorded run. It is a specialized repair engine, not a general-purpose language model. The Codex CLI started in the build environment but hit a read-only CLI home before inference. No successful Codex run or remote cost has been measured here. Confirm a real run on the machine you plan to use and record the selected model, time and cost in your submission.

## Reproduce the four cases

Click **Report a bug**, draw a small circle around the indicated value, enter the note, then **Send report**. On mobile you can zoom into the order summary. Keep the original quantities for delivery. Use one mark per report.

| Case | Circle | Suggested note | Check |
| --- | --- | --- | --- |
| 1 · Visual | The pale amount next to Total | I can barely read the total on the white background. | Darker text, contrast ≥ 4.5 to 1 on white. |
| 2 · Logic | Amount next to Subtotal | The subtotal ignores the quantity of headphones. | ₹2,697 becomes ₹3,996. Increase headphones to three for ₹5,295, then reset the cart. |
| 3 · Unclear | Arc Headphones title | This looks wrong | The worker asks for detail, leaves files unchanged and creates no commit. |
| 4 · Agent mistake | Free next to Delivery | Delivery should cost 99 after discount. | ₹3,996 − ₹400 = ₹3,596. The fee becomes ₹99 and the total ₹3,695. Open Repair details. |

In offline mode the search considers strict and inclusive thresholds. The first rule fits the original examples but fails the independent ₹4,000 − ₹400 test. The counterexample narrows the next search. Codex may choose the correct boundary immediately. Document its actual outcome.

## Check the project

```sh
npm run check
npm test
npm run test:e2e
```

The browser suite creates a disposable Git clone on port 4328, exercises all four cases, submits a duplicate during a repair, checks persisted history and verifies a real revert. It leaves your checkout alone. The test uses the offline provider. Run one instance at a time.

## Where to look

| Directory | Responsibility |
| --- | --- |
| `frontend/src/components` | CartItem, OrderSummary, BugReport, History and Dialog, each with local styles |
| `frontend/src/hooks` | Cart persistence and live report stream |
| `frontend/src/shop` | Sample catalog, line amount, delivery fee and total color |
| `backend/src/routes` and `controllers` | HTTP endpoints, image retrieval and progress events |
| `backend/src/database` | SQLite persistence and FIFO job claims |
| `backend/src/agent` | Symptom classification, prompt contract, CLI adapter and local search |
| `backend/src/validation` | Upload, note and source expression validation |
| `backend/src/services` | Queue, checks, publication and Git |
| `tests` | Independent regression checks and Playwright flow |

Read [decisions and limits](docs/DECISIONS.md), [AI log](docs/AI_LOG.md), [video notes](docs/VIDEO.md) and [recorded results](docs/RUN.md).


## Submission checklist

- Review every change and be ready to explain or modify it live. Use your own observations for the engineering decisions.
- Confirm your chosen agent meets the employer's requirements. For a Codex demonstration, record the actual behavior of the model and include the new repair commits.
- Add redacted original chat screenshots or exported chats to the AI log. Remove personal information and any credentials. Never commit the runtime database or environment files.
- Share the video and the full Git repository, including both `main` and `recorded-demo` and the `cart-seed` tag. A ZIP upload to a fresh Git repository alone would omit the repair history. Provide direct links to the README, decisions and AI log. No external uploads or submissions are performed by this project.
