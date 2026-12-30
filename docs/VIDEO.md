# Video prompts and caption script

[Walkthrough](../demo/FixLens-Walkthrough.mp4) · [Code and results](RUN.md) · [AI log](AI_LOG.md)

## Production instructions

The [original request](CHAT.md#build-and-recording-request) asked the coding assistant to implement the attached assessment, including its four cases. The [submission review](CHAT.md#submission-review) prompted inspection of the first take and a new recording. These were the instructions that led to the video. There was no separate prompt to a video generator.

The assessment specified a real browser demonstration, one complete repair loop, the other three cases, a design trade-off and future work in three to five minutes. The coding assistant wrote the script, operated a running application with Playwright, recorded Chromium and combined the footage with timed captions in FFmpeg. Audio is omitted. No waiting interval was sped up. The second take uses the offline engine throughout.

## Inputs entered in the browser

| Case | Exact note | Marked image |
| --- | --- | --- |
| 1 | I can barely read the total on the white background. | [Report 1](evidence/report-1.png) |
| 2 | The subtotal ignores the quantity of headphones. | [Report 2](evidence/report-2.png) |
| 3 | This looks wrong | [Report 3](evidence/report-3.png) |
| 4 | Delivery should cost 99 after discount. | [Report 4](evidence/report-4.png) |

The fourth report generated one additional input from the verifier, “Delivery for 4000 minus 400 should be 0.” The retry used that observation to rule out strict comparison. The [recorded data](evidence/recording.json) preserves both expressions.

## Caption script

The following cues use approximate elapsed times from the recording script.

| Start | Section | Caption |
| --- | --- | --- |
| 0:00 | FIXLENS / LOCAL DEMO | The total is hard to read, and the subtotal ignores an item. Can the cart fix its own code? |
| 0:07 | HOW IT WORKS | A React cart sends a marked screenshot to a Node worker. The worker owns tests and Git. |
| 0:15 | REPAIR AGENT | An offline agent matches the note to a symptom and searches a small set of formulas. Codex is optional. |
| 0:24 | 01 / LOW CONTRAST | React captures the cart in the browser. The red pen marks one problem area. |
| 0:29 | 01 / LOW CONTRAST | I circle the faint total and describe what I can see. |
| 0:35 | 01 / LOW CONTRAST | The server stores the screenshot and note in SQLite. Reports run in arrival order. |
| 0:41 | 01 / LOW CONTRAST | The worker checks the proposal, builds the cart and opens it in Chromium before committing. |
| 0:46 | 01 / LOW CONTRAST | The page reloaded by itself. The total is dark now. The numbers are unchanged. |
| 0:52 | 01 / LOW CONTRAST | Contrast on white went from 1.40 to 13.97. The check required at least 4.5. History lists the commit. |
| 1:01 | 02 / QUANTITY | The two headphones cost 2,598 rupees. The subtotal counts only one of them. |
| 1:08 | 02 / QUANTITY | The rows are correct. The subtotal should multiply each unit price by its quantity. |
| 1:15 | 02 / QUANTITY | The worker checks the proposal, builds the cart and opens it in Chromium before committing. |
| 1:20 | 02 / QUANTITY | The subtotal is now 3,996. I will change the quantity to check another input. |
| 1:26 | 02 / QUANTITY | With three headphones the subtotal rises by 1,299. This rules out a hard-coded total. |
| 1:32 | 03 / UNCLEAR REPORT | What happens when a report has too little evidence? I will mark a correct product name. |
| 1:39 | 03 / UNCLEAR REPORT | The marked region and the note must agree on a supported symptom. |
| 1:44 | 03 / UNCLEAR REPORT | The worker requests a specific example. No patch, no commit and no reload. |
| 1:51 | 04 / DELIVERY BOUNDARY | The discounted amount is 3,596. Free delivery starts at 3,600, yet this cart says Free. |
| 1:59 | 04 / DELIVERY BOUNDARY | The repair agent searches for a rule that matches the examples. |
| 2:04 | 04 / DELIVERY BOUNDARY | The worker checks the proposal, builds the cart and opens it in Chromium before committing. |
| 2:10 | 04 / DELIVERY BOUNDARY | Delivery now costs 99. The first candidate had a subtle mistake. Let’s check the evidence. |
| 2:16 | 04 / DELIVERY BOUNDARY | Attempt 1 used > instead of >=. At exactly 3,600 the rule still charged 99. The verifier rejected it. |
| 2:25 | 04 / DELIVERY BOUNDARY | The worker supplied that counterexample on retry. The inclusive rule passed both checks. |
| 2:32 | DESIGN DECISION | The agent can suggest a formula or a color. Giving it full write access would let it weaken the tests. |
| 2:39 | UNDO | The delivery patch is the latest fix. Undo will make a new commit and reload the cart. |
| 2:48 | UNDO | Undo restores the previous delivery rule with git revert. The earlier fixes remain intact. |
| 2:55 | TRADE-OFF | One durable SQLite queue is enough for this single machine. Redis would add another service. |
| 3:02 | NEXT STEPS | I would add more supported regions, multilingual examples and stronger visual regression tests. |
| 3:10 | FIXLENS / FOUR CASES | Three repairs passed verification. The unclear report produced no change. Git preserves every fix. |
