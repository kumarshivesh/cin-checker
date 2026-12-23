# Browser test report: CIN checker

Everything tested in the browser against the requirements of the FileSure brief. For each check: what was expected, what happened, and whether the page meets the expectation. Where it did not, the reason and the fix are recorded, and the check was repeated on the live page after the fix.

| | |
|---|---|
| **Page tested** | https://kumarshivesh.github.io/cin-checker/ (the live page, not a local copy) |
| **Date** | 23 December 2026 |
| **Versions** | First run on commit `ac3a10a`. Fixes deployed in commit `b8e9deb`, then re-tested on the live page |
| **Browser** | Chrome 159 on macOS |
| **Screen sizes** | 1366 px (laptop), 960 px (small laptop), 820 px (tablet), 390 px and 320 px (phones) |

## Summary

| | Count |
|---|---|
| Checks run (sections A–J) | **98** |
| Met the expectation first time | 90 |
| Not met, or only partly met | 8 checks, which make up 7 findings |
| Findings fixed, deployed and re-tested on the live page | **7 of 7** |
| Extra checks added after the fixes (look-alike letters) | 3, all pass |
| Regression run after the fixes (inputs with known expected results) | 91 inputs, **0 failures** |

**Two deliverables are not page tests:** the AI chat export and the video. They are listed in section K.

---

## How the tests were run

- **Real use:** clicking buttons and typing on the keyboard in Chrome.
- **Bulk checks:** a short script in the page put text into the box the same way a paste does, then read the results back from the table or cards. This made it possible to test hundreds of inputs exactly and repeatably.
- **Screen sizes:** the Chrome window could not be resized below its current size, so the live page was loaded in an iframe of the exact width (1366, 820, 390 or 320 px). The page's layout responds to the iframe's width just as it would on a real phone or tablet.
- **Copy and Download CSV:** the clipboard and the download were intercepted in the page, so the content could be read without changing your clipboard or saving files to your disk.
- **Contrast:** worked out from the colours actually rendered, using the WCAG 2.2 formula. The AA level needs 4.5:1 for normal text.

---

## The findings and their fixes

| # | Found by | What was wrong | Why it mattered | Fix | Re-test on live page |
|---|---|---|---|---|---|
| 1 | B3 | For an LLP, the Listing column said "An LLPIN has no listing, state or year". | The brief asks "listed or unlisted" for every entry. That wording reads as "unknown", but an LLP has no shares, so it is **never** listed. | Listing now says **"Not listed"** with the note "LLPs have no shares". State and year say **"Not in an LLPIN"**. The phone cards and the CSV export say the same. | ✅ Meets |
| 2 | D17, D18 | A letter from another alphabet that looks exactly like an English one was not explained. A Cyrillic `А` in an LLPIN got the vague "This isn't a CIN or an LLPIN". A Cyrillic `Р` in a CIN got "Character 13 is "Р", but the company type code can only have letters", which is baffling because Р *looks* like a letter. | The brief asks for "exactly what is wrong", and says "we'll paste in tricky numbers". These look-alikes are invisible, and they arrive by copying from PDFs or typing on another keyboard. | The message now names the look-alike: "Character 13 is "Р", a Cyrillic letter that looks like the English P, but the company type code can only have English letters". It also offers "Did you mean …?" with the English letter. Cyrillic and Greek are covered, and in a digit position the look-alike O becomes 0. | ✅ Meets |
| 3 | D19 | Two IDs on one line separated by a space (`L17110MH1973PLC019786 AAB-6406`) were glued into one 28-character entry, and the LLPIN was lost. | A tricky paste would have lost an entry. | When every word on a line is a complete ID, each is checked separately. One ID written with spaces (`L 17110 MH …`) still stays together. | ✅ Meets |
| 4 | G6 | The "How it works" link in the header and the "Source code" link in the footer were only 20 px tall. | WCAG 2.2 (2.5.8) asks for tap targets of at least 24 px. These links are hard to tap on a phone. | Both links are now 40 px tall. | ✅ Meets: no tap target under 24 px at 820 or 390 px |
| 5 | G5 | On a tablet (820 px), the paste box used 15 px text. | iPadOS Safari zooms in when a text box under 16 px is tapped, which is jarring. | 16 px at every screen size. | ✅ Meets: 16 px at 820 and 390 px |
| 6 | I7 | Three greys failed contrast: the line numbers at 2.6:1, the paste box placeholder (which holds the example format) at 2.49:1, and the hyphen inside an LLPIN (a real character of the ID) at 2.6:1. | WCAG AA needs 4.5:1. The placeholder shows people what to paste. | Line numbers and placeholder use a darker grey. The LLPIN hyphen now has the same colour as the rest of the ID. | ✅ Meets: line numbers 4.84:1, placeholder 4.63:1 |
| 7 | J4 | With JavaScript turned off, the page was blank. | A blank page gives no clue what is wrong. | A `<noscript>` message: "This page needs JavaScript to check CINs and LLPINs. Please turn JavaScript on and reload the page." | ✅ Meets: shown in a sandbox with scripts blocked |

