"use client";
import { useEffect, useRef, useState } from "react";

// Preview tool: the home page in a phone frame, with the controls beside it in plain view (nothing to find inside the phone).
// This round (5 Dec): the hair block with the photo of the two women in pink. Sliders for the photo and the words.
const ROWS: [string, string, number, number, number, number][] = [["z", "שתיים: גודל (זום)", 0.5, 4, 0.01, 1.15], ["x", "שתיים: שמאלה / ימינה", 0, 100, 1, 45], ["y", "שתיים: למעלה / למטה", 0, 100, 1, 10], ["fh", "שתיים: גובה", 80, 220, 1, 150], ["mz", "הוא: גודל (זום)", 0.5, 4, 0.01, 1], ["mx", "הוא: שמאלה / ימינה", 0, 100, 1, 68], ["my", "הוא: למעלה / למטה", 0, 100, 1, 30], ["cz", "הכרטיס שלה: זום", 1, 6, 0.01, 2.2], ["cx", "הכרטיס שלה: שמאלה / ימינה", 0, 100, 1, 25], ["cy", "הכרטיס שלה: למעלה / למטה", 0, 100, 1, 22]];
const OPTS: [string, string][] = [["1", "1 כמו סקשן הסקס"], ["2", "2 כמו הדוגמה ששלחת"]];

export function PhoneStudio() {
  const fr = useRef<HTMLIFrameElement>(null);
  const [val, setVal] = useState<Record<string, number>>(Object.fromEntries(ROWS.map((r) => [r[0], r[5]])));
  const [words, setWords] = useState(true);
  const [cur, setCur] = useState("2");
  const design = (id: string) => { setCur(id); const r = fr.current?.contentDocument?.documentElement; if (r) r.dataset.hd = id; };
  const doc = () => fr.current?.contentDocument;
  const sec = () => doc()?.querySelector<HTMLElement>(".hd");
  const slide = (k: string, v: number) => { setVal((o) => ({ ...o, [k]: v })); sec()?.style.setProperty("--" + k, String(v)); };
  const toggle = () => { const on = !words; setWords(on); sec()?.classList.toggle("now", !on); };
  // the frame may finish loading before this component is live, so look for it rather than only listening for it
  useEffect(() => {
    const t = window.setInterval(() => {
      const d = doc(); const w = fr.current?.contentWindow;
      if (d && w && d.readyState === "complete" && d.querySelector(".hd")) {
        window.clearInterval(t);
        d.documentElement.dataset.hd = "2";
        window.setTimeout(() => { const h = d.querySelector<HTMLElement>(".hd"); if (h) w.scrollTo(0, h.getBoundingClientRect().top + w.scrollY); }, 900);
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
        <div className={"pst-b"} style={{ marginTop: 10 }}>{OPTS.map(([id, n]) => (<button key={id} type={"button"} aria-pressed={cur === id} onClick={() => design(id)}>{n}</button>))}</div>
        <div style={{ marginTop: 10 }}>
          {ROWS.map(([k, n, mn, mx, st]) => (
            <label key={k}>{n}<input type={"range"} min={mn} max={mx} step={st} value={val[k]} onChange={(e) => slide(k, Number(e.target.value))} /><output>{val[k]}</output></label>
          ))}
        </div>
        <div className={"pst-b"} style={{ marginTop: 8 }}>
          <button type={"button"} onClick={() => ROWS.forEach((r) => slide(r[0], r[5]))}>{"איפוס"}</button>
          <button type={"button"} aria-pressed={words} onClick={toggle}>{"כיתוב על התמונה"}</button>
        </div>
        <p>{"כשמצאת מה שאתה אוהב, תכתוב לי את המספרים ואקבע אותם."}</p>
      </div>
    </div>
  );
}
