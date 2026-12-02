"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { initHome } from "@/lib/legacy/home";

let started = false;

declare global {
  interface Window { roluLenis?: Lenis }
}

// Smooth scrolling, set up exactly as on the Heal'o site: the page glides to where the wheel sends it and
// every scroll-linked piece moves in the same frame. Computers only; phones keep their own native scroll.
function smoothScroll() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || matchMedia("(max-width:700px)").matches) return;
  const l = (window.roluLenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9, anchors: true, autoRaf: false }));
  let busy = false;
  l.on("scroll", () => {
    if (busy || l.isScrolling !== "smooth") return;
    busy = true;
    try { window.dispatchEvent(new Event("scroll")); } finally { busy = false; }
  });
  requestAnimationFrame(function raf(t) { l.raf(t); requestAnimationFrame(raf); });
  // A sideways swipe over a card row belongs to that row: keep it away from the page's smooth scroll,
  // which would otherwise swallow it and nudge the page up and down instead.
  document.querySelectorAll<HTMLElement>(".rowc, .hm-row, .tl-grid").forEach((row) => {
    row.addEventListener("wheel", (e) => {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) e.stopPropagation();
    }, { passive: true });
  });
}

// Films only download and play while they are on screen, and pick up again when the tab comes back.
function films() {
  const all = Array.from(document.querySelectorAll("video"));
  const seen = new Set<HTMLVideoElement>();
  const play = (v: HTMLVideoElement) => { v.muted = true; v.play().catch(() => {}); };
  const io = new IntersectionObserver((es) => {
    es.forEach((e) => {
      const v = e.target as HTMLVideoElement;
      if (e.isIntersecting) { seen.add(v); play(v); } else { seen.delete(v); v.pause(); }
    });
  }, { rootMargin: "200px 0px" });
  // React leaves `muted` off server-rendered videos, and browsers only autoplay muted ones.
  all.forEach((v) => { v.muted = true; io.observe(v); });
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) seen.forEach(play);
  });
}

// Endless animations (the blinking note, the photo swap in the product row) rest while their section is off screen.
function restOffscreen() {
  const io = new IntersectionObserver((es) => {
    es.forEach((e) => e.target.classList.toggle("off", !e.isIntersecting));
  });
  document.querySelectorAll(".hero, .hm-row").forEach((el) => io.observe(el));
}

// Phones, option 5 (?mc=5): the treatment cards as a looping carousel. One card faces you, its neighbours are turned in
// at the sides; it moves on by itself while on screen, and a swipe moves one card.
function coverflow() {
  if (document.body.dataset.mc !== "5" || !matchMedia("(max-width:760px)").matches) return;
  const row = document.getElementById("rowc");
  if (!row) return;
  const cards = Array.from(row.children) as HTMLElement[];
  const n = cards.length;
  let idx = 0, seen = false, last = 0;
  const place = () => {
    cards.forEach((c, i) => {
      let o = (((i - idx) % n) + n) % n;
      if (o > n / 2) o -= n;
      c.style.setProperty("--o", String(o));
      c.style.setProperty("--vis", Math.abs(o) <= 2 ? "1" : "0");
      c.style.zIndex = String(10 - Math.abs(o));
      c.classList.toggle("cf-on", o === 0);
      c.classList.toggle("on", o === 0); // the yellow sign follows the middle card
    });
  };
  let sx = 0, sy = 0, dx = 0, axis = 0;
  const stop = (e: Event) => e.stopPropagation(); // keep the older swipe code out of this layout
  row.addEventListener("touchstart", (e) => {
    stop(e);
    const t = e.touches[0];
    sx = t.clientX; sy = t.clientY; dx = 0; axis = 0;
  }, { capture: true, passive: true });
  row.addEventListener("touchmove", (e) => {
    stop(e);
    const t = e.touches[0], x = t.clientX - sx, y = t.clientY - sy;
    if (!axis) { if (Math.abs(x) < 7 && Math.abs(y) < 7) return; axis = Math.abs(x) > Math.abs(y) ? 1 : 2; }
    if (axis !== 1) return;
    dx = x;
    row.classList.add("cfdrag");
    row.style.setProperty("--dr", (dx / (innerWidth * 0.61)).toFixed(3));
  }, { capture: true, passive: true });
  const end = (e: Event) => {
    stop(e);
    row.classList.remove("cfdrag");
    row.style.setProperty("--dr", "0");
    if (axis === 1 && Math.abs(dx) > 36) { idx = (idx + (dx < 0 ? 1 : -1) + n) % n; place(); }
    last = Date.now();
    axis = 0;
  };
  row.addEventListener("touchend", end, { capture: true, passive: true });
  row.addEventListener("touchcancel", end, { capture: true, passive: true });
  place();
  new IntersectionObserver((es) => { seen = es[0].isIntersecting; }, { threshold: 0.4 }).observe(row);
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    setInterval(() => {
      if (!seen || document.hidden || axis || Date.now() - last < 3500) return;
      idx = (idx + 1) % n;
      place();
    }, 2600);
  }
}

// Starts the page's behaviour once, in the browser.
export function SiteBehaviour() {
  useEffect(() => {
    if (started) return;
    started = true;
    const mode = new URLSearchParams(window.location.search).get("cards");
    if (mode === "tilt" || mode === "curve") document.body.dataset.cards = mode;
    // Phones: the treatment cards are capsules, two up (data-mc="1" in lib/body-attrs.json).
    // ?mc=0 shows the earlier wide 4:5 cards, ?mc=2..5 the other layouts that were tried.
    const mc = new URLSearchParams(window.location.search).get("mc");
    if (mc === "0") delete document.body.dataset.mc;
    else if (mc && /^[1-5]$/.test(mc)) document.body.dataset.mc = mc;
    smoothScroll();
    restOffscreen();
    initHome();
    coverflow();
    // the photos come first; films start once the page itself has loaded
    if (document.readyState === "complete") films();
    else window.addEventListener("load", films, { once: true });
  }, []);
  return null;
}