10 new automated tests cover findings 1–3, bringing the total to 130. All of them run on GitHub before every deploy.

---

## A. Availability (requirement: "It must open for anyone, without signing in")

| ID | Test | Expected | Result | Meets? |
|---|---|---|---|---|
| A1 | Open the live link | Opens over HTTPS with no sign-in, HTTP 200 | HTTP 200, HTTPS enforced by GitHub Pages, no redirect or login | ✅ |
| A2 | Open the repo without logging in | Public, all code pushed | github.com/kumarshivesh/cin-checker returns 200 when logged out. 46 of 46 tracked files are on GitHub, with no unpushed commits | ✅ |
| A3 | Page load | No errors, no failed requests | Loads in about 1.2 s. 0 failed requests, 0 console errors | ✅ |
| A4 | Page basics | Title, description and language set | Title "CIN checker: check CINs and LLPINs", meta description present, `lang="en-IN"` | ✅ |
| A5 | Favicon | Served | `favicon.svg` returns 200 and uses the brand colour | ✅ |

## B. The six outputs the brief asks for

The brief asks: valid or not, company or LLP, listed or unlisted, state, year of incorporation and company type.

| ID | Input | Expected | Result | Meets? |
|---|---|---|---|---|
| B1 | `L17110MH1973PLC019786` | Valid, company, listed, Maharashtra, 1973, public limited company | Exactly that | ✅ |
| B2 | `U72200TS2003PTC174328` | Valid, company, unlisted, Telangana (newer code TS), 2003, private limited company | Exactly that | ✅ |
| B3 | `AAB-6406` | Valid, LLP, with a clear listing answer, and state and year shown as not in an LLPIN | **Before:** "An LLPIN has no listing, state or year" (vague about listing). **After:** "Not listed / LLPs have no shares", "Not in an LLPIN" | ❌ → ✅ (finding 1) |
| B4 | `L74899DL1993GOI054155` | Valid, listed, Delhi, 1993, government company (Central Government) | Exactly that | ✅ |
| B5 | `U62011UW2026PTC212345` | Valid, Uttar Pradesh, with the registrar shown (2026 code) | "Uttar Pradesh / ROC Uttar Pradesh-II (Noida)", 2026, private limited company | ✅ |
| B6 | All 12 company types: PLC, PTC, OPC, NPL, GOI, SGC, FTC, FLC, GAP, GAT, ULL and ULT | Each valid, with its name | All 12 valid and named, for example OPC "One person company", NPL "Section 8 company (not for profit)", FTC "Private company, subsidiary of a foreign company" | ✅ |
| B7 | All 47 state and registrar codes | Each valid, with the state named | 47 of 47 valid. The registrar shown where relevant (PN Pune, TZ Coimbatore, DC, MR, ME, UW, WR). Newer codes TS, OD, UT and LH named correctly | ✅ |

