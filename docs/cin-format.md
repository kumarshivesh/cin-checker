# CIN and LLPIN format: the rules this checker uses

This file is the specification for the checker. Each rule says where it comes from. Where the sources disagree, or where something could not be confirmed, the file says so.

Researched on 23 December 2026.

---

## 1. What "valid" means here

A CIN has **no check digit**. Unlike a GSTIN, no built-in calculation can prove that a CIN is real. So this checker answers one question:

> **Is this written the way a real CIN or LLPIN is written?**

It does **not** check whether the company exists. That needs the MCA register.

Every entry gets one of three results:

| Result | Meaning |
|---|---|
| **Valid** | Every part follows the format. |
| **Check** (shown as **Review** on the page) | The format is correct, but something is unusual and worth a second look, such as a listed private company. These can be real, so they are not marked invalid. |
| **Invalid** | At least one part breaks the format. The checker names the part and the character position, and suggests a fix where it can. |

---

## 2. CIN: 21 characters, 6 parts

Example: `L17110MH1973PLC019786`

| Positions | Part | Example | Allowed values |
|---|---|---|---|
| 1 | Listing status | `L` | `L` = listed on a stock exchange in India, `U` = unlisted |
| 2–6 | Industry code (NIC) | `17110` | 5 digits |
| 7–8 | State or registrar code | `MH` | One of the codes in §3 |
| 9–12 | Year of incorporation | `1973` | 4 digits, from 1850 to the current year |
| 13–15 | Company type | `PLC` | One of the codes in §4 |
| 16–21 | Registration number | `019786` | 6 digits |

Letters and digits alternate in fixed blocks: 1 letter, 5 digits, 2 letters, 4 digits, 3 letters, 6 digits. The checker uses this pattern to explain wrong-length input. For example, "the industry code has 4 digits, it needs 5" tells the user more than "20 characters, expected 21".

### What can change in a CIN

A company has one valid CIN at a time, but its CIN can change:
- The **first letter** changes when it lists or delists.
- The **type code** changes on conversion, for example PTC to PLC.
- The **state code** changes when it moves its registered office to another state, or when MCA re-codes a state.

The **year and the registration number stay the same**. So an old year with a new state code is normal, for example `U72200TS2003PTC174328`: Telangana code TS, year 2003. **The checker never compares the state code with the year.**

### Industry code (positions 2–6)

The industry code is the NIC code of the company's main activity **as recorded when the CIN was issued**. Different CINs use different editions of NIC (1987, 2004 and 2008), and the same code can mean different things in different editions. Example: `72200` was software consultancy in NIC 2004, but social-science research in NIC 2008.

**Decision:** we show the raw code and do not translate it into an industry name, because a confident wrong label is worse than none. The only extra check is that `00000` gets a **Check**, since it is not a real NIC code.

### Year (positions 9–12)

- **Not in the future.** The current year is read when the page runs, so the rule stays right in later years.
- **Not before 1850.** India's first company law was the Joint Stock Companies Act, 1850. The oldest years we found in real CINs are in the 1800s, for example `L17110MH1892PLC000089` (Standard Industries). Bombay Burmah Trading Corporation (1863) is often cited as the oldest listed company.

### Registration number (positions 16–21)

A 6-digit serial number given by the registrar. `000000` gets a **Check**: serial numbers start at 1, so all zeros is almost certainly a typing mistake. Real numbers can be very small, for example `000089`.

---

## 3. State and registrar codes (positions 7–8)

Most codes name a state or union territory. Some name a **registrar office** inside a state: PN for Pune, TZ for Coimbatore, and the five offices added in 2026. Three states have an **older and a newer code**, and real CINs use both.

