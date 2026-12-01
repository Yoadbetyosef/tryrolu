"use client";

import * as React from "react";
import { CardLoop } from "@/components/home/card-loop";
import { CurvedCards, CURVE_DEFAULTS, type CurveOptions } from "@/components/home/curved-cards";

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

  return opt.shape === "cyl" ? <CurvedCards opt={opt} /> : <CardLoop opt={opt} />;
}
