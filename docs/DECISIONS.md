# Decisions and limitations

[README](../README.md) · [AI log](AI_LOG.md) · [Recorded results](RUN.md)

## Decisions

- **One queue in SQLite.** Reports and their screenshots survive a restart. A single worker processes them in arrival order so two repairs cannot edit the same checkout at once. Redis would add a second service for a single local process.
- **One expression per repair.** The server picks the file and accepts only a color or a pricing expression. It maps the note to a predefined task before invoking Codex. Giving the agent repository access would let it change the tests used to judge its work.
- **Check before publishing.** The worker tests the rule, builds a separate copy and opens it in Chromium. A failed rule can supply one counterexample for a retry. A failed build leaves the current cart available.
- **Keep undo in Git.** A revert preserves the original repair and shows exactly what was undone. Only the latest active fix can be reversed, and the queue must be idle.

## Known problems

- The classifier expects English. Local mode uses the marked region and note. It cannot diagnose arbitrary screenshots.
- The quantity bug hides the delivery bug. Fix quantity first and restore the sample quantities before checking delivery.
- Screenshots and notes stay in the local SQLite database. There is no automatic deletion. Use sample data.
- Git and SQLite update separately. A crash between writes can require manual inspection of the last commit.

## Unfinished work

1. Complete a live Codex repair with a writable CLI home and record the model ID, elapsed time and actual cost. The recorded run used local mode.
2. Add recovery tests for a restart during commit or undo. The 90-second default timeout applies to each Codex invocation. Build and Git commands still need a deadline.
3. Extend visual checks beyond text contrast, starting with clipped totals on narrow screens.
