# Recorded repairs

[README](../README.md) · [AI log](AI_LOG.md) · [Raw attempt data](evidence/recording.json) · [Git revisions](evidence/revisions.json)

The reviewed run started at `d437d58` on the `review-demo` branch. The main branch contains the repair history and still opens with the original bugs.

| Report | Observed result | Time | Commit |
| --- | --- | ---: | --- |
| [Total contrast](evidence/report-1.png) | `#d4dae5` changed to `#2c2c2c`. Contrast on white rose from 1.40 to 13.97. | 3,187 ms | `c61dc7d` |
| [Quantity](evidence/report-2.png) | `price * quantity` produced ₹3,996 for two pairs and ₹5,295 for three. | 3,603 ms | `a2f4a00` |
| [Unclear report](evidence/report-3.png) | The marked product name gave no evidence of a supported bug. The worker requested details. | No attempt | None |
| [Delivery](evidence/report-4.png) | The first proposal missed equality. The retry passed at ₹3,600 and charged ₹99 at ₹3,596. | 8 + 3,668 ms | `ef4c159` |
| Undo | Git restored the tree immediately before the delivery change. | Excluded | `55c6a5f` |

The fourth report ends with status `reverted` because the walkthrough finishes by undoing that repair. Its two attempts and original commit remain in the database export.

## Reproduce the checks

Run these commands from the project root after setup. They inspect the saved history without switching branches.

```sh
npm run verify:demo
git log --oneline d437d58..55c6a5f
git show ef4c159 -- frontend/src/shop/pricing.js
git diff --exit-code a2f4a00 55c6a5f
```

The final command should print nothing and exit successfully. It compares the entire tree after undo with the tree just after the quantity fix.

## Other runs

The [earlier recording](evidence/first-run.json) used `recorded-demo`. The [separate Codex attempt](evidence/codex-probe.json) ended after 7.981 seconds without a proposal or commit. Follow-up diagnostics identified a read-only CLI home. Neither run contributes to the three-fix median.
