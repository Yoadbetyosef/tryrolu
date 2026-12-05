"use client";
import { useRef, useState } from "react";

// Preview tool: the home page in a phone frame, with the choices beside it in plain view (nothing to find inside the phone).
// This round (5 Dec): a more clinical look for the weight-loss cards on phones.
type Group = { key: string; title: string; opts: [string, string][] };
const GROUPS: Group[] = [
  { key: "wl5", title: "Weight loss: מראה רפואי יותר", opts: [["", "כמו היום"], ["1", "1 שורות קליניות"], ["2", "2 טבלת תווית"], ["3", "3 פס שלבים"], ["4", "4 שורות + שלבים"]] },
];

export function PhoneStudio() {
  const fr = useRef<HTMLIFrameElement>(null);
  const [st, setSt] = useState<Record<string, string>>({ wl5: "1" });
  const pick = (key: string, id: string) => {
    setSt({ ...st, [key]: id });
    const d = fr.current?.contentDocument;
    if (!d) return;
    if (id) d.documentElement.dataset[key] = id; else delete d.documentElement.dataset[key];
  };
  const ready = () => {
    const d = fr.current?.contentDocument;
    const w = fr.current?.contentWindow;
    if (!d || !w) return;
    d.querySelectorAll<HTMLImageElement>(".fs img,.gl img,.wl img").forEach((i) => { i.loading = "eager"; });
    d.documentElement.dataset.wl5 = "1";
    window.setTimeout(() => { const t = d.querySelector<HTMLElement>(".wl-f"); if (t) w.scrollTo(0, t.getBoundingClientRect().top + w.scrollY + t.offsetHeight - 760); }, 900);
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
        <p>{"לוחצים על כפתור והטלפון משמאל מתעדכן. אפשר גם לגלול בתוך הטלפון ולגרור את הכרטיסים הצידה."}</p>
      </div>
    </div>
  );
}