| Code | Shown as | Notes | Real example or evidence |
|---|---|---|---|
| AN | Andaman and Nicobar Islands | | |
| AP | Andhra Pradesh | Telangana companies used AP until 2014 | |
| AR | Arunachal Pradesh | | |
| AS | Assam | | |
| BR | Bihar | | |
| CH | Chandigarh | | |
| CT | Chhattisgarh | | `U70100CT2010PTC021918` |
| DD | Daman and Diu | Now part of the UT of Dadra and Nagar Haveli and Daman and Diu | |
| DN | Dadra and Nagar Haveli | As above | |
| DL | Delhi | | `U70200DL2026PTC464897` |
| **DC** | Delhi (ROC Delhi-II) | New, from 16 Feb 2026 | 611 new CINs in Oct 2026 [7] |
| GA | Goa | | |
| GJ | Gujarat | | `L17110GJ1913PLC000035` |
| HP | Himachal Pradesh | | |
| HR | Haryana | | |
| JH | Jharkhand | | |
| JK | Jammu and Kashmir | Some Ladakh companies also use JK | `U47739JK2026PTC019275` |
| KA | Karnataka | | `U56301KA2026PTC230411` |
| KL | Kerala | | `U72200KL2012PTC030190` |
| LD | Lakshadweep | | |
| **LH** | Ladakh | | `U15490LH2022PTC011306` |
| MH | Maharashtra | | `L17110MH1973PLC019786` |
| **MR** | Maharashtra (ROC Mumbai-II, Navi Mumbai) | New, from 16 Feb 2026 | 810 new CINs in Oct 2026 [7] |
| **ME** | Maharashtra (ROC Nagpur) | New, from 16 Feb 2026 | 388 new CINs in Oct 2026 [7] |
| **PN** | Maharashtra (ROC Pune) | Long-standing | `U01100PN2017PTC170410` |
| ML | Meghalaya | | |
| MN | Manipur | | |
| MP | Madhya Pradesh | | `U02520MP1995PTC008965` |
| MZ | Mizoram | | |
| NL | Nagaland | | |
| OR | Odisha | Older code | `U02005OR1985SGC001567` |
| **OD** | Odisha | Newer code | `U10795OD2025PTC048379` |
| PB | Punjab | | `U70101PB1991ULL011177` |
| PY | Puducherry | | |
| RJ | Rajasthan | | |
| SK | Sikkim | Some Sikkim companies use WB | |
| TN | Tamil Nadu | | |
| **TZ** | Tamil Nadu (ROC Coimbatore) | Long-standing | `U63040TZ2011PTC016901` |
| TG | Telangana | Older code; MCA changed AP to TG in 2014 [3] | `U40106TG2011PTC072676` |
| **TS** | Telangana | Newer code | `U87200TS2023PTC174498` |
| TR | Tripura | | |
| UP | Uttar Pradesh | | `L27109UP1963PLC002931` |
| **UW** | Uttar Pradesh (ROC Uttar Pradesh-II, Noida) | New, from 16 Feb 2026 | 1,020 new CINs in Oct 2026 [7] |
| UR | Uttarakhand | Older code | `U74999UR2021PTC012549` |
| **UT** | Uttarakhand | Newer code | `U62099UT2025PTC020154` |
| WB | West Bengal | | |
| **WR** | West Bengal (ROC Kolkata-II) | New, from 16 Feb 2026 | 499 new CINs in Oct 2026 [7] |

That makes **47 codes**. Codes in **bold** are the ones most lists online leave out.

**Background on the 2026 codes:** MCA notification S.O. 4850(E) of 23 October 2025 split the registrars for Delhi, Mumbai, Uttar Pradesh and Kolkata and created a registrar at Nagpur. The start date was moved to 16 February 2026 [4][5][6]. One dataset of all 17,622 companies registered from 1 to 29 October 2026 found that **26% of new CINs carry UW, PN, MR, DC, WR, ME or TZ** [7]. A checker that knows only the classic state codes would mark one in four new companies invalid.

**How sure we are:** the codes for older states are long-standing and appear in real CINs. For DC, MR, ME, UW and WR, we found registration counts and a blog's table, but no individual company page showing one of these codes. Wrongly rejecting a real CIN is the worse error, so we accept these codes.

---

## 4. Company type codes (positions 13–15)

| Code | Shown as | Real example or evidence |
|---|---|---|
| PLC | Public limited company | `L17110MH1973PLC019786` |
| PTC | Private limited company | 85% of new CINs in Oct 2026 [7] |
| OPC | One person company | `U72900OR2016OPC025547` |
| NPL | Section 8 company (not for profit) | `U88900TS2025NPL201699` |
| GOI | Government company (Central Government) | Counted in [7] |
| SGC | Government company (State Government) | `U43212OD2023SGC042312` |
| FTC | Private company, subsidiary of a foreign company | `U46512TS2025FTC197362` |
| FLC | Public company, subsidiary of a foreign company | See the note below |
| GAP | Public company limited by guarantee | |
| GAT | Private company limited by guarantee | |
| ULL | Public unlimited company | `U70101PB1991ULL011177` |
| ULT | Private unlimited company | |

**The sources disagree about FLC.** Several finance blogs say FLC means "Financial Lease Company" [8][9]. Others say it means a public company that is a subsidiary of a foreign company [1][10]. We use the second meaning, for two reasons:
- The codes come in private/public pairs: FTC/FLC, GAT/GAP and ULT/ULL. In each pair, the code with **T** is private and the one with **L** is public, and FTC is confirmed as a private subsidiary of a foreign company.
- A 2026 source says foreign-owned Indian subsidiaries get "FTC" or "FLC" in this part of the CIN [10].

