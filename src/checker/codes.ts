// The code tables a CIN is checked against. Every entry, and where it comes
// from, is explained in docs/cin-format.md.

interface StateInfo {
  name: string
  /** Set when the code names a registrar office inside the state. */
  registrar?: string
}

/** Characters 7–8 of a CIN: a state, or a registrar office inside a state (§3). */
export const STATES: Record<string, StateInfo> = {
  AN: { name: 'Andaman and Nicobar Islands' },
  AP: { name: 'Andhra Pradesh' },
  AR: { name: 'Arunachal Pradesh' },
  AS: { name: 'Assam' },
  BR: { name: 'Bihar' },
  CH: { name: 'Chandigarh' },
  CT: { name: 'Chhattisgarh' },
  DD: { name: 'Dadra and Nagar Haveli and Daman and Diu' },
  DN: { name: 'Dadra and Nagar Haveli and Daman and Diu' },
  DL: { name: 'Delhi' },
  DC: { name: 'Delhi', registrar: 'ROC Delhi-II' },
  GA: { name: 'Goa' },
  GJ: { name: 'Gujarat' },
  HP: { name: 'Himachal Pradesh' },
  HR: { name: 'Haryana' },
  JH: { name: 'Jharkhand' },
  JK: { name: 'Jammu and Kashmir' },
  KA: { name: 'Karnataka' },
  KL: { name: 'Kerala' },
  LD: { name: 'Lakshadweep' },
  LH: { name: 'Ladakh' },
  MH: { name: 'Maharashtra' },
  MR: { name: 'Maharashtra', registrar: 'ROC Mumbai-II (Navi Mumbai)' },
  ME: { name: 'Maharashtra', registrar: 'ROC Nagpur' },
  PN: { name: 'Maharashtra', registrar: 'ROC Pune' },
  ML: { name: 'Meghalaya' },
  MN: { name: 'Manipur' },
  MP: { name: 'Madhya Pradesh' },
  MZ: { name: 'Mizoram' },
  NL: { name: 'Nagaland' },
  OD: { name: 'Odisha' }, // newer code
  OR: { name: 'Odisha' }, // older code
  PB: { name: 'Punjab' },
  PY: { name: 'Puducherry' },
  RJ: { name: 'Rajasthan' },
  SK: { name: 'Sikkim' },
  TN: { name: 'Tamil Nadu' },
  TZ: { name: 'Tamil Nadu', registrar: 'ROC Coimbatore' },
  TG: { name: 'Telangana' }, // older code
  TS: { name: 'Telangana' }, // newer code
  TR: { name: 'Tripura' },
  UP: { name: 'Uttar Pradesh' },
  UW: { name: 'Uttar Pradesh', registrar: 'ROC Uttar Pradesh-II (Noida)' },
  UR: { name: 'Uttarakhand' }, // older code
  UT: { name: 'Uttarakhand' }, // newer code
  WB: { name: 'West Bengal' },
  WR: { name: 'West Bengal', registrar: 'ROC Kolkata-II' },
}

/** Characters 13–15 of a CIN: the class and category of the company (§4). */
export const COMPANY_TYPES: Record<string, string> = {
  PLC: 'Public limited company',
  PTC: 'Private limited company',
  OPC: 'One person company',
  NPL: 'Section 8 company (not for profit)',
  GOI: 'Government company (Central Government)',
  SGC: 'Government company (State Government)',
  FTC: 'Private company, subsidiary of a foreign company',
  FLC: 'Public company, subsidiary of a foreign company',
  GAP: 'Public company limited by guarantee',
  GAT: 'Private company limited by guarantee',
  ULL: 'Public unlimited company',
  ULT: 'Private unlimited company',
}

/** Private company types: a CIN marked "listed" with one of these gets a "check" (§5). */
export const PRIVATE_TYPES = new Set(['PTC', 'OPC', 'FTC', 'GAT', 'ULT'])

/** India's first company law was the Joint Stock Companies Act, 1850 (§2). */
export const FIRST_YEAR = 1850

/** One person companies could be registered from 1 April 2014 (§5). */
export const OPC_FIRST_YEAR = 2014

// Object.hasOwn keeps lookups safe for any input, such as "__proto__".
export const lookupState = (code: string): StateInfo | undefined =>
  Object.hasOwn(STATES, code) ? STATES[code] : undefined

export const lookupCompanyType = (code: string): string | undefined =>
  Object.hasOwn(COMPANY_TYPES, code) ? COMPANY_TYPES[code] : undefined