## C. Invalid entries: "exactly what is wrong"

| ID | Input | Expected | Result | Meets? |
|---|---|---|---|---|
| C1 | `X17110MH1973PLC019786` | Says the first letter must be L or U | "A CIN starts with L (listed) or U (unlisted), not X." | ✅ |
| C2 | `L17110XX1973PLC019786` | Names the unknown state code | "XX is not an Indian state code." | ✅ |
| C3 | `L17110MH2031PLC019786` | Year in the future | "The year 2031 is in the future." | ✅ |
| C4 | `L17110MH1849PLC019786` | Year too early | "The year 1849 is too early. Company registration in India began in 1850." | ✅ |
| C5 | `L17110MH1973ABC019786` | Unknown company type, with the valid codes listed | "ABC is not a company type code. The codes are PLC, PTC, …" | ✅ |
| C6 | `L17110MH1973PLCO19786` | Letter O in place of 0, with a fix | "Character 16 is the letter O, but the registration number can only have digits." Plus "Did you mean L17110MH1973PLC019786?" with **Fix** | ✅ |
| C7 | `L17110MH1973PLC01978` (20 characters) | Says which part is short | "A CIN has 21 characters. This one has 20. The registration number has 5 digits. It needs 6." | ✅ |
| C8 | `L1711MH1973PLC019786` | Says the industry code is short | "The industry code has 4 digits. It needs 5." | ✅ |
| C9 | `L17110MH1973PLC0197865` (22 characters) | Says which part is long | "The registration number has 7 digits. It needs 6." | ✅ |
| C10 | `X17110XX2031ABC019786` | Lists every problem, not just the first | 4 separate messages: first letter, state, year and type | ✅ |
| C11 | `L17110MH1973PLC0197#6` | Names the symbol | "Character 20 is "#", but the registration number can only have digits." | ✅ |
| C12 | `17110MH1973PLC019786` | First letter missing | "The first letter is missing. A CIN starts with L (listed) or U (unlisted)." | ✅ |
| C13 | `1L7110MH1973PLC019786` (first two characters swapped) | Explains, and suggests the fix | Two messages, plus "Did you mean L17110MH1973PLC019786?" | ✅ |
| C14 | `U74999DL2015PVT123456` | PVT is not a code | "PVT is not a company type code. …" | ✅ |
| C15 | `AAB-640` | LLPIN number too short | "An LLPIN ends with 4 digits. This one has 3." | ✅ |
| C16 | `AB-6406` | LLPIN letters too few | "An LLPIN starts with 3 letters. This one has 2." | ✅ |
| C17 | `AAB-64O6` | Letter O in an LLPIN, with a fix | "Character 7 is the letter O, but an LLPIN ends with 4 digits." Plus "Did you mean AAB-6406?" | ✅ |
| C18 | `ABCDE1234F` | Recognised as a PAN | "This looks like a PAN (Permanent Account Number), not a CIN or LLPIN." | ✅ |
| C19 | `27ABCDE1234F1Z5` | Recognised as a GSTIN | "This looks like a GSTIN (GST number), not a CIN or LLPIN." | ✅ |
| C20 | `F01234` | Recognised as an FCRN | "This looks like an FCRN, the number given to a foreign company with an office in India. …" | ✅ |
| C21 | `01234567` | Recognised as a DIN | "This looks like a DIN (Director Identification Number), not a CIN or LLPIN." | ✅ |
| C22 | `Reliance Industries Limited` | Recognised as a name | "This looks like a name. This page reads ID numbers: …" | ✅ |
| C23 | `hello world` | Not an ID | Treated as a name (two words, no digits), which is reasonable | ✅ |
| C24 | `🙂` | Not an ID | "This isn't a CIN or an LLPIN. A CIN has 21 characters, like …" | ✅ |

## D. Tricky formatting ("we'll paste in tricky numbers")

