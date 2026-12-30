# AI use and verification

This is the build assistant’s record of work for this package. The acceptance column records implementation decisions made during this build. It does not claim the applicant personally made or reviewed every decision. Add any further exchanges, changes and evidence before submitting.

| Prompt or report | Suggestion or result | Decision | Reason | Check |
| --- | --- | --- | --- | --- |
| Which frontend and backend stack fits the VideoSDK first round? | React, TypeScript, SQLite, Socket.IO, Codex, Playwright, Git | Changed | JSX with paired CSS followed the later request. Server-sent events cover the one-way status stream. Native Node SQLite, Git and test APIs reduce setup. | Type check, build, reconnect and browser test |
| Use the supplied startup ZIP as the organizational reference, cover the PDF rules and avoid unnecessary features. | Preserve routes, controllers, validation and database boundaries. Isolate the repair code. | Accepted | The sample’s user, auth, mail and Redis modules were unrelated. | Compared the archive tree with the finished modules |
| Same build request, review the first compile | The font package’s latin.css path failed and the initial parser type was too broad. | Changed | Use the package entry point and narrow expression nodes. | Production build and TypeScript succeeded |
| Same build request, test a real repair | Codex CLI stopped while initializing with a read-only home. | Rejected as evidence of a fix | No proposal existed. Do not silently substitute a provider. | Report showed Not fixed, no source commit. Kept CLI mode separate. |
| Same build request, test in a browser | The system browser wrapper had no binary, and the Playwright download was blocked in this build environment. | Changed | Used an available Chromium binary via CHROMIUM_PATH. | Ran the actual cart in Playwright |
| I can barely read the total on the white background. | Darken the total on white | Accepted | The original foreground failed contrast. | Browser check, commit dabc911 |
| The subtotal ignores the quantity of headphones. | Multiply unit price and count | Accepted | One-unit sums fail on multiple items. | Mixed lines and quantity change, commit 2920943 |
| This looks wrong | Ask for a specific symptom | Accepted | Correct title, insufficient information | No commit, persisted Not fixed |
| Delivery should cost 99 after discount. | Strictly greater than 3600 | Rejected | Exactly 3600 must qualify. | Counterexample 4000 minus 400 |
| Delivery for 4000 minus 400 should be 0. | Include the boundary | Accepted | The extra example disambiguated the comparison. | Regression and browser passed, commit 65083c0 |
| Same PDF request, produce the demo | Record real browser actions, use timed captions and show the failed attempt | Accepted | Explains limitations and the retry without simulating a remote model. | Video, timestamped script and Git history |

The relevant prompt excerpts are in [the conversation notes](CHAT.md). The currently running assistant cannot export the account's original conversation from the chat interface. Before submitting, add a redacted chat export or screenshots of the original exchanges, including any subsequent ones. Never include tokens, account identifiers or private details.

