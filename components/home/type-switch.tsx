"use client";

import * as React from "react";

// Temporary review tool: switches the page's type treatment so the options can be compared on the real site.
// Every option uses only the brand-book hierarchy:
// H1 Sohne Breit sentence case -2% · eyebrow Supreme lower case · H2 Supply Mono caps 9.5% ·
// H3 Supreme lower case (+ oval) · B1 Supreme -3% · CTA mono caps -1% · footnote Supreme caps.
// Remove this component (and the body[data-ty] rules in tools.css that are not chosen) once one is approved.

const OPTIONS = [
  { id: "0", label: "As now" },
  { id: "a", label: "A · H3 leads" },
  { id: "b", label: "B · H1 + H3" },
  { id: "c", label: "C · Quiet" },
] as const;

const WL: Record<string, string> = {
  "0": "Lose weight the way <em>you</em> want.",
  a: "Lose weight<br>the way <em>you want.</em>",
  c: "Lose weight<br>the way <em>you want.</em>",
  b: '<span class="ty-h1">Lose weight</span><span class="ty-h3">the way <em>you want.</em></span>',
};

export function TypeSwitch() {
  const [ty, setTy] = React.useState("0");
  const [open, setOpen] = React.useState(true);
  const heroOrig = React.useRef<string | null>(null);

  React.useEffect(() => {
    try {
      const saved = localStorage.getItem("rolu-ty");
      if (saved && OPTIONS.some((o) => o.id === saved)) setTy(saved);
    } catch {}
  }, []);

  React.useEffect(() => {
    if (ty === "0") delete document.body.dataset.ty;
    else document.body.dataset.ty = ty;
    try { localStorage.setItem("rolu-ty", ty); } catch {}

    const wl = document.querySelector<HTMLElement>(".ns .hm-h");
    if (wl) wl.innerHTML = WL[ty];

    const hero = document.querySelector<HTMLElement>(".hl .t-h3");
    if (hero) {
      if (heroOrig.current === null) heroOrig.current = hero.innerHTML;
      hero.innerHTML = ty === "b" ? '<span class="ty-h1">The best of you,</span><em>prescribed.</em>' : heroOrig.current;
    }
  }, [ty]);

  return (
    <div className={"tyb" + (open ? "" : " min")} role="group" aria-label="Type options">
      {open && <span>Type</span>}
      {open &&
        OPTIONS.map((o) => (
          <button key={o.id} type="button" aria-pressed={ty === o.id} onClick={() => setTy(o.id)}>
            {o.label}
          </button>
        ))}
      <button type="button" className="tyb-t" onClick={() => setOpen(!open)}>
        {open ? "Hide" : "Type"}
      </button>
    </div>
  );
}