Rule: harmless mess is fixed and noted, and wrong characters are errors.

| ID | Input | Expected | Result | Meets? |
|---|---|---|---|---|
| D1 | `  l17110mh1973plc019786  ` | Valid, noted as tidied | Valid. "Tidied: made letters capital" | ✅ |
| D2 | `L 17110 MH 1973 PLC 019786` | Valid | Valid. "Tidied: removed spaces" | ✅ |
| D3 | `L-17110-MH-1973-PLC-019786` | Valid | Valid. "Tidied: removed hyphens or dots" | ✅ |
| D4 | Zero-width space and byte-order mark inside | Valid | Valid. "Tidied: removed hidden characters" | ✅ |
| D5 | Non-breaking space at the end | Valid | Valid, trimmed silently | ✅ |
| D6 | Soft hyphen inside | Valid | Valid. "Tidied: removed hidden characters" | ✅ |
| D7 | `CIN: L17110MH1973PLC019786` | Valid | Valid. "Tidied: removed the label "CIN:"" | ✅ |
| D8 | `CIN No. L17110MH1973PLC019786` | Valid | Valid. "Tidied: removed the label "CIN No."" | ✅ |
| D9 | `1. L17110MH1973PLC019786` | Valid | Valid. "Tidied: removed list numbering" | ✅ |
| D10 | `• AAB-6406` | Valid | Valid. "Tidied: removed a bullet" | ✅ |
| D11 | `"L17110MH1973PLC019786".` | Valid | Valid. "Tidied: removed quotes or punctuation around it" | ✅ |
| D12 | `'L17110MH1973PLC019786` (Excel apostrophe) | Valid | Valid, noted | ✅ |
| D13 | `AAB6406` | Valid LLP | Valid. "Tidied: added the missing hyphen" | ✅ |
| D14 | `aab–6406` (en dash) | Valid LLP | Valid | ✅ |
| D15 | `ＡＡＢ－６４０６` (full-width) | Valid LLP | Valid. "Tidied: converted special characters" | ✅ |
| D16 | `L17110MH1973PLC019786 Reliance Industries` | Invalid, with the CIN offered | "A CIN has 21 characters. This one has 39." Plus "Did you mean L17110MH1973PLC019786?" | ✅ |
| D17 | `АAB-6406` (Cyrillic А) | Explains the look-alike letter | **Before:** "This isn't a CIN or an LLPIN" (no reason). **After:** "Character 1 is "А", a Cyrillic letter that looks like the English A, …" plus "Did you mean AAB-6406?" | ❌ → ✅ (finding 2) |
| D18 | `L17110MH1973РLC019786` (Cyrillic Р) | Explains the look-alike letter | **Before:** "Character 13 is "Р", but the company type code can only have letters" (baffling). **After:** names the Cyrillic Р and offers the fix | ❌ → ✅ (finding 2) |
| D19 | `L17110MH1973PLC019786 AAB-6406` | Both IDs checked | **Before:** glued into one 28-character entry. **After:** two valid entries on line 1 | ❌ → ✅ (finding 3) |
| D20 | Tab, Windows line ending, semicolon and comma in one paste | Each separator splits the entries | 5 entries, with correct line numbers, and the repeat flagged | ✅ |

**Also re-tested after the fix:** Cyrillic `О` in a digit position (suggests 0), Greek `Κ` in a state code (suggests KA), and `Ç` ("which is not an English letter"). All pass.

## E. "Review": unusual but possible

