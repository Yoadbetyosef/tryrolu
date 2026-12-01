"use client";

import * as React from "react";
import { TiltedGridHero } from "@/components/ui/tilted-grid-hero";

// The six treatment cards, at our own card size (4:5, the same width the
// flat row uses), running round the curve. Each tile is a link.
const INTAKE = "https://tryrolu.com/intake";

const CARDS = [
  { slug: "mens-health", label: "Men’s health" },
  { slug: "weight-loss", label: "Weight loss" },
  { slug: "testosterone", label: "Testosterone" },
  { slug: "womens-hormones", label: "Women’s hormones" },
  { slug: "peptides", label: "Peptides" },
  { slug: "longevity", label: "Longevity" },
];

// Our mark drawn as the button: the ring holds the arrow, the leaf sits on top.
function Sign() {
  return (
    <svg className="lg2" viewBox="-62 -92 150 150" aria-hidden="true">
      <circle className="rg" cx="0" cy="0" r="50" fill="none" stroke="currentColor" strokeWidth="4.5" />
      <g transform="translate(52 -58) rotate(28) scale(.95)">
        <path className="lf" d="M8.5 8.9L20.8 -26.9A22 22 0 1 0 -20.8 -26.9L-8.5 8.9A9 9 0 0 0 8.5 8.9Z" />
      </g>
      <path className="aw" d="M-18 0H18M7 -11L18 0L7 11" fill="none" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const IMAGES = CARDS.map(({ slug, label }) => ({
  src: `/assets/cards/${slug}.webp`,
  alt: label,
  href: INTAKE,
  caption: (
    <span className="cap">
      <span className="lab" aria-hidden="true">{label}</span>
      <Sign />
    </span>
  ),
}));

// The band is this many card-heights tall, so the cards at the ends have room
// to swell as they come toward you. Tile height is its share of that.
const ROOM = 2.3;
const ASPECT = 4 / 5;
const GAP = 7;

// Whole laps every tile is moved ahead by, so the row can be dragged backwards
// without running out of time. A multiple of the number of cards keeps every
// tile on the picture it would have shown anyway.
const HEAD_START = CARDS.length * 10;

export type CurveOptions = {
  /** Seconds for the row to move by one card. */
  speed: number;
  /** How hard the ends bend toward you, in degrees. */
  curve: number;
  /** How the ends disappear: a plain fade, or under frosted glass. */
  sides: "fade" | "ice";
  /** When a card's sign turns yellow: under the pointer, or whichever card is in the middle. */
  yellow: "hover" | "centre";
};

export const CURVE_DEFAULTS: CurveOptions = { speed: 5, curve: 68, sides: "fade", yellow: "centre" };

type Tracked = Animation & { roluAhead?: boolean };

export function CurvedCards() {
  const ref = React.useRef<HTMLDivElement>(null);
  const [opt, setOpt] = React.useState<CurveOptions>(CURVE_DEFAULTS);

  // The options bar (while we are choosing) talks to the row through this event.
  React.useEffect(() => {
    const onOpt = (e: Event) => setOpt((o) => ({ ...o, ...(e as CustomEvent<Partial<CurveOptions>>).detail }));
    window.addEventListener("rolu-opt", onOpt);
    return () => window.removeEventListener("rolu-opt", onOpt);
  }, []);

  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const loop = opt.speed * 1000;
    const tiles = () => Array.from(el.querySelectorAll<HTMLAnchorElement>("a"));
    const clocks = () =>
      tiles().flatMap((tile) => tile.getAnimations() as Tracked[]).filter((a) => a.effect);

    // Moves the whole row along by `ms` of its own time (negative goes back).
    const shift = (ms: number) => {
      for (const a of clocks()) a.currentTime = Number(a.currentTime ?? 0) + ms;
    };

    let down = false;
    let dragged = false;
    let lastX = 0;
    let lastT = 0;
    let startX = 0;
    let glide = 0; // row-time per frame still left over from the last drag
    let frame = 0;

    // One card's width plus the gap, on screen: dragging that far moves the row by one card.
    const pitch = () => {
      const tile = tiles()[0];
      return tile ? tile.offsetWidth + (GAP / 100) * tile.offsetHeight : 300;
    };

    const onDown = (e: PointerEvent) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      down = true;
      dragged = false;
      glide = 0;
      startX = lastX = e.clientX;
      lastT = e.timeStamp;
    };
    const onMove = (e: PointerEvent) => {
      if (!down) return;
      const dx = e.clientX - lastX;
      if (!dragged && Math.abs(e.clientX - startX) < 6) return;
      if (!dragged) {
        dragged = true;
        el.classList.add("dragging");
        el.setPointerCapture?.(e.pointerId);
      }
      // The row runs right to left, so pulling it left runs it forward.
      const ms = (-dx / pitch()) * loop;
      shift(ms);
      const dt = Math.max(1, e.timeStamp - lastT);
      glide = (ms / dt) * 16;
      lastX = e.clientX;
      lastT = e.timeStamp;
    };
    const onUp = (e: PointerEvent) => {
      if (!down) return;
      down = false;
      el.classList.remove("dragging");
      if (dragged) el.releasePointerCapture?.(e.pointerId);
      if (e.timeStamp - lastT > 80) glide = 0;
    };
    // A drag must not open the card it started on.
    const onClick = (e: MouseEvent) => {
      if (dragged) {
        e.preventDefault();
        e.stopPropagation();
        dragged = false;
      }
    };
    const onDragStart = (e: DragEvent) => e.preventDefault();

    const tick = () => {
      for (const a of clocks()) {
        if (a.roluAhead) continue;
        a.roluAhead = true;
        const total = Number(a.effect?.getComputedTiming().duration ?? 0);
        if (total > 0) a.currentTime = Number(a.currentTime ?? 0) + HEAD_START * total;
      }
      if (!down && Math.abs(glide) > 0.5) {
        shift(glide);
        glide *= 0.94;
      }
      // The card nearest the middle of the row lights its sign.
      if (opt.yellow === "centre") {
        const box = el.getBoundingClientRect();
        const mid = box.left + box.width / 2;
        let best: HTMLElement | null = null;
        let near = Infinity;
        for (const tile of tiles()) {
          if (getComputedStyle(tile).visibility === "hidden") continue;
          const r = tile.getBoundingClientRect();
          const d = Math.abs(r.left + r.width / 2 - mid);
          if (d < near) {
            near = d;
            best = tile;
          }
        }
        for (const tile of tiles()) tile.classList.toggle("on", tile === best);
      }
      // With the photo pinned behind the cards, the hero's words fade as you scroll.
      if (document.body.dataset.bg === "pin") {
        const gone = Math.min(1, window.scrollY / (window.innerHeight * 0.32));
        document.documentElement.style.setProperty("--ho", (1 - gone).toFixed(3));
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);

    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointercancel", onUp);
    el.addEventListener("click", onClick, true);
    el.addEventListener("dragstart", onDragStart);
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", onUp);
      el.removeEventListener("click", onClick, true);
      el.removeEventListener("dragstart", onDragStart);
      for (const tile of tiles()) tile.classList.remove("on");
    };
  }, [opt.speed, opt.yellow]);

  return (
    <div ref={ref} className="cv" data-sides={opt.sides}>
      <TiltedGridHero
        className="cvb"
        images={IMAGES}
        aspectRatio={ASPECT}
        tileHeight={100 / ROOM}
        axis={44}
        gap={GAP}
        curve={opt.curve}
        fade={opt.sides === "ice" ? 2 : 8}
        speed={opt.speed}
        bare
      />
    </div>
  );
}
