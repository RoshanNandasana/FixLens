# Demo recording and prompts

The build request in [CHAT.md](CHAT.md) asked the assistant to implement the attached assessment including the four cases. The same assistant scripted the walkthrough, drove the actual cart with Playwright, recorded the browser, wrote the captions and rendered an MP4 with FFmpeg. No additional prompt was sent to a video model. The silent video uses captions throughout. No waiting time was accelerated.

## Report prompts used in the video

1. I can barely read the total on the white background.
2. The subtotal ignores the quantity of headphones.
3. This looks wrong
4. Delivery should cost 99 after discount.

The offline search received a failed boundary check on the fourth report. The feedback was “Delivery for 4000 minus 400 should be 0.” The application then retried and the user undid that repair.

## Caption script

Times are approximate. The recorded branch is identified in [RUN.md](RUN.md).

| Time | Section | Caption |
| --- | --- | --- |
| 0:00 | FIXLENS / LOCAL DEMO | This cart can repair its own source code. Watch the faint total and the subtotal. |
| 0:07 | HOW IT WORKS | A React cart sends a marked screenshot to a Node worker. The worker owns tests and Git. |
| 0:15 | REPAIR AGENT | This recording uses the offline classifier and expression search. Codex is a separate mode. |
| 0:24 | 01 / LOW CONTRAST | React captures the cart in the browser. The red pen marks one problem area. |
| 0:29 | 01 / LOW CONTRAST | I circle the faint total and describe what I can see. |
| 0:35 | 01 / LOW CONTRAST | The server stores the screenshot and note in SQLite. Reports run in arrival order. |
| 0:41 | 01 / LOW CONTRAST | The worker checks a candidate in isolation. Only a passing build gets a Git commit. |
| 0:47 | 01 / LOW CONTRAST | The page reloaded by itself. The total is dark now. The numbers are unchanged. |
| 0:53 | 01 / LOW CONTRAST | The check measured text contrast in Chromium. History keeps the explanation and commit ID. |
| 1:01 | 02 / QUANTITY | The two headphones cost 2,598 rupees. The subtotal counts only one of them. |
| 1:08 | 02 / QUANTITY | The line amount must multiply unit price by quantity for every item. |
| 1:15 | 02 / QUANTITY | The worker checks a candidate in isolation. Only a passing build gets a Git commit. |
| 1:21 | 02 / QUANTITY | The subtotal is now 3,996. I will change the quantity to check another input. |
| 1:26 | 02 / QUANTITY | With three headphones the subtotal rises by 1,299. This rules out a hard-coded total. |
| 1:33 | 03 / UNCLEAR REPORT | What happens when a report has too little evidence? I will mark a correct product name. |
| 1:39 | 03 / UNCLEAR REPORT | The marked region and the note must agree on a supported symptom. |
| 1:45 | 03 / UNCLEAR REPORT | The worker requests a specific example. No patch, no commit and no reload. |
| 1:52 | 04 / DELIVERY BOUNDARY | The discounted amount is 3,596. Free delivery starts at 3,600, yet this cart says Free. |
| 2:00 | 04 / DELIVERY BOUNDARY | The repair agent searches for a rule that matches the examples. |
| 2:06 | 04 / DELIVERY BOUNDARY | The worker checks a candidate in isolation. Only a passing build gets a Git commit. |
| 2:11 | 04 / DELIVERY BOUNDARY | Delivery now costs 99. The first candidate had a subtle mistake. Let’s check the evidence. |
| 2:17 | 04 / DELIVERY BOUNDARY | The first rule required more than 3,600. A test at exactly 3,600 caught that mistake. |
| 2:26 | 04 / DELIVERY BOUNDARY | The worker supplied that counterexample on retry. The inclusive rule passed both checks. |
| 2:33 | DESIGN DECISION | A narrow expression grammar protects the tests. Full repository write access would be riskier. |
| 2:45 | UNDO | Undo restores the previous delivery rule with git revert. The earlier fixes remain intact. |
| 2:52 | TRADE-OFF | One durable SQLite queue is enough for this single machine. Redis would add another service. |
| 2:59 | NEXT STEPS | I would add more supported regions, multilingual examples and stronger visual regression tests. |
| 3:07 | FIXLENS / FOUR CASES | Three verified repairs, one clarification and one reversible history. All recorded locally. |
