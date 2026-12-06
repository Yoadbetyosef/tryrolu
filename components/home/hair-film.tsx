"use client";
import { useEffect, useRef } from "react";

// Hair block (preview, 5 Dec 2026): words on the page, then his film climbs over them as the page is scrolled.
// Three ways to climb, chosen by html[data-hf]: 1 a sheet that covers the page · 2 a small window that rises and opens to the full screen
// · 3 the film rises behind the words and the words turn white where it passes. The film is his own, untouched (only resized for the web).
export function HairFilm() {
  const sec = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = sec.current; if (!el) return;
    const vids = Array.from(el.querySelectorAll("video"));
    let raf = 0;
    const tick = () => {
      raf = 0;
      const r = el.getBoundingClientRect(); const vh = window.innerHeight;
      const span = r.height - vh; if (span <= 0) return;
      const p = Math.min(1, Math.max(0, -r.top / span));
      el.style.setProperty("--p", p.toFixed(4));
      const near = r.top < vh * 1.5 && r.bottom > -vh * 0.5;
      vids.forEach((v) => { if (v.offsetParent === null) return; if (near && p > 0.02) { if (v.paused) v.play().catch(() => {}); } else if (!v.paused) v.pause(); });
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(tick); };
    window.addEventListener("scroll", on, { passive: true }); window.addEventListener("resize", on); tick();
    return () => { window.removeEventListener("scroll", on); window.removeEventListener("resize", on); if (raf) cancelAnimationFrame(raf); };
  }, []);
  const words = (<h2 className={"hf-h"}>{"More hair."}<br />{"More "}<em>{"you"}</em>{"."}</h2>);
  return (
    <section className={"hf"} id={"hair"} ref={sec}>
      <div className={"hf-s"}>
        <div className={"hf-t"}>
          <span className={"bs-tag"}>{"hair regrowth"}</span>
          {words}
          <p className={"hf-p"}>{"Prescription hair regrowth, for her and for him."}</p>
          <span className={"hf-k"}>{"Scroll"}</span>
        </div>
        <div className={"hf-v"}>
          <div className={"hf-m"}>
            <video className={"hf-d"} src={"/assets/vid/rolu-hair-film-1.mp4"} poster={"/assets/img/hair-film-poster-1.jpg"} muted loop playsInline preload={"none"} aria-hidden={"true"} />
            <video className={"hf-ph"} src={"/assets/vid/rolu-hair-film-phone-1.mp4"} poster={"/assets/img/hair-film-phone-poster-1.jpg"} muted loop playsInline preload={"none"} aria-hidden={"true"} />
          </div>
          <div className={"hf-w"} aria-hidden={"true"}><span className={"bs-tag"}>{"hair regrowth"}</span>{words}<p className={"hf-p"}>{"Prescription hair regrowth, for her and for him."}</p></div>
          <div className={"hf-o"}>
            <span className={"hf-k"}>{"Rx only · For her and for him"}</span>
            <p className={"hf-oh"}>{"Your hair. Back."}</p>
            <a className={"pill"} href={"https://tryrolu.com/intake"}>{"Get started"}</a>
          </div>
        </div>
      </div>
    </section>
  );
}
