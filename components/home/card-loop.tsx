"use client";

import * as React from "react";
import { TreatmentCards } from "@/components/home/treatment-cards";
import type { CurveOptions } from "@/components/home/curved-cards";

// The real frosted-glass cards, at their own size, running in an endless loop.
// It never stops; it can be pulled left or right and carries on from there.

// Copies of the six cards laid end to end, so the loop has no gap on any screen width.
const SETS = 3;

export function CardLoop({ opt }: { opt: CurveOptions }) {
  const ref = React.useRef<HTMLDivElement>(null);
  const turned = opt.shape === "soft";

  React.useEffect(() => {
    const el = ref.current;
    const track = el?.querySelector<HTMLElement>(".loop");
    if (!el || !track) return;
    const cards = Array.from(track.children) as HTMLElement[];
    const perSet = cards.length / SETS;

    let off = 0; // how far the row has run, in pixels
    let last = performance.now();
    let down = false;
    let dragged = false;
    let startX = 0;
    let lastX = 0;
    let lastT = 0;
    let glide = 0; // pixels per millisecond left over from a pull
    let frame = 0;

    const pitch = () => (cards.length > 1 ? cards[1].offsetLeft - cards[0].offsetLeft : 300);

    const tick = (now: number) => {
      const dt = Math.min(64, now - last);
      last = now;
      const step = pitch();
      const lap = step * perSet;
      if (!down) {
        off += (step / opt.speed) * (dt / 1000);
        if (Math.abs(glide) > 0.02) {
          off += glide * dt;
          glide *= Math.pow(0.94, dt / 16);
        }
      }
      off = ((off % lap) + lap) % lap;
      track.style.transform = `translate3d(${(-off).toFixed(2)}px,0,0)`;

      const width = el.clientWidth;
      let best: HTMLElement | null = null;
      let near = Infinity;
      for (const card of cards) {
        const x = card.offsetLeft + card.offsetWidth / 2 - off - width / 2;
        if (turned) {
          // A slight turn toward the middle. The cards keep their size.
          const radius = width * 1.5;
          card.style.setProperty("--ry", `${(-(x / radius) * (180 / Math.PI)).toFixed(3)}deg`);
          card.style.setProperty("--tz", `${((x * x) / (radius * 6)).toFixed(1)}px`);
        }
        const d = Math.abs(x);
        if (d < near) {
          near = d;
          best = card;
        }
      }
      for (const card of cards) card.classList.toggle("on", opt.yellow === "centre" && card === best);
      frame = requestAnimationFrame(tick);
    };
    if (!turned) for (const card of cards) { card.style.removeProperty("--ry"); card.style.removeProperty("--tz"); }
    frame = requestAnimationFrame(tick);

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
      if (!dragged && Math.abs(e.clientX - startX) < 6) return;
      if (!dragged) {
        dragged = true;
        el.classList.add("dragging");
        el.setPointerCapture?.(e.pointerId);
      }
      const dx = e.clientX - lastX;
      off -= dx; // the row follows the hand
      glide = -dx / Math.max(1, e.timeStamp - lastT);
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
    const onClick = (e: MouseEvent) => {
      if (dragged) {
        e.preventDefault();
        e.stopPropagation();
        dragged = false;
      }
    };
    const onDragStart = (e: DragEvent) => e.preventDefault();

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
    };
  }, [opt.speed, opt.yellow, turned]);

  return (
    <div ref={ref} className="lp">
      <div className="rowc loop">
        {Array.from({ length: SETS }, (_, i) => (
          <TreatmentCards key={i} />
        ))}
      </div>
    </div>
  );
}