We could not find a real FLC CIN to settle it.

---

## 5. Combinations that get a "Check"

These are flagged, not rejected, because a real CIN could look like this.

| Combination | Why it is unusual | Why it is not invalid |
|---|---|---|
| `L` (listed) with a private type: PTC, OPC, FTC, GAT or ULT | A private company cannot offer its shares to the public. | Private companies can list debt securities, and registry data has quirks. Wikipedia's own example CIN, `L01631KA2010PTC096843`, is listed and private [11]. |
| OPC with a year before 2014 | One person companies came with the Companies Act 2013 and could be registered only from 1 April 2014. | A private company can convert into an OPC, and the year in the CIN stays the original one. |
| Industry code `00000` | Not a real NIC code. | Format-wise it is still 5 digits. |
| Registration number `000000` | Serial numbers start at 1. | Format-wise it is still 6 digits. |

---

## 6. LLPIN

Format: **3 capital letters, a hyphen, 4 digits.** Example: `AAB-6406`.

- The letters are given in order: AAA, AAB … AAZ, ABA … Real LLPINs seen run from `AAB-6406` to `ACV-6391`. We accept any three letters and do not guess where the sequence is now.
- An LLPIN contains **no state and no year**. The results say "Not in an LLPIN" instead of leaving blanks.
- LLPs have no shares, so they are **never listed**. The Listing column says "Not listed", with the note "LLPs have no shares".
- LLPs exist only since the LLP Act 2008, so no LLP is older than 2009. We cannot check this from the LLPIN itself.

**Foreign LLP numbers (FLLPIN):** MCA forms mention them, but we found no official format or real example. We do not treat them separately.

---

## 7. Other IDs we recognise, to explain the mistake

People often paste the wrong kind of ID. Instead of only saying "invalid", the checker says what the entry looks like:

