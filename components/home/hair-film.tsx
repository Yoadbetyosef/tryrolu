"use client";
import { useEffect, useRef } from "react";

// Hair block (preview round 2, 5 Dec 2026). Built only from the site's own parts and sizes: the same header as weight loss
// (lime tag, headline, line, black Get started), the same rounded full-width frame, the same white words on the picture.
// The header stays where it is and his film climbs over it as the page is scrolled. Three ways, chosen by html[data-hx]:
// 1 the frame simply climbs over the header · 2 it comes in narrow and opens to full width as it climbs · 3 it climbs, then holds while the words come in.
export function HairFilm() {
  const sec = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = sec.current; if (!el) return;
    const fr = el.querySelector<HTMLElement>(".hx-f"); const hold = el.querySelector<HTMLElement>(".hx-r");
    const vids = Array.from(el.querySelectorAll("video"));
    if (!fr || !hold) return;
    let raf = 0;
    const tick = () => {
      raf = 0;
      const vh = window.innerHeight; const r = hold.getBoundingClientRect();
      // a: 0 when the top of the film is at the bottom of the screen, 1 when it reaches the top
      const a = Math.min(1, Math.max(0, (vh - r.top) / vh));
      // b: 0→1 over the stretch in which the film is held (design 3)
      const b = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - vh)));
      el.style.setProperty("--a", a.toFixed(4)); el.style.setProperty("--b", b.toFixed(4));
      const near = r.top < vh * 1.2 && r.bottom > -vh * 0.2;
      vids.forEach((v) => { if (v.offsetParent === null) return; if (near) { if (v.paused) v.play().catch(() => {}); } else if (!v.paused) v.pause(); });
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(tick); };
    window.addEventListener("scroll", on, { passive: true }); window.addEventListener("resize", on); tick();
    return () => { window.removeEventListener("scroll", on); window.removeEventListener("resize", on); if (raf) cancelAnimationFrame(raf); };
  }, []);
  return (
    <section className={"hx"} id={"hair"} ref={sec}>
      <div className={"hx-t"}>
        <span className={"bs-tag"}>{"hair regrowth"}</span>
        <h2 className={"hx-h"}>{"Grow back more of "}<em>{"you"}</em>{"."}</h2>
        <p className={"hx-p"}>{"Prescription hair regrowth, for her and for him."}</p>
        <a className={"pill"} href={"https://tryrolu.com/intake"}>{"Get started"}</a>
      </div>
      <div className={"hx-r"}>
        <div className={"hx-f"}>
          <video className={"hx-d"} src={"/assets/vid/rolu-hair-film-1.mp4"} poster={"/assets/img/hair-film-poster-1.jpg"} muted loop playsInline preload={"none"} aria-hidden={"true"} />
          <video className={"hx-m"} src={"/assets/vid/rolu-hair-film-phone-1.mp4"} poster={"/assets/img/hair-film-phone-poster-1.jpg"} muted loop playsInline preload={"none"} aria-hidden={"true"} />
          <div className={"hx-w"}>
            <p className={"hx-k"}>{"Rx only · For her and for him"}</p>
            <strong className={"hx-b"}>{"More hair."}<br />{"More you."}</strong>
            <a className={"pill"} href={"https://tryrolu.com/intake"}>{"Get started"}</a>
          </div>
        </div>
      </div>
    </section>
  );
}