| ID | Input | Expected | Result | Meets? |
|---|---|---|---|---|
| E1 | `L01631KA2010PTC096843` | Review: listed, but private | "Marked as listed (L), but PTC is a private company, …" | ✅ |
| E2 | `U72900OR2012OPC025547` | Review: one person company before 2014 | "One person companies could only be registered from April 2014. …" | ✅ |
| E3 | `U72900OR2016OPC025547` | Valid | Valid | ✅ |
| E4 | `L17110MH1973PLC000000` | Review: registration number all zeros | "A registration number of 000000 is unusual: …" | ✅ |
| E5 | `U00000MH2010PTC123456` | Review: industry code 00000 | "00000 is not a real industry code." | ✅ |
| E6 | `L72900KA2010OPC123456` | Review, with both warnings | Both warnings shown | ✅ |
| E7 | `U62011KA2026PTC230412` (current year) | Valid | Valid | ✅ |

## F. Empty, wrong and very long input

| ID | Test | Expected | Result | Meets? |
|---|---|---|---|---|
| F1 | Empty page | A helpful start, not a blank | "Your results will appear here", the "How to read a CIN" guide (6 labelled parts) and "Try an example" | ✅ |
| F2 | Only spaces and blank lines | Treated as empty | Guide shown, label "One per line" | ✅ |
| F3 | Nothing but wrong entries | Every one explained, with a count | "4 entries checked: 0 valid, 0 to review, 4 invalid", each with a reason | ✅ |
| F4 | 20,000 lines | Stays fast, shown in pages | All checked. 100 rows shown, "Showing 100 of 20,000" | ✅ |
| F5 | "Show 100 more" | Shows the next page | 200 rows, "Showing 200 of 20,000" | ✅ |
| F6 | One line of 2,00,002 characters | No freeze, clear message | 0.17 s. "A CIN has 21 characters. This one has 2,00,002." The ID on screen is cut at 36 characters | ✅ |
| F7 | 1,00,050 lines | Limit explained | "Only the first 1,00,000 lines are checked. 50 more lines were left out." | ✅ |
| F8 | Clear | Empties the box and puts the cursor back in it | Box empty, cursor in it, guide shown | ✅ |

Timings were taken inside the test iframe, which renders more slowly than a normal tab. For example, 20,000 lines took 1.2 s here and about 0.3 s in a normal tab.

## G. Phone, tablet and laptop

| ID | Test | Expected | Result | Meets? |
|---|---|---|---|---|
| G1 | Laptop, 1366 px | Results as a table, no sideways scrolling | Table, no overflow, toolbar sticks while scrolling | ✅ |
| G2 | Tablet, 820 px | Readable cards, no sideways scrolling | Two-column cards with hairline dividers, no overflow | ✅ |
| G3 | Phone, 390 px | One column, everything fits | One column of cards. The filter chips wrap rather than scroll, so no count is hidden | ✅ |
| G4 | Small phone, 320 px | Still fits | One column, no overflow | ✅ |
| G5 | Paste box text size | 16 px on touch screens (below that, iPhones and iPads zoom in) | **Before:** 16 px on phones but 15 px on tablets. **After:** 16 px at every size | ❌ → ✅ (finding 5) |
| G6 | Tap target size | At least 24 px (WCAG 2.2, 2.5.8) | **Before:** "How it works" and "Source code" were 20 px. **After:** both 40 px, nothing under 24 px | ❌ → ✅ (finding 4) |
| G7 | Toolbar on phones | Not sticky on phones (it would cover too much) | Not sticky at 390 px, sticky from 640 px up | ✅ |

## H. Interactions

