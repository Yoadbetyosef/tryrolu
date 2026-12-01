"use client";

import * as React from "react";
import { CardLoop } from "@/components/home/card-loop";
import { CurvedCards, CURVE_DEFAULTS, type CurveOptions } from "@/components/home/curved-cards";
import { OptionsBar } from "@/components/home/options-bar";
import { CARDS_MODE } from "@/lib/site-config";

// The running cards on computers. Which form they take is one of the open choices,
// set from the options bar while we are choosing.
export function CardsStage() {
  const [opt, setOpt] = React.useState<CurveOptions>(CURVE_DEFAULTS);

  React.useEffect(() => {
    const onOpt = (e: Event) => setOpt((o) => ({ ...o, ...(e as CustomEvent<Partial<CurveOptions>>).detail }));
    window.addEventListener("rolu-opt", onOpt);
    return () => window.removeEventListener("rolu-opt", onOpt);
  }, []);

  React.useEffect(() => {
    document.body.dataset.shape = opt.shape;
  }, [opt.shape]);

  // Only when the running cards are switched on (lib/site-config.ts, or ?cards=curve to look at them again).
  const [on, setOn] = React.useState(false);
  React.useEffect(() => {
    const asked = new URLSearchParams(window.location.search).get("cards");
    setOn((asked ?? CARDS_MODE) === "curve");
  }, []);
  if (!on) return null;

  return (
    <>
      {opt.shape === "cyl" ? <CurvedCards opt={opt} /> : <CardLoop opt={opt} />}
      <OptionsBar />
    </>
  );
}