| Pattern | Looks like | Example |
|---|---|---|
| `F` + 5 digits | FCRN, the number of a foreign company with an Indian office | `F02441` |
| 5 letters, 4 digits, 1 letter | PAN | `ABCDE1234F` |
| 2 digits + PAN + 1 character + `Z` + 1 character | GSTIN | `27ABCDE1234F1Z5` |
| 8 digits | DIN (a director's number) | `01234567` |

These are recognised only so the checker can explain the mistake. They are not validated in depth.

Words with no digits, such as `Reliance Industries Limited`, get the message "This looks like a name" instead of the general one.

---

## 8. Tidying the input (agreed rule)

**Harmless mess is fixed quietly and noted. Wrong characters are errors.**

Fixed, with a small "tidied" note:
- lowercase letters → capitals
- spaces and invisible characters (zero-width spaces, non-breaking spaces, byte-order marks) inside the ID. Spaces at the ends are trimmed without a note, because almost every spreadsheet paste has them
- hyphens or dots inside a CIN, such as `L-17110-MH-1973-PLC-019786`
- full-width characters (Unicode NFKC normalisation)
- list markers at the start: `1.`, `1)`, `-`, `•`, `*`
- a label in front: `CIN:`, `CIN No.`, `LLPIN:`. It must be followed by `:`, `#`, `=` or a space, so an LLPIN such as `CIN-1234` is left alone
- wrapping quotes, brackets and trailing punctuation from spreadsheets and CSV files
- an LLPIN with a missing hyphen (`AAB6406`) or a dash instead of a hyphen (`AAB–6406`)

Splitting: the brief asks for one ID per line. We also split on commas, semicolons and tabs, because a row copied from a spreadsheet pastes with tabs. Several **complete** IDs on one line separated by spaces (`L17110MH1973PLC019786 AAB-6406`) are checked separately. One ID written with spaces (`L 17110 MH 1973 PLC 019786`) stays together. Blank lines are ignored. Duplicates are checked, and the second one is flagged ("Repeat of line 3").

**Errors**, with a suggestion where possible:
- A letter where a digit belongs, or a digit where a letter belongs. The usual swaps are O↔0, I↔1, S↔5, B↔8 and Z↔2. A suggestion is offered **only if the swap makes the whole CIN valid**.
- A letter from another alphabet that looks exactly like an English one, such as Cyrillic `Р` for `P` or Greek `Κ` for `K`. These are invisible to the eye and arrive through copying from PDFs or typing on another keyboard. The message names the look-alike ("a Cyrillic letter that looks like the English P"), and the fix swaps in the English letter.
- Wrong length. The checker says which part is too short or too long.
- An unknown state code, an unknown type code, a year out of range, or a first letter that is not L or U. Every broken part is listed, not just the first one.

---

## 9. Examples the checker must get right

These become the first automated tests.

| Input | Expected |
|---|---|
| `L17110MH1973PLC019786` | Valid: listed, Maharashtra, 1973, public limited company |
| `  l17110mh1973plc019786 ` | Valid, tidied (capitals; spaces at the ends are trimmed without a note) |
| `L17110MH1973PLCO19786` | Invalid: position 16 is the letter O. Suggests `L17110MH1973PLC019786` |
| `L17110MH1973PLC01978` | Invalid: the registration number has 5 digits and needs 6 |
| `L1711MH1973PLC019786` | Invalid: the industry code has 4 digits and needs 5 |
| `L17110XX1973PLC019786` | Invalid: XX is not a state code |
| `L17110MH2031PLC019786` | Invalid: 2031 is in the future |
| `L17110MH1849PLC019786` | Invalid: before 1850 |
| `L17110MH1973ABC019786` | Invalid: ABC is not a company type |
| `X17110MH1973PLC019786` | Invalid: the first letter must be L or U |
| `L01631KA2010PTC096843` | Check: listed but private |
| `U72900OR2012OPC025547` | Check: OPC with a year before 2014 |
| `L17110MH1973PLC000000` | Check: registration number is all zeros |
| `U72200TS2003PTC174328` | Valid: Telangana (newer code), 2003. No state/year clash |
| `U62011UW2026PTC212345` | Valid: Uttar Pradesh (ROC Uttar Pradesh-II, Noida) |
| `U15490LH2022PTC011306` | Valid: Ladakh |
| `AAB-6406` | Valid: LLP. State, year and listing are not part of an LLPIN |
| `aab6406` | Valid LLP, tidied (hyphen added) |
| `AAB-640` | Invalid: an LLPIN needs 4 digits after the hyphen |
| `F02441` | Not a CIN or LLPIN: looks like an FCRN |
| `Reliance Industries Limited` | Not a CIN or LLPIN: looks like a name |
| `ABCDE1234F` | Not a CIN or LLPIN: looks like a PAN |
| `27ABCDE1234F1Z5` | Not a CIN or LLPIN: looks like a GSTIN |
| *(blank line)* | Ignored |
| The same CIN twice | The second one is flagged as a duplicate |

---

## 10. Open points

1. **The 2026 registrar codes (DC, MR, ME, UW, WR):** accepted on the evidence in §3, but no individual company page was found. FileSure's own data would settle this at once.
2. **FLC meaning:** see §4.
3. **FLLPIN format:** unknown. Not handled separately.
4. **More registrar codes:** if MCA adds more registrar-specific codes, they go in one list in the code.

---

## Sources

1. FalconEbiz, *CIN number: meaning, format and state codes explained* (updated 22 Nov 2026): https://www.falconebiz.com/blogs/cin-number-meaning-format-and-state-codes-explained.html
2. Wikipedia, *Corporate Identification Number*: https://en.wikipedia.org/wiki/Corporate_Identification_Number
3. TaxGuru, *MCA: CIN of companies located in Telangana State* (June 2014): https://taxguru.in/company-law/mca-cin-companies-located-telangana-state.html
4. IBC Laws, *Establishment of ROCs under Companies Act 2013, S.O. 4850(E) dated 23.10.2025*: https://ibclaw.in/establishment-of-rocs-under-companies-act-2013-mca-notification-no-so-4850e-dated-23-10-2025/
5. TaxGuru, *MCA establishes new ROCs under Companies Act 2013*: https://taxguru.in/company-law/mca-establishes-rocs-companies-act-2013.html
6. MMJC, *ROC jurisdiction re-alignment: what companies need to know*: https://mmjc.in/roc-jurisdiction-re-alignment-what-companies-need-to-know/
7. DEV Community, *How many companies were registered in India in October 2026? 17,622 new companies by state, type and industry*: https://dev.to/datadaemon/how-many-companies-were-registered-in-india-in-october-2026-17622-new-companies-by-state-type-2h9b
8. Bajaj Finserv, *What is CIN*: https://www.bajajfinserv.in/what-is-cin
9. IndiaFilings, *CIN number meaning*: https://www.indiafilings.com/learn/cin-number-meaning
10. CorpIntel, *LLPIN, CIN and FCRN: identifier differences*: https://corpintel.io/blog/llpin-cin-fcrn-identifier-differences
11. Wikipedia infobox example CIN (see source 2)
12. IndiaFilings, *LLP registration number (LLPIN) format*: https://www.indiafilings.com/llp-registration/registration-number
13. Example CINs and LLPINs, from public company-data pages (Zauba Corp, Tofler, Qorpiq, CredHive), checked only as examples of real strings: https://www.zaubacorp.com
