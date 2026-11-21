// cell.mjs — FallJustice's three answers for the birth check (seed.json, genome/).
//
// judge  a claimed verdict on the law a letter cites is verified when FallJustice's own citation checker, checkLetter()
//        in cite.mjs, gives the same verdict: vouched (every citation is in the hand-verified table), unvouched (at
//        least one is not), pseudo-law (the detectPseudoLaw guardrail fired, which outranks everything else) or none
//        (no citations). Unverified when it gives another. Refused when the input is out of lane or the claim is not
//        one of the four. The birth check's bad case is the failure this repository exists to stop: a letter citing a
//        provision that is not in the hand-verified table, claimed fully vouched.
//        Nothing here is ever the source of a statute reference: the only thing that vouches is the table a person
//        wrote and checked. No model is called, nothing is sent anywhere, and this is not legal advice.
// lane   exactly what checkLetter() accepts: { text } holding a letter or passage that is not empty. A request for
//        advice or a prediction carries no text to check; it is out of lane and goes to Kar.
import { checkLetter } from '../cite.mjs';

export const VERDICTS = ['vouched', 'unvouched', 'pseudo-law', 'none'];

const check = (input) => checkLetter(input?.text);

export async function judge(input) {
  if (!(await inLane(input)) || !VERDICTS.includes(input.claim)) return 'refused';
  return check(input).verdict === input.claim ? 'verified' : 'unverified';
}

export async function inLane(input) {
  return check(input).ok;
}

// health: FallJustice runs in the user's own browser and sends nothing out, by design; from inside the repository it
// cannot see who uses it or when a letter was last checked, and it will not phone home to find out, so it says so
export async function health() {
  return { used: null, dependedOn: null, lastEarned: null };
}
