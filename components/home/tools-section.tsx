"use client";

import * as React from "react";
import { NEXT_SECTION_HTML } from "@/lib/next-section-html";

// After the treatment cards: the GLP-1 block (Split layout) running into the Sky-gradient block
// with three ice cards — BMI check, the vial film, and the "you could lose" estimate.
// Layout switches kept for later: data-m (phone: 1 stack · 2 photo first + swipe · 3 big type).

function note(b: number) {
  return b < 18.5
    ? "Below the healthy range. A licensed provider can help you understand why."
    : b < 25
      ? "Within the healthy range."
      : b < 30
        ? "Above the recommended range. See which options may fit you."
        : "In a range where extra support may help. See which options may fit you.";
}

export function ToolsSection() {
  const root = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const el = root.current;
    if (!el) return;
    document.body.dataset.secbg = "sky";
    const $ = <T extends HTMLElement>(id: string) => el.querySelector<T>("#" + id)!;
    const ac = new AbortController();
    const on = { signal: ac.signal };

    const lb = $<HTMLInputElement>("lb");
    lb.addEventListener("input", () => { lb.value = lb.value.replace(/[^0-9.]/g, ""); }, on);

    $<HTMLFormElement>("bmi").addEventListener("submit", (e) => {
      e.preventDefault();
      const t = +$<HTMLSelectElement>("ft").value * 12 + (+$<HTMLSelectElement>("in").value || 0);
      const w = +lb.value;
      if (!(t > 0) || !(w > 0)) { $("bmiErr").hidden = false; return; }
      const b = Math.round((703 * w) / (t * t) * 10) / 10;
      $("bmiErr").hidden = true;
      $("bmiNum").textContent = String(b);
      $("bmiNote").textContent = note(b);
      $("bmiNote").hidden = false;
      $("bmiGo").hidden = false;
      $("bmiBtn").textContent = "Calculate again";
    }, on);

    const bars = $("bars");
    bars.textContent = "";
    for (let k = 0; k < 72; k++) {
      const b = document.createElement("b");
      if (k % 3 === 0) b.className = "tall";
      bars.appendChild(b);
    }
    const range = $<HTMLInputElement>("range");
    const upd = () => {
      const w = +range.value;
      $("wNum").textContent = String(w);
      $("loseNum").textContent = String(Math.round(w * 0.15));
      bars.style.transform = "translateX(" + (-((w - 150) / 250) * 46).toFixed(2) + "%)";
      range.style.setProperty("--p", (((w - 150) / 250) * 100).toFixed(1) + "%");
    };
    range.addEventListener("input", upd, on);
    upd();

    // curve: the product row unfolds into its arc once, when it scrolls into view
    const row = el.querySelector<HTMLElement>(".hm-row");
    let io: IntersectionObserver | undefined;
    if (row) {
      io = new IntersectionObserver((es) => {
        if (es.some((e) => e.isIntersecting)) { row.classList.add("in"); io?.disconnect(); }
      }, { threshold: 0.35 });
      io.observe(row);
    }

    return () => { ac.abort(); io?.disconnect(); };
  }, []);

  return (
    <>
      <div ref={root} className="ns" data-m="2" dangerouslySetInnerHTML={{ __html: NEXT_SECTION_HTML }} />
      <LifeSwitch />
    </>
  );
}

// Preview-only switch for the Tirzepatide Tablets photo swap. Not for the live site.
function LifeSwitch() {
  const [c, setC] = React.useState("a");
  React.useEffect(() => {
    const row = document.querySelector<HTMLElement>(".ns .hm-row");
    if (row) row.dataset.life = c;
  }, [c]);
  return (
    <div className="lfb" role="group" aria-label="Photo swap">
      Photo
      {[["a", "Whole card"], ["b", "Picture only"], ["0", "Off"]].map(([id, label]) => (
        <button key={id} type="button" aria-pressed={c === id} onClick={() => setC(id)}>{label}</button>
      ))}
    </div>
  );
}
