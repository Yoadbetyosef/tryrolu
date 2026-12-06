"use client";
import { useRef, useState } from "react";

// Preview tool: the home page in a phone frame, with the controls beside it in plain view (nothing to find inside the phone).
// This round (6 Dec): the blend on phones — headers on the gradient that runs into each photo. Buttons to jump to a block and to compare.
const GO: [string, string][] = [["#sex", "סקס"], ["#wl", "הרזיה"], ["#hair", "שיער"]];
const GB: [string, string][] = [["2", "גרדיאנט + פחות כיתוב"], ["1", "גרדיאנט, עם הכיתוב על התמונה"], ["", "כמו שהיה (אפור)"]];
const GG: [string, string][] = [["w", "לבן"], ["", "אפור"], ["c", "קרם"]];
const PD: [string, string][] = [["0", "כמו היום"], ["1", "1 טבעת קרח"], ["2", "2 קרוסלה"], ["3", "3 סורק"], ["4", "4 בסיס + שבבים"], ["5", "5 בועות"]];

export function PhoneStudio() {
  const fr = useRef<HTMLIFrameElement>(null);
  const [gb, setGb] = useState("2");
  const [gg, setGg] = useState("w");
  const [pd, setPd] = useState("1");
  const [au, setAu] = useState(false);
  const pdGo = (d: string, a: boolean) => { const w = fr.current?.contentWindow as (Window & { roluPd?: (d: string, p: string, a: boolean) => void }) | null; w?.roluPd?.(d, "c", a); };
  const root = () => fr.current?.contentDocument?.documentElement;
  const put = (k: "gb" | "gg", v: string) => { const r = root(); if (r) { if (v) r.dataset[k] = v; else delete r.dataset[k]; fr.current?.contentWindow?.dispatchEvent(new Event("resize")); } };
  const go = (sel: string) => { const w = fr.current?.contentWindow, e = fr.current?.contentDocument?.querySelector(sel); if (w && e) w.scrollTo(0, e.getBoundingClientRect().top + w.scrollY - 20); };
  return (
    <div className={"phs"}>
      <div className={"phs-f"}>
        <iframe ref={fr} src={"/?pd=1"} title={"Rolu on a phone"} />
      </div>
      <div className={"pst phs-p"}>
        <div className={"pst-h"}><span>{"הסקשנים בטלפון"}</span></div>
        <h6>{"קפוץ לסקשן"}</h6>
        <div className={"pst-b"}>{GO.map(([s, n]) => (<button key={s} type={"button"} onClick={() => go(s)}>{n}</button>))}</div>
        <h6>{"איך המוצרים מוצגים על התמונה"}</h6>
        <div className={"pst-b"}>{PD.map(([id, n]) => (<button key={id} type={"button"} aria-pressed={pd === id} onClick={() => { setPd(id); pdGo(id, au); }}>{n}</button>))}<button type={"button"} aria-pressed={au} onClick={() => { setAu(!au); pdGo(pd, !au); }}>{"החלפה אוטומטית"}</button></div>
        <h6>{"כותרת הסקשן"}</h6>
        <div className={"pst-b"}>{GB.map(([id, n]) => (<button key={id} type={"button"} aria-pressed={gb === id} onClick={() => { setGb(id); put("gb", id); }}>{n}</button>))}</div>
        <h6>{"צבע הרווח בין הסקשנים"}</h6>
        <div className={"pst-b"}>{GG.map(([id, n]) => (<button key={id} type={"button"} aria-pressed={gg === id} onClick={() => { setGg(id); put("gg", id); }}>{n}</button>))}</div>
        <p>{"בתוך הטלפון אפשר לגלול וללחוץ על for her / for him כרגיל."}</p>
      </div>
    </div>
  );
}
