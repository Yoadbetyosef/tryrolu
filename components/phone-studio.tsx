"use client";
import { useEffect, useRef, useState } from "react";

// Preview tool: the home page in a phone frame, with the choices beside it in plain view (nothing to find inside the phone).
// This round (5 Dec): three ways for the hair film to climb over the words.
const OPTS: [string, string][] = [["1", "1 יריעה שמטפסת"], ["2", "2 חלון שנפתח"], ["3", "3 דרך המילים"]];

export function PhoneStudio() {
  const fr = useRef<HTMLIFrameElement>(null);
  const [cur, setCur] = useState("1");
  const toTop = () => {
    const d = fr.current?.contentDocument; const w = fr.current?.contentWindow;
    const h = d?.querySelector<HTMLElement>(".hf"); if (h && w) w.scrollTo(0, h.getBoundingClientRect().top + w.scrollY);
  };
  const apply = (id: string) => {
    setCur(id);
    const r = fr.current?.contentDocument?.documentElement;
    if (r) r.dataset.hf = id;
    window.setTimeout(toTop, 60);
  };
  // the frame may finish loading before this component is live, so look for it rather than only listening for it
  useEffect(() => {
    const t = window.setInterval(() => {
      const d = fr.current?.contentDocument;
      if (d && d.readyState === "complete" && d.querySelector(".hf")) {
        window.clearInterval(t);
        d.documentElement.dataset.hf = "1";
        window.setTimeout(toTop, 900);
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
        <div className={"pst-h"}><span>{"סקשן השיער: הסרטון מטפס"}</span></div>
        <div className={"pst-b"} style={{ marginTop: 10 }}>
          {OPTS.map(([id, n]) => (<button key={id} type={"button"} aria-pressed={cur === id} onClick={() => apply(id)}>{n}</button>))}
        </div>
        <p>{"לוחצים על כפתור, הטלפון קופץ לתחילת הסקשן, ואז גוללים בתוך הטלפון כדי לראות את הסרטון מטפס."}</p>
      </div>
    </div>
  );
}
