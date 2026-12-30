# Decisions and limitations

[Project](../README.md) · [AI log](AI_LOG.md) · [Recorded results](RUN.md)

## What shaped the implementation

| Decision | Alternative considered | Reason and consequence |
| --- | --- | --- |
| Store the queue and report history in SQLite. | Use Redis plus a second database. | One atomic update claims the oldest waiting report. A single local worker keeps Git changes in order. |
| Push progress over server-sent events. | Use Socket.IO for both directions. | Reports and undo already use HTTP. On reconnect, the stream sends a full snapshot. |
| Let the agent return a color or arithmetic expression. | Give the agent write access to the repository. | The server fixes the destination and controls the tests. This restricts the number of issues the agent can handle. |
| Build the candidate separately. | Edit a Vite development server in place. | A bad candidate stays out of the visible cart. A passing candidate gets a commit and a reload. Verification adds a few seconds. |
| Give the agent one failed check for a retry. | Keep asking until an answer passes. | The delivery boundary offers a useful counterexample. Two proposals bound the work and preserve the first failure. |
| Use Git revert for undo. | Reset the branch to an older revision. | Reviewers can inspect both the repair and its reversal. Undo waits for an idle queue. |

## Known issues

- **Scope.** The offline engine recognizes three English symptom categories. It uses the region of the pen mark and the note. It does not interpret screenshot pixels with a vision model. An unsupported region or unclear note gets a request for detail.
- **Order matters.** The seeded quantity defect masks the delivery problem. Repair quantity first and restore the sample quantities before testing delivery.
- **Local use.** Run one server in a trusted, clean checkout. No user accounts, remote deployment, distributed locks or automated retention policy are included. SQLite keeps notes and screenshots on disk.
- **Recovery.** Waiting reports survive a restart. An interrupted repair is marked failed unless its matching commit is already at the tip. Git and SQLite cannot commit atomically. A crash during a write or undo may require inspection.

## Unfinished work

The live Codex invocation failed during initialization in the build environment. Its CLI home was read-only. The model identity, successful repair time and cost for that mode remain unverified. A provider spending limit must be set on the account. The application enforces a per-invocation timeout and attempt cap. External build and Git commands have no overall watchdog.

The next changes would be a wider set of visual checks, more language examples, and recovery tests that interrupt the worker between a Git write and a database update.
