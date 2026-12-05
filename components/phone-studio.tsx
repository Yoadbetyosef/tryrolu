"use client";
import { useRef, useState } from "react";

// Preview tool: the home page in a phone frame, with the choices beside it in plain view (nothing to find inside the phone).
type Group = { key: string; title: string; opts: [string, string][] };
const GROUPS: Group[] = [
  { key: "who", title: "מי בתמונה", opts: [["her", "היא"], ["him", "הוא"]] },
  { key: "tr", title: "ביטחון מתחת לתמונה", opts: [["", "כמו עכשיו באתר"], ["1", "1 שלושה שלבים"], ["2", "2 שלבים + רופא + תו"], ["3", "3 ארבע נקודות + שלבים"]] },
  { key: "hm", title: "הכתב אצל הגבר", opts: [["", "על התמונה (כמו עכשיו)"], ["1", "מעל התמונה, על האפור"]] },
];

export function PhoneStudio() {
  const fr = useRef<HTMLIFrameElement>(null);
  const [st, setSt] = useState<Record<string, string>>({ who: "her", tr: "", hm: "" });
  const pick = (key: string, id: string) => {
    const next = { ...st, [key]: id };
    setSt(next);
    const d = fr.current?.contentDocument;
    const w = fr.current?.contentWindow;
    if (!d || !w) return;
    if (key === "who") d.querySelector<HTMLElement>(".ch-b." + id)?.click();
    else if (id) d.documentElement.dataset[key] = id;
    else delete d.documentElement.dataset[key];
    // bring the part that changed into view
    const sel = key === "tr" ? ".fs-w" : key === "hm" && id ? ".bs-h" : ".fs";
    if (key === "hm" && next.who !== "him") { d.querySelector<HTMLElement>(".ch-b.him")?.click(); next.who = "him"; setSt({ ...next }); }
    const onGrey = sel !== ".fs";
    const t = d.querySelector<HTMLElement>(sel);
    if (t) w.scrollTo({ top: t.getBoundingClientRect().top + w.scrollY - (onGrey ? 90 : 60), behavior: "smooth" });
  };
  const ready = () => {
    const d = fr.current?.contentDocument;
    const w = fr.current?.contentWindow;
    if (!d || !w) return;
    d.querySelectorAll<HTMLImageElement>(".fs img,.gl img").forEach((i) => { i.loading = "eager"; });
    window.setTimeout(() => { const t = d.querySelector<HTMLElement>(".fs"); if (t) w.scrollTo(0, t.getBoundingClientRect().top + w.scrollY - 60); }, 900);
  };
  return (
    <div className={"phs"}>
      <div className={"phs-f"}>
        <iframe ref={fr} src={"/"} title={"Rolu on a phone"} onLoad={ready} />
      </div>
      <div className={"pst phs-p"}>
        <div className={"pst-h"}><span>{"אפשרויות לטלפון"}</span></div>
        {GROUPS.map((g) => (
          <div key={g.key}>
            <h6>{g.title}</h6>
            <div className={"pst-b"}>
              {g.opts.map(([id, n]) => (
                <button key={id} type={"button"} aria-pressed={st[g.key] === id} onClick={() => pick(g.key, id)}>{n}</button>
              ))}
            </div>
          </div>
        ))}
        <p>{"לוחצים על כפתור והטלפון משמאל מתעדכן. אפשר גם לגלול בתוך הטלפון."}</p>
      </div>
    </div>
  );
}
