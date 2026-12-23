/** The overall answer for one entry. */
export type Verdict =
  | 'valid' // every part follows the format
  | 'check' // the format is right, but something is unusual and worth a second look
  | 'invalid' // at least one part breaks the format

/** One problem found in an entry. Errors make it invalid; warnings make it "check". */
export interface Issue {
  level: 'error' | 'warning'
  message: string
  /** Which part of the ID the problem is in (for example 'state'), if any. */
  part?: string
  /** 1-based character positions in the tidied ID, so the page can highlight them. */
  positions?: number[]
}

/** One part of an ID as it was typed, for example the state code "MH". */
export interface Part {
  key: string
  label: string
  text: string
  status: 'ok' | 'warning' | 'error'
}

/** What a correct (or "check") CIN tells us. */
export interface CompanyDetails {
  entity: 'company'
  listed: boolean
  industryCode: string
  stateCode: string
  state: string
  /** Set when the code names a registrar office, for example "ROC Pune". */
  registrar?: string
  year: number
  typeCode: string
  type: string
  registrationNumber: string
}

/** An LLPIN carries no state, year or listing, so there is nothing more to decode. */
export interface LlpDetails {
  entity: 'llp'
}

/** The result of checking one tidied ID. */
export interface IdCheck {
  kind: 'cin' | 'llpin' | 'other'
  /** For kind 'other': the kind of ID it seems to be instead. */
  looksLike?: 'PAN' | 'GSTIN' | 'FCRN' | 'DIN'
  verdict: Verdict
  /** The ID as we read it (an LLPIN is always shown with its hyphen). */
  id: string
  issues: Issue[]
  parts?: Part[]
  /** Only set when the ID could be read, that is, when it is not invalid. */
  details?: CompanyDetails | LlpDetails
  /** A corrected ID, when a likely fix makes it valid. */
  suggestion?: string
}

/** The result for one entry of the pasted list. */
export interface EntryResult extends IdCheck {
  /** 1-based line number in the pasted text. */
  line: number
  /** The text exactly as pasted. */
  input: string
  /** What was cleaned up before checking, for example "Made letters capital". */
  tidied: string[]
  /** Line number of the first time the same ID appeared, if this is a repeat. */
  duplicateOf?: number
}

export interface Summary {
  total: number
  valid: number
  check: number
  invalid: number
  duplicates: number
  /** Entries read as companies (valid or check). */
  companies: number
  /** Entries read as LLPs (valid or check). */
  llps: number
}
