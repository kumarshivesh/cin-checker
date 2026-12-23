# Where the AI was wrong, and how it was caught

A running log for the video: each place where the AI (Claude Code) or a source it relied on gave a wrong or doubtful answer, and how it was found.

---

## 1. The state code list from memory was incomplete

**What happened:** The first planning message said the checker would accept "a known state code (MH, DL, KA, TG, CT, UR, OR …)". The AI meant the classic state codes it knew from memory, one per state or union territory.

**How it was caught:** We checked real CINs on public company pages before writing any code. Real CINs use codes the list did not have:
- **TS, OD, UT:** newer codes for Telangana, Odisha and Uttarakhand, for example `U87200TS2023PTC174498`.
- **LH:** Ladakh, for example `U15490LH2022PTC011306`.
- **PN and TZ:** the Pune and Coimbatore registrars.
- **DC, MR, ME, UW, WR:** new registrar codes from 16 February 2026, after MCA notification S.O. 4850(E).

**Why it matters:** One dataset found that 26% of all CINs issued in October 2026 carry a registrar code: UW, PN, MR, DC, WR, ME or TZ. The checker built from memory would have called one in four new companies invalid. FileSure has all of this data, so it is exactly the kind of "tricky number" they would test with.

**Fix:** The list now has 47 codes, each with a source. See `docs/cin-format.md` §3.

---

## 2. Sources disagree on what "FLC" means (not settled yet)

**What happened:** Several finance blogs say FLC means "Financial Lease Company". Other sources say it is a public company that is a subsidiary of a foreign company.

**How it was handled:** We reasoned from the code pairs: FTC/FLC, GAT/GAP and ULT/ULL, where T = private and L = public. FTC is confirmed as a private subsidiary of a foreign company. A 2026 source confirms that foreign subsidiaries get FTC or FLC. We used "public company, subsidiary of a foreign company" and wrote the conflict down instead of hiding it.

---

## 3. An AI search summary guessed a company's CIN from memory

**What happened:** While checking the PN code, a web-search summary offered "from memory" a different CIN for Bajaj Auto than the one the AI expected. Neither could be confirmed.

**Lesson:** Do not trust any model's memory for a specific identifier. We used real company pages as evidence instead, for example `U01100PN2017PTC170410` for PN.

---

## 4. The AI wrote a regex that freezes the page on very long input

**What happened:** To strip punctuation from the end of an entry, the AI wrote the regular expression `/["'.,;:)…]+$/`. On a long line of punctuation followed by a letter, this kind of pattern makes the regex engine retry from every position, so the time grows with the square of the length. All 103 tests passed, because none of them had a long line of punctuation.

**How it was caught:** While re-reading its own code for the brief's "very long input" case, the AI noticed the risk and measured it before changing anything:

| Input | Time |
|---|---|
| 5,000 dots + "A" | 14 ms |
| 10,000 dots + "A" | 50 ms |
| 20,000 dots + "A" | 186 ms |
| 40,000 dots + "A" | 738 ms |

Each doubling took 4× longer. A pasted line of a few hundred thousand characters would freeze the page for minutes.

**Fix:** The end is now stripped with a simple loop that walks back from the last character, which takes linear time. The tidy rounds are also capped at 5. A new test feeds 300,000 dots + "A" and must finish in under 500 ms (`src/checker/tidy.test.ts`).

**Lesson:** Passing tests only prove the cases someone thought of. Read the code against the brief ("very long input") as well.

---

## 5. Copying a CIN from the results gave line breaks between its parts

**What happened:** The results show each CIN split into parts (`L 17110 MH 1973 PLC 019786`). The AI built this with flex layout and wrote a code comment promising that "a copied CIN has no spaces in it", because the gaps were margins rather than space characters.

**How it was caught:** By selecting each ID in the running page in Chrome and reading what the browser would copy. It came out as `L⏎17110⏎MH⏎1973⏎PLC⏎019786`. The browser treats each part of a flex layout like a block and puts a line break between them. Someone pasting that CIN into another system would get a broken ID.

**Fix:** Plain inline spans: the margin still shows the gap, but nothing extra is copied. All 8 example IDs were re-checked in the browser and now copy exactly.

**Lesson:** A comment that says what the code does is a claim, and needs testing like the code.

---

## 6. The "dotted zero" font did not have a dotted zero

**What happened:** The whole point of the monospace font is that the letter O and the digit 0 look different. That difference is exactly the typo this tool catches (`PLCO19786`). The AI picked JetBrains Mono and wrote in the CSS that it has "a dotted zero". From memory.

**How it was caught:** By rendering `O0 I1l S5 B8` large in the real page. In this build of JetBrains Mono, O and 0 look almost the same, and turning on its OpenType `zero` feature changed nothing. The same test was then run on three other fonts:

| Font | Zero |
|---|---|
| JetBrains Mono | plain, looks like O |
| Source Code Pro | dotted |
| Roboto Mono | slashed |
| Red Hat Mono | slashed |

**Fix:** Switched to Source Code Pro, whose dotted zero sits clearly apart from the letter O.

**Lesson:** Same as #3: do not trust a model's memory of a detail that can be checked in a minute.

---

## 7. Testing the live page against the brief found 7 more gaps

**What happened:** All 120 tests passed and the page was live. A structured browser test of the live page found 7 gaps: 98 checks, each tied to a line of the brief. Full details are in [docs/browser-test-report.md](docs/browser-test-report.md). The two that matter most:

- **Look-alike letters from other alphabets.** A Cyrillic `Р` that looks exactly like `P` got the message "Character 13 is "Р", but the company type code can only have letters", which makes no sense to someone looking at what seems to be a P. The brief demands "exactly what is wrong". The page now says "a Cyrillic letter that looks like the English P" and offers the fix.
- **LLPs and "listed or unlisted".** The page said "An LLPIN has no listing", which reads as "unknown". The correct answer is that an LLP is never listed, because it has no shares. It now says "Not listed".

The other five: two IDs on one line got glued together, two links were too small to tap, the tablet paste box made iPads zoom in, three greys failed contrast, and the page was blank with JavaScript off.

**How it was caught:** Each requirement in the brief was turned into a check on the live page, rather than checking only what the code was designed to do.

**Fix:** All 7 were fixed (with 10 new tests), deployed, and re-tested on the live page. A 91-input regression run after the fix had no failures.

**Lesson:** Test against the requirements, not against the implementation. The tests were written from the spec, and the spec had blind spots.
