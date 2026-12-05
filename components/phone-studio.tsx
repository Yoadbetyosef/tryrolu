"use client";
import { useRef, useState } from "react";

// Preview tool: the home page in a phone frame, with the choices beside it in plain view (nothing to find inside the phone).
// This round (5 Dec): her photo in the "have better sex" block on phones — size, place, frame, and room for her card.
type Group = { key: string; title: string; opts: [string, string][] };
const SL: [string, string, number, number, number, number][] = [["sz", "גודל (זום)", 1, 2.5, 0.01, 1.23], ["sx", "שמאלה / ימינה", -150, 0, 0.5, -12], ["sy", "למעלה / למטה", -300, 0, 0.5, 0], ["sh", "גובה המסגרת", 110, 300, 0.5, 230], ["gb", "הכרטיס: גובה", -20, 140, 0.2, 5.8]];
const GROUPS: Group[] = [
  { key: "sm", title: "התמונה שלה בסקשן הסקס", opts: [["1", "1 עם המשך למטה (AI)"], ["2", "2 בלי המשך"]] },
];

export function PhoneStudio() {
  const fr = useRef<HTMLIFrameElement>(null);
  const [st, setSt] = useState<Record<string, string>>({ sm: "1" });
  const [sv, setSv] = useState<Record<string, number>>(Object.fromEntries(SL.map((r) => [r[0], r[5]])));
  const slide = (k: string, v: number) => { setSv((o) => ({ ...o, [k]: v })); fr.current?.contentDocument?.querySelector<HTMLElement>(".fs")?.style.setProperty("--" + k, String(v)); };
  const pick = (key: string, id: string) => {
    setSt({ ...st, [key]: id });
    const d = fr.current?.contentDocument;
    if (!d) return;
    if (id) d.documentElement.dataset[key] = id; else delete d.documentElement.dataset[key];
    if (key === "sm") slide("sh", id === "2" ? 177.75 : 230);
  };
  const ready = () => {
    const d = fr.current?.contentDocument;
    const w = fr.current?.contentWindow;
    if (!d || !w) return;
    d.querySelectorAll<HTMLImageElement>(".fs img,.gl img").forEach((i) => { i.loading = "eager"; });
    d.documentElement.dataset.sm = "1";
    window.setTimeout(() => { const t = d.querySelector<HTMLElement>(".fs"); if (t) w.scrollTo(0, t.getBoundingClientRect().top + w.scrollY - 40); }, 900);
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
          <label key={r[0]} style={{ gridTemplateColumns: "92px 1fr 44px" }}>{r[1]}<input type={"range"} min={r[2]} max={r[3]} step={r[4]} value={sv[r[0]]} onChange={(e) => slide(r[0], Number(e.target.value))} /><output>{sv[r[0]]}</output></label>
        ))}
        <div className={"pst-b"} style={{ marginTop: 8 }}><button type={"button"} onClick={() => SL.forEach((r) => slide(r[0], r[0] === "sh" && st.sm === "2" ? 177.75 : r[5]))}>{"איפוס"}</button></div>
        <p>{"כשמגדילים, מזיזים עם שני המחוונים שמתחת. אפשר גם לגלול בתוך הטלפון."}</p>
      </div>
    </div>
  );
}
