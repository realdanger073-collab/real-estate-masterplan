# Keyboard-only inquiry flow verification

This procedure is a manual browser acceptance test. Completing the document does not mean the flow has been verified; record the browser, build/deployment, tester, date, and result after running it.

## Preconditions
- Run the application against a staging environment with valid Supabase configuration and a safe test inbox/database.
- Confirm the inquiry endpoint and any configured shared rate limiter are available.
- Use a fresh test record and avoid submitting real visitor information.
- Test both `/ar` and `/en` at desktop width and at a narrow/mobile viewport.

## Procedure

1. Reload the page, do not use a mouse or touch, and press Tab from the browser's document start.
2. Confirm the skip-to-content link receives focus and activates with Enter.
3. Continue with Tab / Shift+Tab. Confirm focus indicators remain visible and the sequence follows the visual and reading order.
4. Reach the inquiry form. Confirm the name, email, phone, message, and submit controls can all be reached and identified by their visible labels.
5. Use Shift+Tab to move backwards through the form. Confirm there is no keyboard trap and focus order is reversible.
6. Submit the empty form with Enter or Space while the submit button is focused. Confirm browser-required validation identifies the first invalid control and focus remains usable.
7. Enter an invalid email and a too-short message using the keyboard, then submit. Confirm field errors are announced and focus moves to the first invalid field.
8. Correct the values using only the keyboard. Confirm the message counter updates and does not steal focus.
9. Submit a valid test inquiry. Confirm the pending state disables duplicate submission and the success message receives focus and is announced.
10. Tab onward after success. Confirm focus continues through the page in a predictable order and the form can be used again.
11. Repeat the flow in Arabic and English, including RTL layout, and at narrow viewport width.

## Pass criteria
- Every interactive control is keyboard reachable and operable.
- Focus is always visible; no keyboard trap occurs.
- Labels and validation feedback are programmatically associated with their fields.
- Invalid submission focuses the first invalid field.
- Successful submission moves focus to the confirmation message.
- The message counter and pending/success/error feedback are announced without unexpected focus movement.
- No horizontal overflow or obscured focused control prevents operation at narrow width.

## Results record

| Field | Result |
|---|---|
| Environment / URL | Not run |
| Browser and version | Not run |
| Arabic route | Not run |
| English route | Not run |
| Desktop viewport | Not run |
| Narrow viewport | Not run |
| Tester / date | Not run |
| Defects / notes | Pending |

Do not mark quality checklist item 90 complete until every applicable step has been executed and the results above have been recorded.
