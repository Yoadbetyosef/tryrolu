"use client";

import { useEffect } from "react";
import { initHome } from "@/lib/legacy/home";

let started = false;

// Starts the page's behaviour once, in the browser.
export function SiteBehaviour() {
  useEffect(() => {
    if (started) return;
    started = true;
    const mode = new URLSearchParams(window.location.search).get("cards");
    if (mode === "tilt" || mode === "curve") document.body.dataset.cards = mode;
    // React leaves `muted` off server-rendered videos, and browsers only autoplay muted ones.
    document.querySelectorAll("video").forEach((video) => {
      video.muted = true;
      video.play().catch(() => {});
    });
    initHome();
  }, []);
  return null;
}