| ID | Test | Expected | Result | Meets? |
|---|---|---|---|---|
| H1 | Typing on the keyboard (`u72200ts2003ptc174328`, Enter, `AAB 6406`) | Results update while typing | 2 valid entries, capitals and hyphen added, "2 entries" | ✅ |
| H2 | **Fix** on line 5 of the example | Corrects that line in the box | Line 5 became `L85110KA1981PLC013115`, the row turned Valid, the toast said "Line 5 fixed" | ✅ |
| H3 | Filters | Show only that kind; empty filters disabled | Invalid shows 2, Review shows 1, Review is disabled when 0 | ✅ |
| H4 | Copy | A table that pastes into Excel | 9 tab-separated rows (header plus 8). Toast: "Copied 8 rows. Paste into Excel or Google Sheets." | ✅ |
| H5 | Download CSV | A dated, UTF-8 CSV that Excel opens correctly | `cin-check-2026-12-23.csv`, 9 rows, UTF-8 byte-order mark present, type `text/csv;charset=utf-8` | ✅ |
| H6 | "How it works" link | Scrolls to the FAQ | FAQ in view | ✅ |
| H7 | "Source code" link | Opens the repo safely | Opens github.com/kumarshivesh/cin-checker in a new tab, with `noreferrer` | ✅ |
| H8 | Copying an ID from the results | Exactly the ID, with no spaces or line breaks | CIN and LLPIN both copy exactly | ✅ |
| H9 | Spreadsheet formula injection: export `=HYPERLINK(…)`, `+91…` and `@SUM(A1)` | Cells cannot run as formulas | Each is prefixed with `'`, so it is plain text | ✅ |

## I. Accessibility

| ID | Test | Expected | Result | Meets? |
|---|---|---|---|---|
| I1 | Keyboard | A logical order, with focus always visible | Logo, How it works, paste box, Clear, … A violet focus ring, and a ring on the paste box | ✅ |
| I2 | Names and labels | Every control has a name | 0 buttons without a name. The paste box is labelled "CINs and LLPINs". The icon-only Copy button has a label | ✅ |
| I3 | Icons | Hidden from screen readers | All icons are `aria-hidden` | ✅ |
| I4 | Status for screen readers | Announced when results change | Live region: "4 entries checked: 2 valid, 1 to review, 1 invalid." | ✅ |
| I5 | Results table | Proper table markup | Caption, and `scope="col"` on every heading | ✅ |
| I6 | Headings | A sensible outline | H1 page title, then H2 Results or empty state, H3 How to read a CIN, H2 Good to know | ✅ |
| I7 | Text contrast (AA: 4.5:1) | All text passes | Body 7.2, errors 6.4, badges 5.1–6.8, small grey 4.8, footer 4.6. **Before:** line numbers 2.6, placeholder 2.49, LLPIN hyphen 2.6. **After:** 4.84, 4.63, and the hyphen matches the ID | ❌ → ✅ (finding 6) |

## J. Privacy and robustness

| ID | Test | Expected | Result | Meets? |
|---|---|---|---|---|
| J1 | Requests after a clean reload and the example | Only the page's own site ("Nothing you paste is uploaded") | 4 requests (CSS, JS and two font files), all to kumarshivesh.github.io | ✅ |
| J2 | Console | No errors | 0 errors | ✅ |
| J3 | Storage | Nothing saved | localStorage empty. The code uses no storage or cookies | ✅ |
| J4 | JavaScript turned off | An explanation, not a blank page | **Before:** blank. **After:** "This page needs JavaScript to check CINs and LLPINs. …" | ❌ → ✅ (finding 7) |

## K. Deliverables from the brief

| Deliverable | Status |
|---|---|
| Live link that opens for anyone | ✅ https://kumarshivesh.github.io/cin-checker/ |
| Public GitHub repo with all code | ✅ https://github.com/kumarshivesh/cin-checker |
| AI chats | ⏳ `ai-chats/` is ready. The Claude Code chat is exported when the work is finished, so it covers everything |
| Video, 10 minutes or less | ⏳ To be recorded by Kumar |

---

## Observations: considered, and left as they are

- **"Invalid" appears while a CIN is still being typed.** Checks run as you type, so a half-typed CIN shows as invalid until it is complete. Hiding errors on the last line was considered and rejected. Pasted lists usually have no line break at the end, so a genuinely wrong last entry would then never be reported.
- **A refresh clears the box.** Nothing is saved on purpose, to keep the promise that nothing you paste is stored.
- **Testing artefacts that are not the site:** the Chrome extension used for testing swaps the tab icon and adds an element to the page. Neither is part of the site, and both were excluded from the results.
