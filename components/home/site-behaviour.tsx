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

// Starts the page's behaviour once, in the browser.
export function SiteBehaviour() {
  useEffect(() => {
    if (started) return;
    started = true;
    const mode = new URLSearchParams(window.location.search).get("cards");
    if (mode === "tilt" || mode === "curve") document.body.dataset.cards = mode;
    // Phones: the treatment cards are the rounded 4:5 cards at the Hims size (data-mc="6" in lib/body-attrs.json).
    // ?mc=0 shows the earlier wide cards, ?mc=1..4 the capsule layouts that were tried.
    const mc = new URLSearchParams(window.location.search).get("mc");
    if (mc === "0") delete document.body.dataset.mc;
    else if (mc && /^[1-6]$/.test(mc)) document.body.dataset.mc = mc;
    // preview only: ?hp=1..4 moves the phone cover photo
    const hp = new URLSearchParams(window.location.search).get("hp");
    if (hp && /^[1-4]$/.test(hp)) document.body.dataset.hp = hp;
    smoothScroll();
    restOffscreen();
    initHome();
    // the photos come first; films start once the page itself has loaded
    if (document.readyState === "complete") films();
    else window.addEventListener("load", films, { once: true });
  }, []);
  return null;
}
