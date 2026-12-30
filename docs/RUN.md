# Recorded results

[Video](../demo/FixLens-Walkthrough.mp4) · [AI log](AI_LOG.md) · [Attempt export](evidence/recording.json) · [Revision IDs](evidence/revisions.json)

## The reviewed run

The browser opened the seeded cart at `1f290e6`. The standalone local repair engine classified each marked issue and searched a constrained set of expressions. Each successful repair changed exactly one source file. The recording ends after the last repair is undone.

| Report | What the verifier observed | Recorded attempt time | Commit |
| --- | --- | ---: | --- |
| 1 · Contrast | The total on white improved from 1.40 to 13.97. | 3,187 ms | `ed8fd9e` |
| 2 · Quantity | Two headphones produce ₹3,996 in the basket. Three produce ₹5,295. | 3,603 ms | `46b738e` |
| 3 · Ambiguity | The note lacked an expected result. No edit was proposed. | No repair attempt | None |
| 4 · Delivery | The strict comparison failed for a net order of ₹3,600. The inclusive rule passed. | 8 ms + 3,668 ms | `02fea7f` |
| Undo | Git restored the full tree from immediately before the delivery edit. | Outside repair timing | `b9154c3` |

**Median of three verified repairs** was 3.603 seconds. The check sums attempt times for each repaired report, including a rejected attempt. Times cover proposal, verification, build and commit, excluding queue delay and browser reload. Provider cost was ₹0. This small sample measures a single local recording.

## Verify independently

```sh
npm run verify:demo
git log --oneline 1f290e6..b9154c3
git show ed8fd9e
git show 46b738e
git show 02fea7f
git diff --exit-code 46b738e b9154c3
```

The [replay script](../scripts/verify-demo.mjs) reads the four exported reports and their Git objects. It checks the failing baseline, applies each saved expression in memory, reruns the calculation or color check and compares the accepted text with the commit. It also verifies the undo tree and that no commit intervened for report 3. It does not call a remote model or change your branch. Run `npm run test:e2e` for an independent browser run.

## Prior run and unsuccessful probe

- [Earlier recording](evidence/first-run.json) used `79bad4c` as the baseline. `recorded-demo` contains `dabc911`, `2920943`, `65083c0` and undo `42f21fa`. Review found that its [third mark](evidence/first-mark.png) missed the product title. The new run measures the text itself and records both candidate expressions.
- [Codex CLI probe](evidence/codex-probe.json) stopped before a proposal. The application marked the report failed. Follow-up CLI diagnostics showed a read-only file system during initialization. The probe was independent of both recorded runs and its initial report ID belongs to a different database.
- The two runs have separate histories, `recorded-demo` and `review-demo`. Both are ancestors of `main`. The merges retained the seeded main tree so a new reviewer can reproduce the bugs. No timestamps or existing repair commits were rewritten.

## Reading the export

The database stores the latest status of each report. Undo overwrites the fourth report's status and latest message but retains the fix hash and attempts. A null requested model means that no model name was recorded. A null commit indicates that a report produced no edit. The JSON and PNG files come from the synthetic demo cart only. No private database, session credentials or hidden model reasoning are included.
