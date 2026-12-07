"use client";
import { useEffect, useRef, useState } from "react";

// Hair block (preview, 5 Dec 2026): his photos of the two women in pink and of the man on the sky, in a light section.
// Site parts and sizes only. Designs by html[data-hd]:
// 1 like the sex block: header in the middle, her / him choice in the oval, one full-width rounded frame whose photo changes with the choice
// 2 like the reference he sent: words at the left with two buttons, the women large at the right on the section's own light grey, two wide cards below (her / him)
// The photos are his own files, whole and untouched; size and position are CSS variables on .hd, set from the preview's sliders.
// The three hair products, as the site's own product cards (working names and wording until the pharmacy list is confirmed).
const PRODUCTS: [string, boolean, string, string, string][] = [
  ["pill-grow-green-1.webp", true, "Rolu Grow", "Finasteride + Minoxidil", "One daily tablet made to help slow hair loss and regrow thicker, fuller hair."],
  ["pill-finasteride-orange-1.webp", false, "Finasteride", "Finasteride", "A daily tablet to help slow hair loss."],
  ["pill-minoxidil-white-1.webp", false, "Oral Minoxidil", "Minoxidil", "A daily tablet to help regrow thicker, fuller hair."],
];
function Cards({ cls }: { cls: string }) {
  return (
    <div className={cls}>
        {PRODUCTS.map(([img, best, name, inside, text]) => (
          <article className={"pk-c"} key={name}>
            <span className={"pk-ph"}><img src={"/assets/img/" + img} alt={""} loading={"lazy"} /></span>
            <span className={"pk-tags"}>{best ? <i className={"hd-bs"}>{"Best seller"}</i> : null}<i>{"Rx"}</i><i>{"Daily"}</i></span>
            <h3 className={"pk-n"}>{name}</h3>
            <p className={"pk-i"}>{inside}</p>
            <p className={"pk-d"}>{text}</p>
            <a className={"pill"} href={"https://tryrolu.com/intake"}>{"Get started"}</a>
          </article>
        ))}
      </div>
  );
}
export function HairDuo() {
  const [who, setWho] = useState<"her" | "him">("her");
  // phones: the man comes first
  useEffect(() => { if (window.matchMedia("(max-width: 760px)").matches) setWho("him"); }, []);
  // phones: the cards swipe one at a time, centred; the dots under them show which one is in view and can be tapped
  const sec = useRef<HTMLElement>(null);
  const [cur, setCur] = useState(0);
  const row = () => sec.current?.querySelector<HTMLElement>(".hd-g.gl1") ?? null;
  useEffect(() => {
    const r = row(); if (!r) return;
    const on = () => { const c = Array.from(r.children) as HTMLElement[]; const mid = r.scrollLeft + r.clientWidth / 2; let b = 0, d = 1e9; c.forEach((e, i) => { const x = Math.abs(e.offsetLeft + e.offsetWidth / 2 - mid); if (x < d) { d = x; b = i; } }); setCur(b); };
    r.addEventListener("scroll", on, { passive: true }); return () => r.removeEventListener("scroll", on);
  }, []);
  const goTo = (i: number) => { const r = row(); if (!r) return; const e = r.children[i] as HTMLElement; r.scrollTo({ left: e.offsetLeft + e.offsetWidth / 2 - r.clientWidth / 2, behavior: "smooth" }); };
  return (
    <section ref={sec} className={"hd"} id={"hair"} data-who={who}>
      <div className={"hd-t"}>
        <span className={"bs-tag"}>{"hair regrowth"}</span>
        <h2 className={"hd-h"}>{"Grow back more of "}<em>{"you"}</em>{"."}</h2>
        <p className={"hd-p"}>{"Prescription hair regrowth, for her and for him."}</p>
        <div className={"hd-ch"} role={"tablist"}>
          {(["her", "him"] as const).map((w) => (<button key={w} type={"button"} role={"tab"} aria-selected={who === w} className={who === w ? "on" : ""} onClick={() => setWho(w)}>{"for " + w}</button>))}
        </div>
        <a className={"pill one"} href={"https://tryrolu.com/intake"}>{"Get started"}</a>
        <div className={"hd-bt"}>
          <a className={"pill"} href={"https://tryrolu.com/intake"}>{"For women"}</a>
          <a className={"pill"} href={"https://tryrolu.com/intake"}>{"For men"}</a>
        </div>
      </div>
      <div className={"hd-f"}>
        <div className={"hd-pi"}>
          <picture><source media={"(max-width: 760px)"} srcSet={"/assets/img/hair-duo-tall-1.webp"} /><img className={"w"} src={"/assets/img/hair-duo-3.webp"} alt={"Two women on a soft sky-blue background, one with long curls blown by a red hair dryer, the other laughing in sunglasses"} loading={"lazy"} decoding={"async"} /></picture>
          <picture><source media={"(max-width: 760px)"} srcSet={"/assets/img/hair-him-sky-tall-1.webp"} /><img className={"m"} src={"/assets/img/hair-him-sky-3.webp"} alt={"A man with curly hair laughing, a yellow Rolu tablet between his teeth"} loading={"lazy"} decoding={"async"} /></picture>
          <span className={"hd-mx"} aria-hidden={"true"}></span><span className={"hd-ex w"} aria-hidden={"true"}></span><span className={"hd-ex m"} aria-hidden={"true"}></span>
        </div>
        <div className={"hd-w"}>
          <p className={"hd-k"}>{"Rx only · For her and for him"}</p>
          <strong className={"hd-b"}>{"More hair."}<br />{"More you."}</strong>
        </div>
        <Cards cls={"hd-g gl1"} />
        <div className={"hd-dt"} role={"tablist"} aria-label={"Products"}>{PRODUCTS.map((p, i) => (<button key={p[2]} type={"button"} role={"tab"} aria-label={p[2]} aria-selected={cur === i} className={cur === i ? "on" : ""} onClick={() => goTo(i)} />))}</div>
      </div>
      <div className={"hd-c"}>
        <a className={"hd-cd w"} href={"https://tryrolu.com/intake"}><img src={"/assets/img/hair-duo-3.webp"} alt={""} loading={"lazy"} decoding={"async"} /><span className={"hd-cl"}><i className={"hd-k"}>{"Hair regrowth"}</i><b className={"hd-cn"}>{"For her"}</b></span><span className={"hd-go"} aria-hidden={"true"}></span></a>
        <a className={"hd-cd m"} href={"https://tryrolu.com/intake"}><img src={"/assets/img/hair-him-sky-3.webp"} alt={""} loading={"lazy"} decoding={"async"} /><span className={"hd-cl"}><i className={"hd-k"}>{"Hair regrowth"}</i><b className={"hd-cn"}>{"For him"}</b></span><span className={"hd-go"} aria-hidden={"true"}></span></a>
      </div>
      <Cards cls={"hd-g lo"} />
    </section>
  );
}
