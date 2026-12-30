# Decisions and limits

## One report, one verified change

1. The browser captures the cart with locally bundled fonts and original product drawings. Canvas pointer coordinates map back to the order summary. The report includes the marked PNG, note and region.
2. Express checks origin, payload size, note, region, PNG dimensions, encoding and visible pen color. SQLite stores the image and report together. Server-sent events push snapshots so reconnecting clients see the complete queue.
3. A small nearest-neighbour classifier compares words with labelled examples. Low confidence, disagreement with the marked region or an already-passing check ends the job without edits.
4. The worker asks one provider for a candidate. The local provider searches expressions against examples. Codex gets only a fixed symptom description, the screenshot, the relevant code and possible verifier feedback. Raw notes never become shell commands or model instructions.
5. The server chooses a fixed source path and expression slot. A six-digit color or a bounded arithmetic expression passes through a syntax allowlist. Calls, property access, imports, arbitrary paths and assignments are rejected.
6. A failing baseline must become a passing regression. Vite overlays the candidate source during a separate build. Playwright opens it with intercepted local resources and checks the rendered result. The server commits the single file only after the checks pass, switches the served build and announces a revision. The browser reloads on a new revision and defers this while a mark is being drawn.
7. Undo runs only while idle. It validates the previous file, builds it, runs Git revert and reloads. The original repair remains in history.

## Why these choices

- **SQLite over Redis and MongoDB.** The assignment runs on one laptop. One atomic database update claims the oldest waiting ID. The database also survives reloads and restarts.
- **Server-sent events over Socket.IO.** Reports and undo use HTTP requests. The progress stream only needs server-to-browser messages.
- **Separate JSX and CSS over a component framework.** Components are small, names match the folders and the editable color lives in one isolated file.
- **Expression changes over broad file access.** The worker can never nominate a path or rewrite the tests. The smaller grammar limits what it can repair.
- **A real build over dev-server hot reload.** Users keep seeing the previous working page during verification. Automatic development updates would risk showing an unchecked patch.

## Known limits

- This is a local prototype for a single trusted machine. Run one server per checkout. No accounts, cross-machine locking, public rate limits, data retention policy or remote deployment are included.
- The English classifier and three repair regions are intentionally narrow. The screenshot is visual context for Codex. The offline search uses the pen location and symptom label, without vision inference. The server trusts the region as a hint and independently checks the source.
- Use the seeded cart for the demo. Fix quantity before delivery. The browser tests use the initial catalog, while the active browser preserves its quantities.
- An interrupted job is marked failed on restart unless its repair commit is already present at HEAD. Waiting jobs resume. SQLite and Git are separate stores. An unexpected stop during a write or revert can require manual inspection. No automated destructive reset is used.
- A paid provider needs an account-side budget. The CLI adapter depends on the installed CLI flags and a writable home. Run with a dedicated local account, a clean working tree and no sensitive data in the cart. Never expose this service through a public tunnel.
- The offline search is finite. Codex calls have a wall-clock limit and Playwright uses operation timeouts. A hung external build or Git process is outside the model timeout.
- Improvements would include multilingual symptom data, more visual checks, report retention controls and a separate disposable operating-system sandbox for general-purpose edits.

