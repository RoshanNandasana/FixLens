# FixLens

A local shopping cart web application that can diagnose and repair bugs in its own source code. Circle a visual or calculation bug on a screenshot, describe what you expected, and FixLens validates a targeted patch, builds and tests it in Chromium, commits the fix to Git, and reloads the live cart.

## Quick Links

| Resource | Purpose |
| --- | --- |
| [Narrated Demo Video](demo/FixLens-Narrated.mp4) | Walkthrough recording of all four report cases and undo |
| [Decisions & Limitations](docs/DECISIONS.md) | Architecture choices, safety boundaries, and known limits |
| [AI Log](docs/AI_LOG.md) | Summary of prompts, decisions, and review findings |
| [Recorded Results](docs/RUN.md) | Measured timings, commit hashes, and reproduction commands |
| [Conversation Excerpts](docs/CHAT.md) | Preserved prompt excerpts behind design decisions |
| [Raw Attempt Data](docs/evidence/recording.json) | Exported JSON log of the recorded local repair run |

## Features

- **In-browser bug reporting**: Captures a PNG screenshot of the cart with `html-to-image` and lets users circle a specific UI region on an annotation canvas.
- **Live repair queue & streaming**: Persists reports in SQLite (`node:sqlite`), queues them in a single background worker, and streams status updates to connected tabs via Server-Sent Events (SSE).
- **Scoped AST & syntax validation**: Restricts proposed edits to a single server-selected expression in the target file, verified with `acorn` before testing.
- **Automated regression & browser verification**: Runs calculation/contrast checks, builds the candidate bundle with Vite, and inspects the live UI in headless Chromium via Playwright before accepting a patch.
- **Safe Git commits & one-click undo**: Commits accepted fixes directly to the current branch, reloads connected clients while preserving cart quantities, and supports reverting the latest fix with **Undo last fix**.

## Tech Stack

| Layer | Tools |
| --- | --- |
| **Frontend** | React 19, Vite 7, `html-to-image`, `lucide-react`, `@fontsource-variable/dm-sans` |
| **Backend** | Node.js (`>=24.12.0`), TypeScript, Express 5, Zod, Acorn, `pngjs`, Server-Sent Events (SSE) |
| **Database** | SQLite (`node:sqlite`) |
| **Verification & Testing** | Playwright (Chromium), `node:test`, `tsc --noEmit` |

## Getting Started

### Requirements

- **Node.js 24.12 or newer** (for native `.ts` execution and `node:sqlite`)
- **npm** and **Git** in a clean, writable checkout

> [!NOTE]
> Successful repairs create real Git commits on your current branch. Commit or stash any work in progress before testing.

### Installation & Setup

Run these commands in the project root (`FixLens/`):

```sh
npm ci
npm run setup
npx playwright install chromium
npm run demo
```

Open **[http://127.0.0.1:4100](http://127.0.0.1:4100)**. No API key or external database is required for the recorded local mode.

- `npm run setup` creates missing `.env` files from `backend/.env.example` and `frontend/.env.example`. On a fresh ZIP extraction, it also restores Git history from `history.bundle`.
- If Chromium is already installed locally, you can skip `npx playwright install chromium` and set `CHROMIUM_PATH` in `backend/.env`.

### Environment Variables

**Backend (`backend/.env`)**

| Variable | Purpose | Default |
| --- | --- | --- |
| `PORT` | HTTP server port | `4100` |
| `REPAIR_AGENT` | Repair engine (`local` or `codex`) | `codex` (overridden to `local` by `npm run demo`) |
| `CODEX_MODEL` | Optional image-capable model for Codex CLI | Blank (uses CLI default) |
| `AGENT_TIMEOUT_MS` | Timeout per repair invocation in ms | `90000` |
| `MAX_ATTEMPTS` | Maximum repair proposals per report | `2` |
| `CHROMIUM_PATH` | Path to local Chromium binary | Blank (uses Playwright's Chromium) |

**Frontend (`frontend/.env`)**

| Variable | Purpose | Default |
| --- | --- | --- |
| `VITE_STORE_NAME` | Storefront name embedded at build time | `Forma` |
| `VITE_CURRENCY` | Display currency code | `INR` |

## Try the Four Reports in Order

Start on `main`, which keeps the original planted bugs intact. Click **Report a bug**, circle the target area, enter the note, and click **Send report**. Open **History → Repair details** to inspect proposals, timings, and verification results.

| Circle | Report Note | Expected Behavior |
| --- | --- | --- |
| [Faint total](docs/evidence/report-1.png) | `I can barely read the total on the white background.` | The page reloads. The total text becomes darker (`1.40` → `13.97` contrast) and the amount stays the same. |
| [Subtotal](docs/evidence/report-2.png) | `The subtotal ignores the quantity of headphones.` | `₹2,697` becomes `₹3,996`. Increase headphone quantity to 3 and verify `₹5,295`, then click **Reset cart**. |
| [Product name](docs/evidence/report-3.png) | `This looks wrong` | The app asks for the expected result and leaves source files and Git history unchanged. |
| [Delivery fee](docs/evidence/report-4.png) | `Delivery should cost 99 after discount.` | The first proposal fails the exact `₹3,600` threshold check. The retry passes; delivery becomes `₹99` and total becomes `₹3,695`. |

**Undo last fix** creates a revert commit for the most recent repair. **Reset cart** only resets item quantities.

## Repair Modes, Timings & Cost

| Mode | Method | Time per Fix | Model Fees |
| --- | --- | --- | --- |
| **Recorded demo** (`npm run demo`) | Nearest-example text classifier and bounded search over colors and arithmetic expressions. No external LLM runs. | **3.60 s median** (`3.187 s`, `3.603 s`, `3.676 s`) | **₹0** |
| **Optional live CLI** (`npm start`) | `codex exec` with an image-capable model via `CODEX_MODEL`. | No completed fix in test environment | Unmeasured |

Timings in [recording.json](docs/evidence/recording.json) include retries, Vite build, Chromium checks, and Git commit, excluding queue wait and browser reload.

To test with Codex CLI: install and sign in to `codex`, ensure a writable CLI home, set a spending limit, set `REPAIR_AGENT=codex` in `backend/.env`, stop demo mode, and run `npm start`. See [codex-probe.json](docs/evidence/codex-probe.json) for the recorded startup failure in a read-only CLI home.

## How Repairs Work

1. **Capture & Validate**: React captures a screenshot PNG and maps the user's drawn circle to a UI region. Express validates the payload with Zod and stores the report in SQLite.
2. **Diagnose**: The background worker checks that the note matches the circled region and confirms the current code fails a baseline regression test.
3. **Patch & Verify**: The repair engine proposes a replacement expression, `acorn` syntax validation enforces the edit scope, Vite builds a candidate bundle, and Playwright verifies the rendered cart in Chromium.
4. **Commit & Reload**: The server commits the single changed file to Git, switches the served build, and notifies connected browsers via SSE to reload while keeping cart quantities.

## Verification & Tests

```sh
npm run check        # TypeScript type check (tsc --noEmit)
npm test             # 6 unit tests (validation, patch grammar, repair logic, export)
npm run verify:demo  # Replays recorded proposals against Git history & checks demo/FixLens-Narrated.mp4
npm run test:e2e     # Full Playwright suite in an isolated clone on port 4328
```

- `npm run verify:demo` requires the full checkout with Git history and `demo/FixLens-Narrated.mp4`.
- `npm run log:export` exports timings, statuses, and commit references under `.runtime/` (pass `-- --include-text` for a private copy containing notes and expressions).
