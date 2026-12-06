"use client";
import { useMemo, useState } from "react";

// Hair regrowth block (preview, 6 Dec 2026). Three designs on one set of parts, chosen by html[data-hr="1|2|3"]:
// 1 growing ring (the brand's ring of dots, filled month by month) · 2 strand field (fine lines that thicken with the months)
// · 3 spec sheet (the treatments as a clean table). No photographs. Words and treatments are working copy until he confirms them.
type Who = "her" | "him";
const STAGES: [number, string, string][] = [
  [0, "Start", "An online visit. A prescription, if it's right for you."],
  [2, "Month 2", "Shedding starts to slow."],
  [4, "Month 4", "First new growth."],
  [6, "Month 6", "Thicker, fuller hair."],
];
const ITEMS: Record<Who, [string, string, string][]> = {
  her: [["Oral Minoxidil", "Tablet", "Daily"], ["Topical Minoxidil", "Solution", "Daily"]],
  him: [["Finasteride", "Tablet", "Daily"], ["Oral Minoxidil", "Tablet", "Daily"], ["Finasteride + Minoxidil", "Topical spray", "Daily"]],
};
// the same strands every time (no flicker between renders)
function strands(n: number) {
  let s = 7;
  const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  return Array.from({ length: n }, (_, i) => ({ x: 8 + r() * 984, len: 0.45 + r() * 0.55, sway: (r() - 0.5) * 46, rank: r(), i }));
}

export function Hair() {
  const [who, setWho] = useState<Who>("her");
  const [m, setM] = useState(4);
  const all = useMemo(() => strands(420), []);
  const stage = [...STAGES].reverse().find((s) => m >= s[0]) || STAGES[0];
  const shown = 0.34 + (m / 6) * 0.66; // share of strands on show
  return (
    <section className={"hr"} id={"hair"} data-who={who}>
      <div className={"hr-in"}>
        <div className={"hr-t"}>
          <span className={"bs-tag"}>{"hair regrowth"}</span>
          <h2 className={"hr-h"}>{"Grow back more of "}<em>{"you"}</em>{"."}</h2>
          <p className={"hr-p"}>{"Prescription hair regrowth, for her and for him."}</p>
          <div className={"hr-ch"} role={"tablist"}>
            {(["her", "him"] as Who[]).map((w) => (
              <button key={w} type={"button"} role={"tab"} aria-selected={who === w} className={who === w ? "on" : ""} onClick={() => setWho(w)}>{"for " + w}</button>
            ))}
          </div>
          <a className={"pill"} href={"https://tryrolu.com/intake"}>{"Get started"}</a>
        </div>

        <div className={"hr-v"}>
          {/* 1 · the growing ring */}
          <div className={"hr-ring"}>
            <svg viewBox={"0 0 400 400"} aria-hidden={"true"}>
              <circle cx={200} cy={200} r={150} className={"rg"} />
              {Array.from({ length: 7 }, (_, k) => {
                const a = (-90 + (k * 360) / 7) * (Math.PI / 180);
                return <circle key={k} cx={200 + 150 * Math.cos(a)} cy={200 + 150 * Math.sin(a)} r={7 + k * 3.4} className={k <= m ? "d on" : "d"} onClick={() => setM(k)} />;
              })}
            </svg>
            <div className={"hr-mid"}><span className={"hr-k"}>{stage[1]}</span><strong className={"hr-n"}>{stage[2]}</strong></div>
          </div>
          {/* 2 · the strand field */}
          <div className={"hr-field"}>
            <svg viewBox={"0 0 1000 420"} preserveAspectRatio={"none"} aria-hidden={"true"}>
              {all.map((s) => {
                const on = s.rank < shown;
                const fresh = on && s.rank >= 0.34;
                const h = 420 * s.len * (0.5 + (m / 6) * 0.5) * (on ? 1 : 0);
                return <path key={s.i} d={`M${s.x} 420 Q ${s.x + s.sway * 0.2} ${420 - h * 0.5} ${s.x + s.sway} ${420 - h}`} className={fresh ? "st new" : "st"} style={{ opacity: on ? 1 : 0 }} />;
              })}
            </svg>
            <div className={"hr-fo"}><span className={"hr-k"}>{stage[1]}</span><strong className={"hr-n"}>{stage[2]}</strong></div>
          </div>
          {/* the month control, shared by 1 and 2 */}
          <label className={"hr-sl"}>
            <span className={"hr-k"}>{"Start"}</span>
            <input type={"range"} min={0} max={6} step={1} value={m} onChange={(e) => setM(Number(e.target.value))} aria-label={"Month"} />
            <span className={"hr-k"}>{"Month 6"}</span>
          </label>
          {/* the treatments: chips under 1 and 2, the table in 3 */}
          <ul className={"hr-pl"}>
            {ITEMS[who].map(([n, f, t]) => (
              <li key={n}><b className={"hr-pn"}>{n}</b><span className={"hr-k"}>{f}</span><span className={"hr-k"}>{t}</span><a className={"hr-go"} href={"https://tryrolu.com/intake"} aria-label={"Get started with " + n}></a></li>
            ))}
          </ul>
          <p className={"hr-fn"}>{"A typical timeline. Results vary and are not guaranteed. Prescription products require an online consultation with a licensed provider."}</p>
        </div>
      </div>
    </section>
  );
}
