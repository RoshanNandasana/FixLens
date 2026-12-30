# Recording and narration prompts

[AI log](AI_LOG.md) · [Report inputs and results](evidence/recording.json)

The [build request](CHAT.md#build-and-recording-request) included the assignment’s four cases and video requirements. The coding assistant used Playwright to operate the running cart in Chromium. The [submission review](CHAT.md#submission-review) led to a second recording after the first circle missed the product name. The four exact notes are in the report export.

The repository walkthrough is the original captioned cut. The separately supplied narrated edition uses the same local run. Both show the original wait times.

## Voice-over request

> add a voice over perfectly in the video give perfect video explain perfectly synicning with work and caption

### Direction for the AI voice

> Walk a colleague through the software demo in a clear, conversational tone. Keep a steady, confident pace. Give each result a little emphasis and pause naturally between ideas. Consistent close microphone, dry studio speech.

The sound generator received the direction above and the timed lines below in English. Each section uses the same catalog voice. The times are relative to the start of each take, before editing. The SRT has the final display times. The captions use numerals for amounts and the product spelling “FixLens”.

### Edit notes

The edit trims stray sounds, matches levels across the takes and adds brief outlines to point out details. The red marks are part of the running app. The purple, amber and green outlines are editorial overlays. The browser actions and waiting times play at their original speed.

In the fourth case, ₹3,996 less ₹400 leaves ₹3,596. The first proposal would charge ₹99 for that cart, but it also charged ₹99 at exactly ₹3,600. The second proposal includes equality. Git records the verified change and the later undo separately.

## Spoken script sent to the voice generator

### Section 1 · 23.8 seconds

- 0.45–3.9 s · Can you read the total in the bottom right?
- 4.25–8.1 s · With Fix Lens, you can circle a bug right on the page.
- 8.6–14.9 s · The React app sends your screenshot and note to a Node worker, which tests each proposed fix.
- 15.65–19.2 s · This demo uses the offline repair agent.
- 19.5–23.25 s · It matches the report to a known problem and suggests a change.

### Section 2 · 21.4 seconds

- 0.4–4.9 s · Clicking Report a bug takes a snapshot of the cart.
- 5.45–9.1 s · I circle the faint total with the red pen.
- 9.6–14.6 s · Then I explain that I can barely read it against the white background.
- 15.25–17.7 s · I send the report.
- 18–21 s · The worker builds the change and checks it in Chromium.

### Section 3 · 16 seconds

- 0.35–3.4 s · Watch the total as the page reloads.
- 3.8–6.95 s · The text is darker, and the amount stays the same.
- 7.55–10.2 s · Here's the proof in the report history.
- 10.45–15.6 s · Contrast went from one point four to nearly fourteen, well above the required four point five.

### Section 4 · 18.2 seconds

- 0.35–3.9 s · Now look at the headphones. There are two pairs.
- 4.15–7.35 s · The row is correct, but the subtotal counts just one.
- 7.9–12.4 s · I mark the subtotal and explain which quantity it's missing.
- 13.3–17.8 s · The fix needs to multiply each unit price by its quantity.

### Section 5 · 16.4 seconds

- 0.35–4.35 s · The new subtotal is three thousand nine hundred and ninety-six rupees.
- 4.8–7.25 s · Let's add one more pair.
- 7.65–11.8 s · The subtotal goes up by exactly the price of one pair.
- 12.3–15.8 s · That tells us the calculation works when the quantity changes.

### Section 6 · 15.8 seconds

- 0.4–3.95 s · What happens if the report doesn't explain what's wrong?
- 4.2–8.05 s · I mark a correct product name and write, “This looks wrong.”
- 8.65–12.85 s · Fix Lens asks me to mark a supported area and describe the expected result.
- 13.25–15.35 s · No code changes.

### Section 7 · 17.8 seconds

- 0.3–4.9 s · Free delivery starts at thirty-six hundred rupees after the discount.
- 5.2–8.15 s · We're four rupees short, yet delivery says free.
- 8.5–13.05 s · I flag the fee and ask for the ninety-nine rupee charge.
- 13.5–17.35 s · The worker checks the agent's proposal against a separate set of examples.

### Section 8 · 19.2 seconds

- 0.35–3.45 s · Delivery now costs ninety-nine rupees.
- 3.85–7.4 s · But the first fix was wrong. Let's open the details.
- 7.95–12.3 s · See the greater than sign? It excludes the exact threshold.
- 12.75–18.8 s · Four thousand minus four hundred is exactly thirty-six hundred. That order should ship for free.

### Section 9 · 18.9 seconds

- 0.3–4.25 s · The worker sent that failing example back to the agent.
- 4.65–8.65 s · On the second attempt, greater than or equal to passed both checks.
- 9.15–13.15 s · Only then did the worker commit the change to Git.
- 13.65–18.5 s · Now I'll click Undo last fix to reverse just the delivery change.

### Section 10 · 15.8 seconds

- 0.45–3.7 s · After the reload, delivery is free again.
- 4–7.4 s · The darker text and the corrected subtotal are still here.
- 7.85–10.9 s · Undo creates a new commit with Git revert.
- 11.4–15.4 s · That keeps both the repair and its reversal in the project history.

### Section 11 · 21.3 seconds

- 0.35–4.6 s · One design choice was to limit what the agent can edit.
- 4.95–10.4 s · It can suggest a color or a formula. Full access would let it change the tests too.
- 10.85–15.4 s · With more time, I'd support more areas of the page and add visual regression tests.
- 15.95–20.55 s · Across four reports, three fixes passed, and one needed more information.

### Replaced take for section 6

The first version had a stray sound at the beginning and an extra word in the closing line. The revised take above ends with “No code changes.”

- 0.35–3.95 s · What if the report doesn't explain what's wrong?
- 4.15–8.1 s · I mark a correct product name and write, “This looks wrong.”
- 8.7–12.75 s · Fix Lens asks me to mark a supported area and describe the expected result.
- 13.05–15.45 s · It leaves the code untouched.
