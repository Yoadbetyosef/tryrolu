"use client";
import { useEffect, useRef, useState } from "react";

// Preview tool: the home page in a phone frame, with the choices beside it in plain view (nothing to find inside the phone).
// This round (5 Dec): the hair block with his photo in a pill. Designs, mirror image, and sliders for the photo.
const OPTS: [string, string][] = [["1", "1 גלולה רחבה"], ["2", "2 שתי גלולות, מראה"], ["3", "3 גלולה עומדת"], ["4", "4 קפסולה בשני צבעים"]];
const ROWS: [string, string, number, number, number, number][] = [["z", "גודל (זום)", 1, 3, 0.01, 1], ["x", "שמאלה / ימינה", 0, 100, 1, 62], ["y", "למעלה / למטה", 0, 100, 1, 35], ["s", "גודל הגלולה", 0.6, 1.25, 0.01, 1]];

export function PhoneStudio() {
  const fr = useRef<HTMLIFrameElement>(null);
  const [cur, setCur] = useState("1");
  const [mir, setMir] = useState("");
  const [val, setVal] = useState<Record<string, number>>(Object.fromEntries(ROWS.map((r) => [r[0], r[5]])));
  const doc = () => fr.current?.contentDocument;
  const toTop = () => { const d = doc(); const w = fr.current?.contentWindow; const h = d?.querySelector<HTMLElement>(".hp"); if (h && w) w.scrollTo(0, h.getBoundingClientRect().top + w.scrollY); };
  const design = (id: string) => { setCur(id); const r = doc()?.documentElement; if (r) r.dataset.hp = id; window.setTimeout(toTop, 60); };
  const mirror = (id: string) => { setMir(id); const r = doc()?.documentElement; if (r) { if (id) r.dataset.hpm = id; else delete r.dataset.hpm; } };
  const slide = (k: string, v: number) => { setVal((o) => ({ ...o, [k]: v })); doc()?.querySelector<HTMLElement>(".hp")?.style.setProperty("--" + k, String(v)); };
  // the frame may finish loading before this component is live, so look for it rather than only listening for it
  useEffect(() => {
    const t = window.setInterval(() => {
      const d = doc();
      if (d && d.readyState === "complete" && d.querySelector(".hp")) { window.clearInterval(t); d.documentElement.dataset.hp = "1"; window.setTimeout(toTop, 900); }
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
        <div className={"pst-h"}><span>{"הגלולה עם התמונה שלו, בטלפון"}</span></div>
        <div className={"pst-b"} style={{ marginTop: 10 }}>
          {OPTS.map(([id, n]) => (<button key={id} type={"button"} aria-pressed={cur === id} onClick={() => design(id)}>{n}</button>))}
        </div>
        <div className={"pst-b"} style={{ margin: "8px 0" }}>
          <button type={"button"} aria-pressed={mir === ""} onClick={() => mirror("")}>{"רגיל"}</button>
          <button type={"button"} aria-pressed={mir === "1"} onClick={() => mirror("1")}>{"תמונת מראה"}</button>
        </div>
        {ROWS.map(([k, n, mn, mx, st]) => (
          <label key={k}>{n}<input type={"range"} min={mn} max={mx} step={st} value={val[k]} onChange={(e) => slide(k, Number(e.target.value))} /><output>{val[k]}</output></label>
        ))}
        <div className={"pst-b"} style={{ marginTop: 8 }}><button type={"button"} onClick={() => ROWS.forEach((r) => slide(r[0], r[5]))}>{"איפוס"}</button></div>
        <p>{"כשמצאת מה שאתה אוהב, תכתוב לי את המספרים ואקבע אותם."}</p>
      </div>
    </div>
  );
}
