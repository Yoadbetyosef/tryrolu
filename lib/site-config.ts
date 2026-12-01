import bodyAttrs from "./body-attrs.json";

// How the treatment cards show on computers:
//   "curve" — the cards run round the inside of a curve (components/ui/tilted-grid-hero.tsx)
//   "tilt"  — the flat row; the cards rise tilted one after another as you scroll
// Phones always use the swipe carousel. Add ?cards=tilt or ?cards=curve to the address to compare.
export const CARDS_MODE: "curve" | "tilt" = "curve";

// The locked design choices of the home page (hero layout, colours of each card, menu look…),
// read by the styles as body[data-…].
export const BODY_ATTRS: Record<string, string> = { ...bodyAttrs, "data-cards": CARDS_MODE };
