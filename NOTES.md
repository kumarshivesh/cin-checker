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
