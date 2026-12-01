import bodyAttrs from "./body-attrs.json";

// How the treatment cards show on computers:
//   "tilt"  — LOCKED: the flat row; the cards rise tilted one after another as you scroll
//   "curve" — tried and dropped: the cards running in a loop / round a curve (components/home/cards-stage.tsx).
//             Kept in the code so it can be brought back; ?cards=curve shows it, with its options bar.
// Phones always use the swipe carousel. Add ?cards=tilt or ?cards=curve to the address to compare.
export const CARDS_MODE: "curve" | "tilt" = "tilt";

// The locked design choices of the home page (hero layout, colours of each card, menu look…),
// read by the styles as body[data-…].
export const BODY_ATTRS: Record<string, string> = { ...bodyAttrs, "data-cards": CARDS_MODE };
