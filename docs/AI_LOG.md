# AI use log

[README](../README.md) · [Conversation excerpts](CHAT.md) · [Narration prompts](VIDEO.md) · [Repair records](evidence/recording.json)

## Development and review

I supplied the assignment, a reference project and constraints for the frontend and backend. The coding assistant generated the implementation, ran the checks, recorded the browser and prepared the documentation. The narrated edition uses an AI voice. The local repair engine handled the four reports in the recording.

The table summarizes the requests that shaped the project. The linked excerpts preserve the original wording.

| Prompt | Assistant response | Decision | Reason | Check |
| --- | --- | --- | --- | --- |
| [Which stack fits the task?](CHAT.md#stack-request) | React, Node, SQLite, Socket.IO, Codex CLI and Playwright. | Used server-sent events instead of Socket.IO | Only progress needs a live connection. | Checked EventSource and history after reload. |
| [Build all four cases with separate JSX and CSS files.](CHAT.md#build-and-recording-request) | Build the reporting loop and add an offline repair path. | Used local mode for the demo | The CLI stopped before proposing a fix. | [Failed CLI attempt](evidence/codex-probe.json) and [local results](RUN.md) are recorded separately. |
| [Are all four cases implemented?](CHAT.md#case-review) | Test a second quantity in Chromium. | Kept the extra check | One correct subtotal could be hard-coded. | Changing two pairs of headphones to three raised the subtotal by ₹1,299. |
| [Check the submission and improve the log.](CHAT.md#submission-review) | Re-record the title and save the formulas. | Re-recorded | The circle missed the title. The original export also omitted the formulas. | Compare the [old mark](evidence/first-mark.png) with the [corrected mark](evidence/report-3.png) and replay the commits. |
| [Sync the narration and captions.](CHAT.md#narration) | Match the voice to the browser actions. | Replaced one take | The unclear-report section contained an extra word. | Reviewed the corrected line, the reloads and the timing of both delivery attempts. |
| [Prepare concise submission documents.](CHAT.md#documentation) | Report local and Codex results separately. | Updated the documents | Only local repairs completed. | Clean install, type check, six unit tests, build, replay and browser suite passed. |

## Why the first delivery fix failed

The report said “Delivery should cost 99 after discount.” The first proposal charged ₹99 for the pictured order. That looked right because ₹3,996 minus ₹400 is ₹3,596. Both proposed formulas give the same answer there.

The verifier tried **₹4,000 minus ₹400**. At exactly ₹3,600 delivery should be free.

| Attempt | Proposed expression | Fee at ₹3,600 | Decision |
| --- | --- | --- | --- |
| 1 | `subtotal - discount > 3600 ? 0 : 99` | ₹99 | Rejected before commit |
| 2 | `subtotal - discount >= 3600 ? 0 : 99` | ₹0 | Passed and committed as `02fea7f` |

The worker sent the failed example back to the local search. That ruled out the strict comparison. The [attempt export](evidence/recording.json) preserves both formulas, including the rejected one.

For “This looks wrong,” the worker asked for a specific expected result. The report has zero attempts and no commit.
