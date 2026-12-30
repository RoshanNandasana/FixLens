# Recorded verification

The attached demonstration was recorded from a clean checkout at `79bad4c`. The figures below come from SQLite attempt records for the local agent. They include verification time, excluding time spent waiting in the queue. Different machines will give different timings.

| Report | Check and outcome | Time | Git |
| --- | --- | ---: | --- |
| 1 | Total color passed the contrast test in Chromium | 3.650 s | `dabc911` |
| 2 | The subtotal changed with headphone quantity | 4.003 s | `2920943` |
| 3 | The product title had no identifiable defect. Requested clarification. | No repair attempt | No commit |
| 4 | Candidate one failed at exactly ₹3,600. Candidate two passed. | 0.008 s + 3.523 s | `65083c0` |
| Undo | Reverted the delivery change and reloaded | — | `42f21fa` |

Local inference used the embedded word-vector similarity classifier and enumerative expression search. No paid API calls were made in the recording. Provider cost was ₹0. Codex pricing and timing were not measured.

The packaged main branch starts with all planted defects so the recording can be reproduced. Changes since the recording add the mode label, proposed expressions in history, a wider pricing regression sweep, mobile screenshot zoom, installation support and documentation. Inspect the demo history with the following commands.

```sh
git log --oneline cart-seed..recorded-demo
git show dabc911
git show 2920943
git show 65083c0
git show 42f21fa
```

The separate browser test exercises two consecutive reports against the same bug. It expects one repair followed by one honest rejection of a duplicate. It also exercises mobile width at 390 pixels. No hosted service was created.

