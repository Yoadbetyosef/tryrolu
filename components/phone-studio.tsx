"use client";
import { useEffect, useRef, useState } from "react";

// Preview tool: the home page in a phone frame, with the choices beside it in plain view (nothing to find inside the phone).
// This round (6 Dec): phone polish — spacing, one button size, shorter product frames.
const OPTS: [string, string][] = [["1", "1 קרח תכלת"], ["2", "2 תכלת מלא"], ["3", "3 גרדיאנט תכלת, בלי מסגרת"], ["4", "4 קרח ליים"], ["5", "5 ליים → תכלת"], ["6", "6 הילה תכלת"], ["7", "7 קרם נקי"], ["8", "8 לילה"], ["9", "9 מעורב: תכלת + ליים"], ["10", "10 תכלת → קרם הפוך"], ["", "כמו היום"]];

export function PhoneStudio() {
  const fr = useRef<HTMLIFrameElement>(null);
  const [cur, setCur] = useState("1");
  const apply = (id: string) => {
    setCur(id);
    const r = fr.current?.contentDocument?.documentElement;
    if (!r) return;
    const w = fr.current?.contentWindow as (Window & { roluIce?: (id: string) => void }) | null | undefined;
    if (w && w.roluIce) w.roluIce(id);
  };
  // the frame may finish loading before this component is live, so look for it rather than only listening for it
  useEffect(() => {
    const t = window.setInterval(() => {
      const d = fr.current?.contentDocument;
      if (d && d.readyState === "complete" && d.querySelector(".bs-h") && (fr.current?.contentWindow as unknown as { roluIce?: unknown })?.roluIce) {
        window.clearInterval(t);
        d.querySelectorAll<HTMLImageElement>(".fs img,.gl img,.wl img").forEach((i) => { i.loading = "eager"; });
        apply("1");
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
        <div className={"pst-h"}><span>{"הבחורות על צבע (קרח)"}</span></div>
        <div className={"pst-b"} style={{ marginTop: 10 }}>
          {OPTS.map(([id, n]) => (<button key={id || "x"} type={"button"} aria-pressed={cur === id} onClick={() => apply(id)}>{n}</button>))}
        </div>
        <p>{"לוחצים כדי להשוות. גוללים בתוך הטלפון כדי לראות את כל הסקשנים."}</p>
      </div>
    </div>
  );
}
