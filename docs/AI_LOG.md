# AI log · FixLens

[Walkthrough](../demo/FixLens-Walkthrough.mp4) · [Conversation excerpts](CHAT.md) · [Recorded attempts](evidence/recording.json) · [Git verification](RUN.md)

**The most useful failure happened at ₹3,600.** Both candidate rules charged the correct fee for the screenshot. Only a test at the exact free-delivery threshold distinguished them. The worker rejected the first rule, supplied the failing example and committed the corrected proposal.

## 1. Development and review

The applicant supplied the assignment, reference project, layout constraints and review requests. The coding assistant proposed the stack, generated the implementation, ran checks, recorded the browser and prepared the documentation. The prompts below are abbreviated. The linked excerpts preserve the original wording. Work within one request is grouped together.

| Prompt | What the assistant proposed or found | Decision | Why | How it was checked |
| --- | --- | --- | --- | --- |
| [Choose a stack for the assignment](CHAT.md#stack-request) | React, Node, TypeScript, SQLite, Socket.IO, Codex and Playwright. | **Changed** | The frontend request specified JSX and CSS. A browser only needs a one-way progress stream after submitting a report. | [JSX components](../frontend/src/components), [EventSource subscription](../frontend/src/hooks/useReports.js) and reload checks. |
| [Build from the PDF and starter structure](CHAT.md#build-and-recording-request) | Separate routes, controllers, validation, persistence and repair logic. Add a browser recording. | **Accepted with changes** | The worker needs one durable queue. Authentication, email and a second store would add setup without helping a repair. | A clean install, a duplicate report during processing, three repair commits and a real undo. |
| [Check all four cases](CHAT.md#case-review) | Review the actual patches and the recorded provider before declaring the cases complete. | **Qualified** | The four demonstrated outcomes came from the offline engine. The Codex process exited before producing a change. | [First run](evidence/first-run.json), [failed CLI probe](evidence/codex-probe.json) and the first repair branch. |
| [Audit the five hand-in items and improve the log](CHAT.md#submission-review) | Check the recorded notes, screenshots and commits. Export attempts, replay the failed comparison and re-record the incorrect mark. | **Accepted** | The first recording circled blank space beside the title. The old evidence also omitted the expressions. | Compare the [first mark](evidence/first-mark.png) with the [new mark](evidence/report-3.png). Run `npm run verify:demo`. |

## 2. What changed during implementation

These are debugging observations within the build and review requests. They were not separate conversations.

| Observation | Change | Evidence |
| --- | --- | --- |
| The initial font import referred to a path the package did not export. | Use the package entry point. | [React entry](../frontend/src/main.jsx) and production build. |
| A generic syntax-tree node lacked the fields needed for a safe arithmetic check. | Narrow the expression types and reject unsupported operands. | `6ee22b1` and [rejection tests](../tests/repair.test.ts). |
| The installed browser wrapper had no executable behind it. The browser download also failed here. | Point Playwright to an available Chromium binary using `CHROMIUM_PATH`. | [Browser suite](../tests/browser.mjs) and recorded walkthrough. |
| The Codex process stopped after 7.981 seconds. Follow-up diagnostics showed a read-only CLI home. | Preserve the failure. Run the separate offline mode for the demonstration. | [Probe](evidence/codex-probe.json) records a failed status and no Git hash. This timing is excluded from repair performance. |
| The original report history rounded very short checks to 0.0 seconds. | Display subsecond attempts in milliseconds. | `1f290e6` and the fourth report in the new video. |

## 3. In-app repair decisions

The rows below are the application's runtime inputs and decisions. The offline worker receives a fixed symptom and searches candidate expressions. An unsupported report stops before a proposal. The [raw attempt export](evidence/recording.json) includes the submitted notes, elapsed milliseconds and exact proposal strings.

| Report or feedback | Proposal | Outcome | Reason | Independent check |
| --- | --- | --- | --- | --- |
| [1](evidence/report-1.png) · “I can barely read the total on the white background.” | Replace `#d4dae5` with `#2c2c2c`. | **Accepted** | The original text had insufficient contrast on white. | Chromium checked the rendered value. Contrast increased from 1.40 to 13.97. Commit `ed8fd9e`. |
| [2](evidence/report-2.png) · “The subtotal ignores the quantity of headphones.” | Change the line rule from `price` to `price * quantity`. | **Accepted** | The row showed two units while the subtotal counted one. | The subtotal moved from ₹2,697 to ₹3,996, then to ₹5,295 after increasing quantity. Commit `46b738e`. |
| [3](evidence/report-3.png) · “This looks wrong” | Request a specific symptom and an expected result. | **No edit** | The marked product title supplied no evidence of a supported defect. | Zero attempts and no commit. The report remained visible after reload. |
| [4a](evidence/report-4.png) · “Delivery should cost 99 after discount.” | `subtotal - discount > 3600 ? 0 : 99` | **Rejected** | Strict comparison wrongly charges ₹99 when the discounted amount is exactly ₹3,600. | The independent case supplied ₹4,000 and a ₹400 discount. Expected fee ₹0. No commit for this proposal. |
| 4b · “Delivery for 4000 minus 400 should be 0.” | `subtotal - discount >= 3600 ? 0 : 99` | **Accepted** | Including equality fixes the boundary and preserves the screenshot case. | ₹3,596 still costs ₹99. Exactly ₹3,600 costs ₹0. Commit `02fea7f`. |

The user-facing undo control then created `b9154c3`. It restored the file tree immediately before the delivery repair. That is why the exported fourth report has status `reverted`.

## 4. Video production

The [build request](CHAT.md#build-and-recording-request) incorporated the assignment's video instructions. The coding assistant scripted Playwright actions, recorded a running browser and rendered timed captions. The [review request](CHAT.md#submission-review) led to a fresh recording using the updated UI. There was no separate video-generation model or additional dialogue to export. The [video notes](VIDEO.md) contain the report prompts and caption script.
