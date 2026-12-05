"use client";
import { useRef, useState } from "react";

// Preview tool: the home page in a phone frame, with the choices beside it in plain view (nothing to find inside the phone).
type Group = { key: string; title: string; opts: [string, string][] };
const SL: [string, string, number, number, number, number][] = [["wz", "גודל (זום)", 1, 2.5, 0.01, 1], ["wx", "שמאלה / ימינה", 0, 100, 1, 50], ["wy", "למעלה / למטה", 0, 100, 1, 50], ["wh", "גובה המסגרת", 90, 200, 0.5, 177.78], ["wb", "כרטיסים: גובה", -40, 90, 0.2, 3.6]];
const GROUPS: Group[] = [
  { key: "wl3", title: "מה כתוב על התמונה", opts: [["1", "1 Less hunger. More you."], ["2", "2 A plan for every body."], ["3", "3 Your pace. Your plan."], ["4", "4 Lighter, on your terms."], ["", "בלי כיתוב"]] },
];

export function PhoneStudio() {
  const fr = useRef<HTMLIFrameElement>(null);
  const [st, setSt] = useState<Record<string, string>>({ wl3: "1" });
  const [sv, setSv] = useState<Record<string, number>>(Object.fromEntries(SL.map((r) => [r[0], r[5]])));
  const slide = (k: string, v: number) => { setSv((o) => ({ ...o, [k]: v })); fr.current?.contentDocument?.querySelector<HTMLElement>(".wl-f")?.style.setProperty("--" + k, String(v)); };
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
    const onGrey = false;
    const t = d.querySelector<HTMLElement>(".wl");
    if (t) w.scrollTo({ top: t.getBoundingClientRect().top + w.scrollY - (key === "sw" ? 420 : onGrey ? 90 : 60), behavior: "smooth" });
  };
  const ready = () => {
    const d = fr.current?.contentDocument;
    const w = fr.current?.contentWindow;
    if (!d || !w) return;
    d.querySelectorAll<HTMLImageElement>(".fs img,.gl img").forEach((i) => { i.loading = "eager"; });
    d.documentElement.dataset.wl3 = "1"; d.querySelectorAll<HTMLImageElement>(".wl img").forEach((i) => { i.loading = "eager"; });
    window.setTimeout(() => { const t = d.querySelector<HTMLElement>(".wl"); if (t) w.scrollTo(0, t.getBoundingClientRect().top + w.scrollY - 60); }, 900);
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
        <h6>{"התמונה שלה"}</h6>
        {SL.map((r) => (
          <label key={r[0]} style={{ gridTemplateColumns: "92px 1fr 40px" }}>{r[1]}<input type={"range"} min={r[2]} max={r[3]} step={r[4]} value={sv[r[0]]} onChange={(e) => slide(r[0], Number(e.target.value))} /><output>{sv[r[0]]}</output></label>
        ))}
        <div className={"pst-b"} style={{ marginTop: 8 }}><button type={"button"} onClick={() => SL.forEach((r) => slide(r[0], r[5]))}>{"איפוס (תמונה שלמה)"}</button></div>
        <p>{"לוחצים על כפתור והטלפון משמאל מתעדכן. אפשר גם לגלול בתוך הטלפון."}</p>
      </div>
    </div>
  );
}
