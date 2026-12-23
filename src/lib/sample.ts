// What "Try an example" pastes: one of each kind of result, so a first-time
// visitor sees everything the page can do.
export const SAMPLE = [
  'L17110MH1973PLC019786', // valid: listed public company (the example in the brief)
  'U72200TS2003PTC174328', // valid: newer Telangana code with an old year
  'AAB-6406', // valid: an LLP
  'cin: u62011uw2026ptc212345', // valid after tidying: label and capitals; 2026 ROC code
  'L85110KA1981PLC0I3115', // invalid: letter I instead of 1, with a fix
  'L01631KA2010PTC096843', // review: listed, but private
  'L1711MH1973PLC019786', // invalid: industry code one digit short
  '27ABCDE1234F1Z5', // invalid: a GSTIN pasted by mistake
].join('\n')
