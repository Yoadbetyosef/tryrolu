"use client";
import { useEffect, useRef, useState } from "react";

// Preview tool: the home page in a phone frame, with the choices beside it in plain view (nothing to find inside the phone).
// This round (5 Dec): three ways to make the page cleaner, on phones.
const OPTS: [string, string][] = [["", "כמו היום"], ["a", "1 תמונות שקטות"], ["b", "2 מוצרים מתחת לתמונות"], ["c", "3 שבבים דקים"], ["d", "4 שבבים עם תמונת מוצר"]];

export function PhoneStudio() {
  const fr = useRef<HTMLIFrameElement>(null);
  const [cur, setCur] = useState("a");
  const apply = (id: string) => {
    setCur(id);
    const r = fr.current?.contentDocument?.documentElement;
    if (!r) return;
    if (id) r.dataset.cl = id === "d" ? "c" : id; else delete r.dataset.cl;
    if (id === "d") r.dataset.clp = "1"; else delete r.dataset.clp;
    r.dataset.pk = id === "b" ? "1" : "2";
    if (id === "b") delete r.dataset.sm; else r.dataset.sm = "1";
  };
  const ready = () => {
    const d = fr.current?.contentDocument;
    if (!d) return;
    d.querySelectorAll<HTMLImageElement>(".fs img,.gl img,.wl img,.pk img").forEach((i) => { i.loading = "eager"; });
    apply("a");
  };
  // the frame may finish loading before this component is live, so look for it as well as listening for it
  useEffect(() => {
    const t = window.setInterval(() => {
      const d = fr.current?.contentDocument;
      if (d && d.readyState === "complete" && d.querySelector(".bs-h")) { window.clearInterval(t); window.setTimeout(ready, 600); }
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
        <div className={"pst-h"}><span>{"אתר נקי יותר, בטלפון"}</span></div>
        <div className={"pst-b"} style={{ marginTop: 10 }}>
          {OPTS.map(([id, n]) => (<button key={id} type={"button"} aria-pressed={cur === id} onClick={() => apply(id)}>{n}</button>))}
        </div>
        <p>{"לוחצים על כפתור והטלפון משמאל מתעדכן. גוללים בתוך הטלפון כדי לראות את כל הסקשנים."}</p>
      </div>
    </div>
  );
}
