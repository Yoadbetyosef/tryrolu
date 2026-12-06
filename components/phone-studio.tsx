"use client";
import { useEffect, useRef, useState } from "react";

// Preview tool: the home page in a phone frame, with the choices beside it in plain view (nothing to find inside the phone).
// This round (6 Dec): three designs for the hair regrowth block.
const OPTS: [string, string][] = [["1", "1 טבעת צומחת"], ["2", "2 שדה שערות"], ["3", "3 טבלה נקייה"]];

export function PhoneStudio() {
  const fr = useRef<HTMLIFrameElement>(null);
  const [cur, setCur] = useState("1");
  const apply = (id: string) => {
    setCur(id);
    const r = fr.current?.contentDocument?.documentElement;
    if (r) r.dataset.hr = id;
  };
  // the frame may finish loading before this component is live, so look for it rather than only listening for it
  useEffect(() => {
    const t = window.setInterval(() => {
      const d = fr.current?.contentDocument; const w = fr.current?.contentWindow;
      if (d && w && d.readyState === "complete" && d.querySelector(".hr")) {
        window.clearInterval(t);
        apply("1");
        window.setTimeout(() => { const h = d.querySelector<HTMLElement>(".hr"); if (h) w.scrollTo(0, h.getBoundingClientRect().top + w.scrollY - 10); }, 900);
      }
    }, 300);
    return () => window.clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <div className={"phs"}>
      <div className={"phs-f"}>
        <iframe ref={fr} src={"/"} title={"Rolu on a phone"} />
      </div>
      <div className={"pst phs-p"}>
        <div className={"pst-h"}><span>{"סקשן השיער, בטלפון"}</span></div>
        <div className={"pst-b"} style={{ marginTop: 10 }}>
          {OPTS.map(([id, n]) => (<button key={id} type={"button"} aria-pressed={cur === id} onClick={() => apply(id)}>{n}</button>))}
        </div>
        <p>{"לוחצים על כפתור והטלפון משמאל מתעדכן. בתוך הטלפון אפשר לגרור את המחוון של החודשים וללחוץ for her / for him."}</p>
      </div>
    </div>
  );
}
