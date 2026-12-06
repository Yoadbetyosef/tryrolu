"use client";
import { useEffect, useRef, useState } from "react";

// Preview tool: the home page in a phone frame, with the choices beside it in plain view (nothing to find inside the phone).
// This round (5 Dec): one size per type role across the site, on phones.
const ROLES: [string, string, string][] = [["k1", "כותרת", ".bs-h"], ["k2", "תת כותרת / שם מוצר", ".pk-n"], ["k3", "טקסט", ".bs-p"], ["k4", "תגיות", ".bs-tag"], ["k5", "מונו", ".mh-k"], ["k6", "כפתור (CTA)", ".pill"], ["k7", "אותיות קטנות", ".pk-fn"]];
const REC: Record<string, number> = { k1: 1, k2: 1, k3: 1.1, k4: 1, k5: 1.1, k6: 1, k7: 1.2 }; // the recommended set for phones
const PRESETS: [string, string, number | null][] = [["rec", "מומלץ", 1], ["off", "כמו היום", null], ["1", "אחיד", 1], ["0.92", "אחיד, קטן", 0.92], ["1.12", "אחיד, גדול", 1.12]];

export function PhoneStudio() {
  const fr = useRef<HTMLIFrameElement>(null);
  const [pre, setPre] = useState("rec");
  const [kv, setKv] = useState<Record<string, number>>({ ...REC });
  const [px, setPx] = useState<Record<string, string>>({});
  const measure = () => window.setTimeout(() => {
    const d = fr.current?.contentDocument; const w = fr.current?.contentWindow;
    if (!d || !w) return;
    setPx(Object.fromEntries(ROLES.map((r) => { const el = d.querySelector<HTMLElement>(r[2]); return [r[0], el ? parseFloat(w.getComputedStyle(el).fontSize).toFixed(1) : ""]; })));
  }, 80);
  const one = (k: string, v: number) => { setKv((o) => ({ ...o, [k]: v })); fr.current?.contentDocument?.documentElement.style.setProperty("--" + k, String(v)); measure(); };
  const all = (id: string, v: number | null) => {
    setPre(id);
    const d = fr.current?.contentDocument;
    if (!d) return;
    if (v === null) delete d.documentElement.dataset.ty; else d.documentElement.dataset.ty = "1";
    const val = (k: string) => (v === null ? 1 : id === "rec" ? REC[k] : v);
    ROLES.forEach((r) => { d.documentElement.style.setProperty("--" + r[0], String(val(r[0]))); });
    setKv(Object.fromEntries(ROLES.map((r) => [r[0], val(r[0])])));
    measure();
  };
  const ready = () => {
    const d = fr.current?.contentDocument;
    const w = fr.current?.contentWindow;
    if (!d || !w) return;
    d.querySelectorAll<HTMLImageElement>(".fs img,.gl img,.wl img").forEach((i) => { i.loading = "eager"; });
    d.documentElement.dataset.ty = "1";
    ROLES.forEach((r) => { d.documentElement.style.setProperty("--" + r[0], String(REC[r[0]])); });
    measure();
  };
  // the frame may finish loading before this component is live, so look for it as well as listening for it
  useEffect(() => {
    const t = window.setInterval(() => {
      const d = fr.current?.contentDocument;
      if (d && d.readyState === "complete" && d.querySelector(".bs-h")) { window.clearInterval(t); ready(); }
    }, 300);
    return () => window.clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <div className={"phs"}>
      <div className={"phs-f"}>
        <iframe ref={fr} src={"/"} title={"Rolu on a phone"} onLoad={ready} />
      </div>
      <div className={"pst phs-p"}>
        <div className={"pst-h"}><span>{"גודל הכתב בטלפון"}</span></div>
        <div className={"pst-b"} style={{ marginTop: 10 }}>
          {PRESETS.map(([id, n, v]) => (<button key={id} type={"button"} aria-pressed={pre === id} onClick={() => all(id, v)}>{n}</button>))}
        </div>
        <h6>{"כל סוג כתב בנפרד"}</h6>
        {ROLES.map((r) => (
          <label key={r[0]} style={{ gridTemplateColumns: "104px 1fr 62px" }}>{r[1]}<input type={"range"} min={0.6} max={1.8} step={0.01} value={kv[r[0]]} disabled={pre === "off"} onChange={(e) => one(r[0], Number(e.target.value))} /><output>{(px[r[0]] || "") + " · " + kv[r[0]].toFixed(2)}</output></label>
        ))}
        <p>{"כל סוג כתב מקבל גודל אחד בכל האתר. המספר הוא הגודל בפיקסלים בטלפון. גוללים בתוך הטלפון כדי לראות את כל הסקשנים."}</p>
      </div>
    </div>
  );
}
