# CIN checker

Paste a list of Indian CINs and LLPINs, one per line. For each one, the page shows whether it is valid and, if not, exactly what is wrong. It also shows whether it is a company or an LLP, listed or unlisted, and its state, year of incorporation and company type.

**Live page:** https://kumarshivesh.github.io/cin-checker/

Built by Kumar Shivesh as a take-home project for [FileSure](https://filesure.in). Not an official FileSure or MCA service.

---

## What it does

- **Checks every part of a CIN.** It knows all 47 state and registrar codes in use, including the newer ones most lists miss: TS, OD, UT, LH, PN, TZ and the five registrar codes added in 2026. It also knows all 12 company types.
- **Explains problems precisely.** For example, "Character 16 is the letter O, but the registration number can only have digits." When a look-alike swap such as O→0 fixes it, the page offers "Did you mean …?" with a one-click **Fix**.
- **Gives three answers:**
  - **Valid**
  - **Review:** the format is right but something is unusual, such as a listed private company
  - **Invalid**
- **Forgives harmless mess.** Lowercase, spaces, hidden characters, `1.` numbering, `CIN:` labels and a missing LLPIN hyphen are tidied, and each change is noted.
- **Names the wrong kind of ID** when a PAN, GSTIN, FCRN, DIN or company name is pasted by mistake.
- **Handles big lists.** 20,000 lines are checked in about a third of a second, shown 100 at a time. Results can be copied into Excel or downloaded as CSV.
- **Keeps your data on your device.** Everything runs in the browser and nothing is uploaded. Even the fonts are bundled, so the page makes no third-party requests.

A CIN has no check digit, so "valid" means *correctly formed*, not *registered*. The page says so.

## The rules, and where they come from

[docs/cin-format.md](docs/cin-format.md) is the specification:
- every rule, with its sources
- where the sources disagree
- the open questions
- the 24 example inputs the checker must get right

A summary of the CIN format:

| Positions | Part | Example |
|---|---|---|
| 1 | Listing: L listed, U unlisted | `L` |
| 2–6 | Industry code (NIC) | `17110` |
| 7–8 | State or registrar office | `MH` |
| 9–12 | Year of incorporation | `1973` |
| 13–15 | Company type | `PLC` |
| 16–21 | Registration number | `019786` |

An LLPIN is 3 letters, a hyphen and 4 digits, such as `AAB-1234`. It has no state, year or listing.

## How the code is organised

```
src/
  checker/      the checking logic, on its own, with tests
    checkList.ts    entry point: pasted text in, results and counts out
    tidy.ts         splits the paste into entries, fixes harmless mess
    checkCin.ts     checks the six parts of a CIN
    checkLlpin.ts   checks an LLPIN
    otherIds.ts     recognises PAN, GSTIN, FCRN, DIN and names
    codes.ts        the state and company-type tables
    lookalikes.ts   suggests fixes for O/0, I/1 and similar typos
  components/   the page (React)
  lib/          page helpers: labels, CSV export, the Fix edit
docs/cin-format.md  the specification
NOTES.md            where the AI got things wrong, and how it was caught
```

The checking logic does not depend on the page. Each rule in it can be traced to the spec, and every example in the spec is a test.

**Stack:** React 19, TypeScript, Vite 8, Tailwind CSS 4, Vitest. Hosted on GitHub Pages, deployed by [a GitHub Actions workflow](.github/workflows/deploy.yml) that runs the tests before every deploy.

## Run it locally

You need Node 20.19 or newer.

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # the 120 tests
npm run build    # production build in dist/
```

## How AI was used

The project was built with Claude Code, with a person steering every step:
1. Research: the CIN format and its sources.
2. The specification and its examples.
3. Tests first, then the checking logic.
4. The page.

- [ai-chats/](ai-chats/) holds the full chat history.
- [NOTES.md](NOTES.md) lists the places the AI was wrong and how each was caught. Examples: a state-code list from memory that would have rejected one in four new CINs, a regex that froze on long input, and a "dotted zero" font with no dotted zero.

## Credits

The fonts are [Inter](https://rsms.me/inter/) and [Source Code Pro](https://github.com/adobe-fonts/source-code-pro), both under the SIL Open Font License. The icons are [Lucide](https://lucide.dev), under the ISC licence.
