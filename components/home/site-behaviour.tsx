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

// The film on the first screen (the wide one on a computer, the upright one on a phone) is fetched while the opening plays,
// and starts from its very first frame the moment the opening is gone, without waiting for the rest of the page to finish loading.
function startHomeFilm() {
  const root = document.documentElement;
  const film = document.querySelector<HTMLVideoElement>(innerWidth <= 760 ? ".ph-film-m" : ".ph-film");
  if (!film) return;
  film.muted = true;
  film.preload = "auto";
  try { film.load(); } catch { /* ignore */ }
  const go = () => {
    try { film.currentTime = 0; } catch { /* ignore */ }
    film.play().catch(() => {});
  };
  if (!root.classList.contains("introing")) { go(); return; }
  const mo = new MutationObserver(() => {
    if (root.classList.contains("introing")) return;
    mo.disconnect();
    go();
  });
  mo.observe(root, { attributes: true, attributeFilter: ["class"] });
}

// Films only download and play while they are on screen, and pick up again when the tab comes back.
function films() {
  const all = Array.from(document.querySelectorAll("video"));
  const seen = new Set<HTMLVideoElement>();
  // The home film waits for the yellow opening to finish and then starts from its first frame,
  // so its opening moment is never played behind the opening screen.
  const root = document.documentElement;
  const homeFilm = document.querySelector<HTMLVideoElement>(innerWidth <= 760 ? ".ph-film-m" : ".ph-film");
  const play = (v: HTMLVideoElement) => {
    if (v === homeFilm && root.classList.contains("introing")) return;
    v.muted = true;
    v.play().catch(() => {});
  };
  if (homeFilm && root.classList.contains("introing")) {
    const mo = new MutationObserver(() => {
      if (root.classList.contains("introing")) return;
      mo.disconnect();
      homeFilm.currentTime = 0;
      if (seen.has(homeFilm)) play(homeFilm);
    });
    mo.observe(root, { attributes: true, attributeFilter: ["class"] });
  }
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
  document.querySelectorAll(".hero, .hm-row, .strip").forEach((el) => io.observe(el));
}

// The top bar hides while scrolling down and returns on the first scroll up (and always near the top of the page).
function headerOnScrollUp() {
  // At the very top the bar is clear over the film. Scrolling down it stays clear and slides away (no frost on the way down).
  // Scrolling back up it returns frosted (body.scrolled), and turns clear again on reaching the top.
  const b = document.body;
  let last = window.scrollY, anchor = last;
  if (last > 8) b.classList.add("hdr-hide"); // opened part-way down the page: stay out of the way until the first scroll up
  window.addEventListener("scroll", () => {
    const y = window.scrollY;
    if (y <= 8) { b.classList.remove("hdr-hide", "scrolled"); last = anchor = y; return; }
    // direction changed: measure from here, so a few stray pixels do not flip it
    if ((y > last) !== (last > anchor) && y !== last) anchor = last;
    if (y - anchor > 24) b.classList.add("hdr-hide");
    else if (anchor - y > 12) { b.classList.remove("hdr-hide"); b.classList.add("scrolled"); }
    last = y;
  }, { passive: true });
}

// Preview only (round 25): products under the photo, or as see-through cards on it. ?pk=1|2
function pkBar() {
  const opts: [string, string][] = [["1", "1 Cards under the photo"], ["2", "2 See-through cards on the photo"]];
  const bar = document.createElement("div");
  bar.className = "hvb";
  const set = (id: string) => { document.documentElement.dataset.pk = id; Array.from(bar.children).forEach((b, k) => b.setAttribute("aria-pressed", String(opts[k][0] === id))); };
  opts.forEach(([id, n]) => { const b = document.createElement("button"); b.type = "button"; b.textContent = n; b.addEventListener("click", () => set(id)); bar.appendChild(b); });
  if (window.innerWidth <= 760) bar.style.fontSize = "8px";
  document.body.appendChild(bar);
  const m = /[?&]pk=([12])/.exec(location.search);
  set(m ? m[1] : "1");
  if (window.parent !== window) window.setTimeout(() => { const t = document.querySelector<HTMLElement>(".fs"); if (t) window.scrollTo(0, t.getBoundingClientRect().top + window.scrollY - 70); }, 700);
}

// Preview only (round 26): the clinical heading on the photo. ?md=a|b|c (0 = as live)
function mdBar() {
  const opts: [string, string][] = [["a", "A Oval + ticks"], ["b", "B See-through label"], ["c", "C Line, small oval, ticks"], ["", "As live"]];
  const bar = document.createElement("div");
  bar.className = "hvb";
  const set = (id: string) => { if (id) document.documentElement.dataset.md = id; else delete document.documentElement.dataset.md; Array.from(bar.children).forEach((b, k) => b.setAttribute("aria-pressed", String(opts[k][0] === id))); };
  opts.forEach(([id, n]) => { const b = document.createElement("button"); b.type = "button"; b.textContent = n; b.addEventListener("click", () => set(id)); bar.appendChild(b); });
  if (window.innerWidth <= 760) bar.style.fontSize = "7.5px";
  document.body.appendChild(bar);
  const m = /[?&]md=([abc0])/.exec(location.search);
  set(m && m[1] !== "0" ? m[1] : "");
  if (window.parent !== window) window.setTimeout(() => { const t = document.querySelector<HTMLElement>(".fs"); if (t) window.scrollTo(0, t.getBoundingClientRect().top + window.scrollY - 70); }, 700);
}

// Preview only: where "HSA/FSA eligible" sits. ?hs=1..4 (0 = not shown)
function hsBar() {
  const opts: [string, string][] = [["1", "1 Fourth tick"], ["2", "2 Lime tag on top"], ["3", "3 On every card"], ["4", "4 Under Get started"], ["", "None"]];
  const bar = document.createElement("div");
  bar.className = "hvb";
  const set = (id: string) => { if (id) document.documentElement.dataset.hs = id; else delete document.documentElement.dataset.hs; Array.from(bar.children).forEach((b, k) => b.setAttribute("aria-pressed", String(opts[k][0] === id))); };
  opts.forEach(([id, n]) => { const b = document.createElement("button"); b.type = "button"; b.textContent = n; b.addEventListener("click", () => set(id)); bar.appendChild(b); });
  if (window.innerWidth <= 760) bar.style.fontSize = "7px";
  document.body.appendChild(bar);
  const m = /[?&]hs=([1-4])/.exec(location.search);
  set(m ? m[1] : "");
  if (window.parent !== window) window.setTimeout(() => { const t = document.querySelector<HTMLElement>(".bs-h"); if (t) window.scrollTo(0, t.getBoundingClientRect().top + window.scrollY - 90); }, 700);
}

// Preview only: heading C on phones. ?mm=1..3 (0 = as live)
function mmBar() {
  const opts: [string, string][] = [["1", "1 Compact"], ["2", "2 Words off the photo"], ["3", "3 No zoom"], ["", "As live"]];
  const bar = document.createElement("div");
  bar.className = "hvb";
  const set = (id: string) => { if (id) document.documentElement.dataset.mm = id; else delete document.documentElement.dataset.mm; Array.from(bar.children).forEach((b, k) => b.setAttribute("aria-pressed", String(opts[k][0] === id))); };
  opts.forEach(([id, n]) => { const b = document.createElement("button"); b.type = "button"; b.textContent = n; b.addEventListener("click", () => set(id)); bar.appendChild(b); });
  bar.style.top = "auto"; bar.style.bottom = "14px"; bar.style.fontSize = "8px";
  document.body.appendChild(bar);
  const m = /[?&]mm=([1-3])/.exec(location.search);
  set(m ? m[1] : "");
}

// The rows of product cards move sideways, easily: a finger swipes them left and right (never the page up and down),
// a mouse wheel over them turns sideways until the row ends, and a mouse can simply drag them.
function cardRows() {
  document.querySelectorAll<HTMLElement>(".gl-r,.pk.him,.wl-g").forEach((row) => {
    // 6 Dec: the row no longer switches the page's smooth scroll off (that made the page stick for a moment whenever the
    // pointer was over the cards). The row takes the wheel only while it really has somewhere to go sideways; otherwise
    // the event carries on to the page's own scroll exactly as anywhere else.
    let wt = 0;
    row.addEventListener("wheel", (e) => {
      const max = row.scrollWidth - row.clientWidth;
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) { if (max > 1) e.stopPropagation(); return; } // a sideways gesture: the row scrolls by itself
      if (max <= 1) return; // nothing to scroll sideways: the page scrolls
      const to = row.scrollLeft + e.deltaY;
      if ((e.deltaY > 0 && row.scrollLeft >= max - 1) || (e.deltaY < 0 && row.scrollLeft <= 0)) return; // at the end: let the page go on
      e.preventDefault();
      e.stopPropagation();
      row.style.scrollSnapType = "none"; // no catching while the wheel is turning
      row.scrollLeft = Math.max(0, Math.min(max, to));
      window.clearTimeout(wt);
      wt = window.setTimeout(() => { row.style.scrollSnapType = ""; }, 260);
    }, { passive: false });
    let down = false, moved = false, sx = 0, sl = 0, v = 0, lx = 0, raf = 0;
    row.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse") return; down = true; moved = false; sx = lx = e.clientX; sl = row.scrollLeft; v = 0; cancelAnimationFrame(raf); row.style.scrollSnapType = "none"; });
    window.addEventListener("pointermove", (e) => {
      if (!down) return;
      if (Math.abs(e.clientX - sx) > 5) { moved = true; row.classList.add("drag"); }
      v = e.clientX - lx; lx = e.clientX;
      row.scrollLeft = sl - (e.clientX - sx);
    });
    window.addEventListener("pointerup", () => {
      if (!down) return; down = false; row.classList.remove("drag");
      const glide = () => { v *= 0.93; row.scrollLeft -= v; if (Math.abs(v) > 0.4) raf = requestAnimationFrame(glide); else row.style.scrollSnapType = ""; };
      glide();
    });
    row.addEventListener("click", (e) => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
    row.addEventListener("dragstart", (e) => e.preventDefault());
  });
}

// Preview only: the small "sex" tag beside the product name. ?sx=1..4 (0 = none)
function sxBar() {
  const opts: [string, string][] = [["1", "1 Lime pill"], ["2", "2 See-through pill"], ["3", "3 Mono + dot"], ["4", "4 Tiny oval"], ["", "None"]];
  const bar = document.createElement("div");
  bar.className = "hvb";
  const set = (id: string) => { if (id) document.documentElement.dataset.sx = id; else delete document.documentElement.dataset.sx; Array.from(bar.children).forEach((b, k) => b.setAttribute("aria-pressed", String(opts[k][0] === id))); };
  opts.forEach(([id, n]) => { const b = document.createElement("button"); b.type = "button"; b.textContent = n; b.addEventListener("click", () => set(id)); bar.appendChild(b); });
  document.body.appendChild(bar);
  const m = /[?&]sx=([1-4])/.exec(location.search);
  set(m ? m[1] : "");
}

// Preview only: the second her / him switch by the photo. ?sw=1..4 (0 = none)
function swBar() {
  const opts: [string, string][] = [["1", "1 Under the photo"], ["2", "2 On the photo"], ["3", "3 Switch with names"], ["4", "4 Next button"], ["", "None"]];
  const bar = document.createElement("div");
  bar.className = "hvb";
  const set = (id: string) => { if (id) document.documentElement.dataset.sw = id; else delete document.documentElement.dataset.sw; Array.from(bar.children).forEach((b, k) => b.setAttribute("aria-pressed", String(opts[k][0] === id))); };
  opts.forEach(([id, n]) => { const b = document.createElement("button"); b.type = "button"; b.textContent = n; b.addEventListener("click", () => set(id)); bar.appendChild(b); });
  document.body.appendChild(bar);
  const m = /[?&]sw=([1-4])/.exec(location.search);
  set(m ? m[1] : "");
}

// Preview only: how the photo changes between her and him. ?tx=1..5 (0 = as live)
function txBar() {
  const opts: [string, string][] = [["1", "1 Brightens"], ["2", "2 Focus"], ["3", "3 Settles"], ["4", "4 Curtain"], ["5", "5 Circle"], ["", "As live"]];
  const bar = document.createElement("div");
  bar.className = "hvb";
  const set = (id: string) => { if (id) document.documentElement.dataset.tx = id; else delete document.documentElement.dataset.tx; Array.from(bar.children).forEach((b, k) => b.setAttribute("aria-pressed", String(opts[k][0] === id))); };
  opts.forEach(([id, n]) => { const b = document.createElement("button"); b.type = "button"; b.textContent = n; b.addEventListener("click", () => set(id)); bar.appendChild(b); });
  document.body.appendChild(bar);
  const m = /[?&]tx=([1-5])/.exec(location.search);
  set(m ? m[1] : "");
}

// Preview only: the weight-loss block. ?wl=1..4 (0 = not shown)
// Type studio (preview, ?ty): one size per role across the site; presets and a slider per role. Values stay in this browser only.
const TY_ROLES: [string, string, string][] = [["k1", "כותרת", ".bs-h"], ["k2", "תת כותרת / שם מוצר", ".pk-n"], ["k3", "טקסט", ".bs-p"], ["k4", "תגיות", ".bs-tag"], ["k5", "מונו", ".mh-k"], ["k6", "כפתור (CTA)", ".pill"], ["k7", "אותיות קטנות", ".pk-fn"]];
function tyBar() {
  const root = document.documentElement;
  const pn = document.createElement("div");
  pn.className = "pst tys";
  const REC: Record<string, number> = { k1: 1, k2: 1, k3: 1.18, k4: 1.15, k5: 1, k6: 1.3, k7: 1.15 }; // the recommended set for computers
  const presets: [string, string, number | null][] = [["rec", "מומלץ", 1], ["off", "כמו היום", null], ["1", "אחיד", 1], ["0.92", "אחיד, קטן", 0.92], ["1.12", "אחיד, גדול", 1.12]];
  pn.innerHTML = '<div class="pst-h"><span>גודל הכתב בכל האתר</span></div><div class="pst-b">' + presets.map((p) => '<button type="button" data-p="' + p[0] + '">' + p[1] + '</button>').join("") + '</div><h6>כל סוג כתב בנפרד</h6>' + TY_ROLES.map((r) => '<label>' + r[1] + '<input type="range" data-k="' + r[0] + '" min="0.6" max="1.8" step="0.01" value="1"><output>1</output></label>').join("") + '<p>כל סוג כתב מקבל גודל אחד בכל האתר. המספר מימין הוא הגודל בפיקסלים במסך הזה. שלח לי צילום של הלוח כשתחליט.</p>';
  const show = () => pn.querySelectorAll<HTMLInputElement>("input").forEach((i, k) => {
    const el = document.querySelector<HTMLElement>(TY_ROLES[k][2]);
    (i.nextElementSibling as HTMLElement).textContent = (el ? parseFloat(getComputedStyle(el).fontSize).toFixed(1) : "") + " · " + Number(i.value).toFixed(2);
  });
  const setAll = (v: number | null) => {
    if (v === null) delete root.dataset.ty; else root.dataset.ty = "1";
    pn.querySelectorAll<HTMLInputElement>("input").forEach((i) => { i.value = String(v === null ? 1 : v); root.style.setProperty("--" + i.dataset.k, i.value); i.disabled = v === null; });
    window.setTimeout(show, 60);
  };
  pn.querySelectorAll<HTMLButtonElement>("button").forEach((b) => b.addEventListener("click", () => {
    pn.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    setAll(b.dataset.p === "off" ? null : b.dataset.p === "rec" ? 1 : Number(b.dataset.p));
    if (b.dataset.p === "rec") { pn.querySelectorAll<HTMLInputElement>("input").forEach((i) => { i.value = String(REC[i.dataset.k || ""]); root.style.setProperty("--" + i.dataset.k, i.value); }); window.setTimeout(show, 60); }
  }));
  pn.querySelectorAll<HTMLInputElement>("input").forEach((i) => i.addEventListener("input", () => { root.style.setProperty("--" + i.dataset.k, i.value); show(); }));
  document.body.appendChild(pn);
  (pn.querySelector('button[data-p="rec"]') as HTMLButtonElement).click();
  window.addEventListener("resize", show);
}

// "Cleaner" round (preview, ?cl): three ways to quieten the page. b also moves the products under the photos.
function clSet(root: HTMLElement, id: string) {
  if (id) root.dataset.cl = id === "d" ? "c" : id; else delete root.dataset.cl;
  if (id === "d") root.dataset.clp = "1"; else delete root.dataset.clp;
  root.dataset.pk = id === "b" ? "1" : "2";
  if (id === "b") delete root.dataset.sm; else root.dataset.sm = "1";
}
function clBar() {
  const opts: [string, string][] = [["", "As live"], ["a", "1 Quiet photos"], ["b", "2 Products under the photos"], ["c", "3 Slim chips"], ["d", "4 Chips with the product"]];
  const bar = document.createElement("div");
  bar.className = "hvb";
  const set = (id: string) => { clSet(document.documentElement, id); Array.from(bar.children).forEach((b, k) => b.setAttribute("aria-pressed", String(opts[k][0] === id))); };
  opts.forEach(([id, n]) => { const b = document.createElement("button"); b.type = "button"; b.textContent = n; b.addEventListener("click", () => set(id)); bar.appendChild(b); });
  document.body.appendChild(bar);
  const m = /[?&]cl=([abcd])/.exec(location.search);
  set(m ? m[1] : "a");
}

// Computer polish (preview, ?df): compare the page as it is live with the fixes.
function dfBar() {
  const opts: [string, string][] = [["1", "After the fixes"], ["", "As live"]];
  const bar = document.createElement("div");
  bar.className = "hvb";
  const set = (id: string) => { if (id) document.documentElement.dataset.df = id; else delete document.documentElement.dataset.df; Array.from(bar.children).forEach((b, k) => b.setAttribute("aria-pressed", String(opts[k][0] === id))); };
  opts.forEach(([id, n]) => { const b = document.createElement("button"); b.type = "button"; b.textContent = n; b.addEventListener("click", () => set(id)); bar.appendChild(b); });
  document.body.appendChild(bar);
  set("1");
}

// Hair block (preview, ?hd): two designs, and sliders for every photo (numbers shown so they can be read back and fixed).
function hdStudio() {
  const el = document.querySelector<HTMLElement>(".hd"); if (!el) return;
  const root = document.documentElement;
  const opts: [string, string][] = [["1", "1 כמו סקשן הסקס"], ["2", "2 כמו הדוגמה ששלחת"]];
  const groups: [string, [string, string, number, number, number, number][]][] = [
    ["התמונה של השתיים", [["z", "גודל (זום)", 0.5, 4, 0.01, 1.35], ["x", "שמאלה / ימינה", 0, 100, 1, 50], ["y", "למעלה / למטה", 0, 100, 1, 30], ["fh", "גובה", 30, 110, 0.25, 57.75]]],
    ["התמונה שלו (for him / כרטיס)", [["mz", "גודל (זום)", 0.5, 4, 0.01, 1], ["mx", "שמאלה / ימינה", 0, 100, 1, 70], ["my", "למעלה / למטה", 0, 100, 1, 30]]],
    ["הכרטיס שלה (עיצוב 2)", [["cz", "גודל (זום)", 1, 6, 0.01, 1.5], ["cx", "שמאלה / ימינה", 0, 100, 1, 30], ["cy", "למעלה / למטה", 0, 100, 1, 35]]],
  ];
  const all = groups.flatMap((g) => g[1]);
  const pn = document.createElement("div");
  pn.className = "pst wls";
  pn.innerHTML = '<div class="pst-h"><span>סקשן השיער</span></div><div class="pst-b" style="margin-top:8px">' + opts.map((o) => '<button type="button" data-d="' + o[0] + '">' + o[1] + '</button>').join("") + '</div>' + groups.map((g) => '<h6>' + g[0] + '</h6>' + g[1].map((r) => '<label>' + r[1] + '<input type="range" data-k="' + r[0] + '" min="' + r[2] + '" max="' + r[3] + '" step="' + r[4] + '" value="' + r[5] + '"><output>' + r[5] + '</output></label>').join("")).join("") + '<div class="pst-b" style="margin-top:8px"><button type="button" class="rs">איפוס</button><button type="button" class="tw" aria-pressed="true">כיתוב על התמונה</button></div><p>כשמצאת מה שאתה אוהב, תכתוב לי את המספרים ואקבע אותם.</p>';
  const setD = (id: string) => { root.dataset.hd = id; pn.querySelectorAll<HTMLElement>("[data-d]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.d === id))); };
  pn.querySelectorAll<HTMLElement>("[data-d]").forEach((b) => b.addEventListener("click", () => setD(b.dataset.d || "1")));
  pn.querySelectorAll<HTMLInputElement>("input").forEach((i) => i.addEventListener("input", () => { el.style.setProperty("--" + i.dataset.k, i.value); (i.nextElementSibling as HTMLElement).textContent = i.value; }));
  pn.querySelector(".rs")?.addEventListener("click", () => pn.querySelectorAll<HTMLInputElement>("input").forEach((i, k) => { i.value = String(all[k][5]); i.dispatchEvent(new Event("input")); }));
  const tw = pn.querySelector<HTMLElement>(".tw");
  tw?.addEventListener("click", () => { const on = tw.getAttribute("aria-pressed") !== "true"; tw.setAttribute("aria-pressed", String(on)); el.classList.toggle("now", !on); });
  document.body.appendChild(pn);
  const m = /[?&]hd=([12])/.exec(location.search);
  setD(m ? m[1] : "2");
}


// 3D glass preview (6 Dec): the product cards tilt toward the mouse with a light glare, and the product lifts out of its square.
// A size slider per block scales the cards (1 = the size on the live site). Nothing else on the page changes.
const G3_B: [string, string][] = [["sx", "סקס"], ["wl", "הרזיה"], ["hd", "שיער"]];
const G3_SEL = ".wl-g .pk-c, #sex .gl .pk-c, #sex .gl .pf, .hd-g .pk-c";
let g3On = false;
function g3Wire(doc: Document) {
  if (g3On) return; g3On = true;
  doc.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse" || e.buttons || doc.documentElement.dataset.g3 !== "1") return;
    const t = (e.target as HTMLElement).closest?.(G3_SEL) as HTMLElement | null;
    doc.querySelectorAll<HTMLElement>(".g3-on").forEach((c) => { if (c !== t) { c.classList.remove("g3-on"); c.style.transform = ""; } });
    if (!t) return;
    if (!t.querySelector(":scope > .g3l")) { const l = doc.createElement("span"); l.className = "g3l"; t.appendChild(l); if (getComputedStyle(t).position === "static") t.style.position = "relative"; }
    const r = t.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    t.classList.add("g3-on");
    t.style.transform = "perspective(900px) rotateY(" + ((x - 0.5) * 14).toFixed(2) + "deg) rotateX(" + ((0.5 - y) * 10).toFixed(2) + "deg)";
    t.style.setProperty("--gx", (x * 100).toFixed(1) + "%"); t.style.setProperty("--gy", (y * 100).toFixed(1) + "%");
  }, { passive: true });
}
function g3Panel(host: HTMLElement) {
  const win = window, doc = document, root = doc.documentElement; root.dataset.g3 = "1"; g3Wire(doc);
  const ph = win.matchMedia("(max-width: 760px)").matches;
  const cur: Record<string, number> = { sx: 1, wl: 1, hd: 1 };
  const hd = host.ownerDocument;
  const pn = hd.createElement("div"); pn.className = "pst cpp";
  pn.innerHTML = '<div class="pst-h"><span>כרטיסיות 3D זכוכית</span><span>–</span></div>'
    + '<h6>אפקט</h6><div class="pst-b"><button type="button" class="e1" aria-pressed="true">3D דלוק</button><button type="button" class="e0">כבוי (כמו היום)</button></div>'
    + '<h6>גודל הכרטיסיות (1 = הגודל באתר היום)</h6>'
    + G3_B.map(([k, n]) => '<label><span>' + n + '</span><input type="range" data-k="' + k + '" min="0.6" max="1.2" step="0.01"><output></output></label>').join("")
    + '<div class="pst-b"><button type="button" class="rs">איפוס</button><button type="button" class="cp">העתק ערכים</button></div>'
    + '<p>' + (ph ? "בטלפון הכרטיסים נשארים כמו היום, בלי אנימציה, כדי שהגלילה תהיה חלקה. כאן רק הגודל." : "העבר את העכבר על כרטיס: הוא נוטה, יש השתקפות אור, והמוצר מתרומם.") + '</p>';
  const ins = Array.from(pn.querySelectorAll<HTMLInputElement>("input"));
  const apply = () => { Object.keys(cur).forEach((k) => root.style.setProperty("--g3-" + k, String(cur[k]))); };
  const show = () => { ins.forEach((i) => { i.value = String(cur[i.dataset.k as string]); (i.nextElementSibling as HTMLElement).textContent = i.value; }); apply(); };
  ins.forEach((i) => i.addEventListener("input", () => { cur[i.dataset.k as string] = Number(i.value); (i.nextElementSibling as HTMLElement).textContent = i.value; apply(); }));
  const b1 = pn.querySelector<HTMLElement>(".e1"), b0 = pn.querySelector<HTMLElement>(".e0");
  const fx = (on: boolean) => { root.dataset.g3 = on ? "1" : "0"; b1?.setAttribute("aria-pressed", String(on)); b0?.setAttribute("aria-pressed", String(!on)); };
  b1?.addEventListener("click", () => fx(true)); b0?.addEventListener("click", () => fx(false));
  pn.querySelector(".rs")?.addEventListener("click", () => { cur.sx = 1; cur.wl = 1; cur.hd = 1; show(); });
  pn.querySelector<HTMLElement>(".cp")?.addEventListener("click", (e) => { try { navigator.clipboard.writeText((ph ? "phone " : "desktop ") + JSON.stringify(cur)); } catch { /* */ } (e.target as HTMLElement).textContent = "הועתק"; });
  pn.querySelector(".pst-h")?.addEventListener("click", () => pn.classList.toggle("min"));
  host.appendChild(pn); show();
}


// Weight-loss card designs (6 Dec, preview): 7 ways to show the 4 products on her photo, each with Get started.
// The photo is never touched; only the product layer changes. data-wc="0" = today's cards.
const WC_N: [string, string][] = [["0", "היום"], ["1", "1 · פס אחד (Dock)"], ["2", "2 · שני מצבים: נפתח"], ["3", "3 · עמודה בצד"], ["4", "4 · אחד בכל פעם"], ["5", "5 · בקבוקים בלי כרטיס"], ["6", "6 · בחירה (Match)"], ["7", "7 · מתחת לתמונה"]];
const WC_H: [string, string][] = [["8", "8 · כרטיסים לבנים"], ["9", "9 · בקבוקים בלי כרטיס"], ["10", "10 · שורה דקה אחת"], ["11", "11 · בחירה (Match)"], ["12", "12 · טאבים: טבליות / זריקות"], ["13", "13 · כפתורי מוצר קטנים"]];
function wcBuild(doc: Document, n: string) {
  doc.querySelectorAll(".wc").forEach((e) => e.remove());
  doc.documentElement.dataset.wc = n; if (n === "0") return;
  const f = doc.querySelector<HTMLElement>(".wl-f"); if (!f) return;
  const P = Array.from(doc.querySelectorAll<HTMLElement>(".wl-g .pk-c")).map((a) => ({
    img: a.querySelector("img")?.getAttribute("src") || "", n: (a.querySelector(".pk-n")?.firstChild?.textContent || "").trim(),
    t: Array.from(a.querySelectorAll(".pk-tags i")).map((i) => i.textContent || ""), href: a.querySelector("a.pill")?.getAttribute("href") || "#",
    k: a.querySelector(".pk-ph")?.classList.contains("vial") ? "vial" : "cap" }));
  type Pr = typeof P[number];
  const tg = (p: Pr) => '<span class="pk-tags">' + p.t.map((x) => "<i>" + x + "</i>").join("") + "</span>";
  const im = (p: Pr) => '<img class="wc-im ' + p.k + '" src="' + p.img + '" alt="">';
  const go = (p: Pr) => '<a class="pill" href="' + p.href + '">Get started</a>';
  const nm = (p: Pr) => '<h3 class="pk-n">' + p.n + "</h3>";
  const item = (p: Pr, c = "") => '<div class="wc-i' + c + '">' + im(p) + '<div class="wc-t">' + tg(p) + nm(p) + "</div>" + go(p) + "</div>";
  let h = "";
  const segs = '<div class="wc-sg sa"><button type="button" class="on" data-i="0">Semaglutide</button><button type="button" data-i="1">Tirzepatide</button></div><div class="wc-sg sb"><button type="button" class="on" data-i="0">Daily tablet</button><button type="button" data-i="1">Weekly shot</button></div>';
  if (n === "11") h = segs + '<div class="wc-st">' + P.map((p, i) => item(p, i ? "" : " on")).join("") + "</div>";
  else if (n === "12") h = '<div class="wc-sg sc"><button type="button" class="on" data-i="0">Tablets · daily</button><button type="button" data-i="1">Injections · weekly</button></div><div class="wc-two">' + P.map((p, i) => item(p, (i === 0 || i === 3) ? "" : " hid")).join("") + "</div>";
  else if (n === "13") h = P.map((p) => '<a class="wc-i" href="' + p.href + '">' + im(p) + '<span class="pk-n">' + p.n + '</span><span class="wc-go">Get started</span></a>').join("");
  else if (n === "4") h = '<div class="wc-st">' + P.map((p, i) => item(p, i ? "" : " on")).join("") + '</div><div class="wc-nav">' + P.map((p, i) => '<button type="button" class="' + (i ? "" : "on") + '" data-i="' + i + '">' + im(p) + "</button>").join("") + "</div>";
  else if (n === "6") h = '<div class="wc-sg sa"><button type="button" class="on" data-i="0">Semaglutide</button><button type="button" data-i="1">Tirzepatide</button></div><div class="wc-sg sb"><button type="button" class="on" data-i="0">Daily tablet</button><button type="button" data-i="1">Weekly shot</button></div><div class="wc-st">' + P.map((p, i) => item(p, i ? "" : " on")).join("") + "</div>";
  else h = P.map((p) => item(p)).join("");
  const el = doc.createElement("div"); el.className = "wc wc" + n; el.innerHTML = h;
  if (Number(n) >= 8) { el.classList.add("wch"); (doc.querySelector(".wl-t") || f).appendChild(el); } else if (n === "7") f.after(el); else f.appendChild(el);
  const show = (i: number) => { el.querySelectorAll(".wc-st .wc-i").forEach((x, j) => x.classList.toggle("on", j === i)); el.querySelectorAll(".wc-nav button").forEach((x, j) => x.classList.toggle("on", j === i)); };
  el.querySelectorAll<HTMLElement>(".wc-nav button").forEach((b) => b.addEventListener("click", () => show(Number(b.dataset.i))));
  if (n === "12") el.querySelectorAll<HTMLElement>(".sc button").forEach((b) => b.addEventListener("click", () => { const k = Number(b.dataset.i); el.querySelectorAll(".sc button").forEach((x, j) => x.classList.toggle("on", j === k)); el.querySelectorAll(".wc-two .wc-i").forEach((x, j) => x.classList.toggle("hid", k === 0 ? !(j === 0 || j === 3) : !(j === 1 || j === 2))); }));
  if (n === "6" || n === "11") { let A = 0, B = 0; const M = [[0, 1], [3, 2]];
    const up = () => { el.querySelectorAll(".sa button").forEach((x, j) => x.classList.toggle("on", j === A)); el.querySelectorAll(".sb button").forEach((x, j) => x.classList.toggle("on", j === B)); show(M[A][B]); };
    el.querySelectorAll<HTMLElement>(".sa button").forEach((b) => b.addEventListener("click", () => { A = Number(b.dataset.i); up(); }));
    el.querySelectorAll<HTMLElement>(".sb button").forEach((b) => b.addEventListener("click", () => { B = Number(b.dataset.i); up(); })); }
  if (n === "2") el.querySelectorAll<HTMLElement>(".wc-i").forEach((x) => x.addEventListener("click", (e) => { if ((e.target as HTMLElement).closest("a")) return; const o = x.classList.contains("op"); el.querySelectorAll(".wc-i").forEach((y) => y.classList.remove("op")); if (!o) x.classList.add("op"); }));
}
function wcPanel(host: HTMLElement) {
  const doc = document; const hd = host.ownerDocument;
  const pn = hd.createElement("div"); pn.className = "pst cpp";
  pn.innerHTML = '<div class="pst-h"><span>כרטיסי ההרזיה · 7 עיצובים</span><span>–</span></div><div class="pst-b wcb">'
    + WC_N.map(([k, t]) => '<button type="button" data-k="' + k + '">' + t + "</button>").join("") + "</div>"
    + '<h6>באזור הכותרת, מעל התמונה (התמונה נקייה לגמרי)</h6><div class="pst-b wcb">' + WC_H.map(([k, t]) => '<button type="button" data-k="' + k + '">' + t + "</button>").join("") + "</div>"
    + '<h6>כפתור Get started הגדול של הכותרת</h6><div class="pst-b wcc"><button type="button" data-c="1">עם</button><button type="button" data-c="0">בלי</button></div>'
    + "<p>כל העיצובים עם Get started. התמונה שלה לא משתנה, רק שכבת המוצרים.</p>";
  const set = (k: string) => { wcBuild(doc, k); pn.querySelectorAll<HTMLElement>(".wcb button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.k === k))); };
  pn.querySelectorAll<HTMLElement>(".wcb button").forEach((b) => b.addEventListener("click", () => { const k = b.dataset.k as string; set(k); const t = doc.querySelector<HTMLElement>(Number(k) >= 8 ? "#wl" : ".wl-f"); if (t) { const y = t.getBoundingClientRect().top + window.scrollY - (Number(k) >= 8 ? 0 : -t.offsetHeight + window.innerHeight * 0.9); const L = (window as unknown as { roluLenis?: { scrollTo: (y: number, o: object) => void } }).roluLenis; if (L) L.scrollTo(y, { immediate: true }); else window.scrollTo(0, y); } }));
  const cc = (c: string) => { doc.documentElement.dataset.wcb = c; pn.querySelectorAll<HTMLElement>(".wcc button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.c === c))); };
  pn.querySelectorAll<HTMLElement>(".wcc button").forEach((b) => b.addEventListener("click", () => cc(b.dataset.c as string))); cc("1");
  pn.querySelector(".pst-h")?.addEventListener("click", () => pn.classList.toggle("min"));
  host.appendChild(pn); set(doc.documentElement.dataset.wc && doc.documentElement.dataset.wc !== "0" ? doc.documentElement.dataset.wc : "8");
}

// Blend preview (?gb, 6 Dec): the header of each block sits on a gradient that runs into its photo, instead of the grey panel.
let gbFitOn = false;
function gbFit() {
  const root = document.documentElement;
  // where each photo starts inside its block, measured (the header's height is not a fixed share of the width on every screen)
  const fit = () => {
    const one = (sec: string, fr: string, name: string) => { const a = document.querySelector(sec), b = document.querySelector(fr); if (a && b) root.style.setProperty(name, (Math.ceil(b.getBoundingClientRect().top - a.getBoundingClientRect().top) + 2) + "px"); };
    one("#sex .bs-in", "#sex .fs", "--gbs"); { const a = document.querySelector("#sex .bs-in"), b = document.querySelector("#sex .fs"); if (a && b) root.style.setProperty("--gbt", (b.getBoundingClientRect().top - a.getBoundingClientRect().top).toFixed(2) + "px"); } one("#wl", "#wl .wl-f", "--gbw"); one(".hd", ".hd .hd-f", "--gbh");
  };
  fit();
  if (gbFitOn) return; gbFitOn = true;
  window.addEventListener("resize", fit); window.setTimeout(fit, 600); window.setTimeout(fit, 2500);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
}
function gbBar() {
  const root = document.documentElement;
  root.dataset.hd = "1";
  const fit = gbFit;
  const opts: [string, string][] = [["", "כמו היום (אפור)"], ["1", "1 גרדיאנט עד התמונה"], ["2", "2 גרדיאנט + פחות כיתוב"]];
  const bar = document.createElement("div");
  bar.className = "hvb icb";
  const set = (id: string) => { if (id) root.dataset.gb = id; else delete root.dataset.gb; Array.from(bar.children).forEach((b, k) => b.setAttribute("aria-pressed", String(opts[k][0] === id))); window.setTimeout(fit, 50); };
  opts.forEach(([id, n]) => { const b = document.createElement("button"); b.type = "button"; b.textContent = n; b.addEventListener("click", () => set(id)); bar.appendChild(b); });
  // the strip between the blocks (where the small note sits): grey as today, white, or the cream of the next block
  const gaps: [string, string][] = [["", "רווח: אפור"], ["w", "רווח: לבן"], ["c", "רווח: קרם"]];
  const gbtn: HTMLButtonElement[] = [];
  const setG = (id: string) => { if (id) root.dataset.gg = id; else delete root.dataset.gg; gbtn.forEach((b, k) => b.setAttribute("aria-pressed", String(gaps[k][0] === id))); };
  document.body.appendChild(bar);
  const bar2 = document.createElement("div"); bar2.className = "hvb icb gg";
  gaps.forEach(([id, n]) => { const b = document.createElement("button"); b.type = "button"; b.textContent = n; b.addEventListener("click", () => setG(id)); bar2.appendChild(b); gbtn.push(b); });
  document.body.appendChild(bar2); setG(root.dataset.gg || "");
  const m = /[?&]gb=([12])/.exec(location.search);
  set(m ? m[1] : "2");
}

function wlBar() {
  const opts: [string, string][] = [["", "As live"], ["1", "1 Lime GLP-1 tag"], ["2", "2 Lime tag by the name"]];
  const bar = document.createElement("div");
  bar.className = "hvb";
  const set = (id: string) => { if (id) document.documentElement.dataset.wl6 = id; else delete document.documentElement.dataset.wl6; Array.from(bar.children).forEach((b, k) => b.setAttribute("aria-pressed", String(opts[k][0] === id))); };
  opts.forEach(([id, n]) => { const b = document.createElement("button"); b.type = "button"; b.textContent = n; b.addEventListener("click", () => set(id)); bar.appendChild(b); });
  document.body.appendChild(bar);
  const m = /[?&]wl=([12])/.exec(location.search);
  set(m ? m[1] : "1");
  if (location.search.indexOf("wlsize") < 0) return; // photo and cards are set on computers (5 Dec): the sliders stay in the code, not shown
  // the photo studio: sliders for size, position and frame height (numbers shown, so they can be read back and fixed)
  const f = document.querySelector<HTMLElement>(".wl-f");
  if (!f || window.self !== window.top) return;
  const rows: [string, string, number, number, number, number][] = [["wz", "גודל (זום)", 1, 2.5, 0.01, 1], ["wx", "שמאלה / ימינה", 0, 100, 1, 15], ["wy", "למעלה / למטה", 0, 100, 1, 0], ["wh", "גובה המסגרת", 40, 130, 0.25, 78.25], ["wb", "כרטיסים: גובה", -12, 30, 0.1, -4]];
  const pn = document.createElement("div");
  pn.className = "pst wls";
  pn.innerHTML = '<div class="pst-h"><span>התמונה שלה</span></div>' + rows.map((r) => '<label>' + r[1] + '<input type="range" data-k="' + r[0] + '" min="' + r[2] + '" max="' + r[3] + '" step="' + r[4] + '" value="' + r[5] + '"><output>' + r[5] + '</output></label>').join("") + '<div class="pst-b" style="margin-top:8px"><button type="button">חזרה למה שקבעת</button></div><p>הכרטיסים נשארים באותו גודל ובאותו מקום לרוחב. המחוון האחרון רק מעלה או מוריד אותם.</p>';
  pn.querySelectorAll<HTMLInputElement>("input").forEach((i) => i.addEventListener("input", () => { f.style.setProperty("--" + i.dataset.k, i.value); (i.nextElementSibling as HTMLElement).textContent = i.value; }));
  pn.querySelector("button")?.addEventListener("click", () => pn.querySelectorAll<HTMLInputElement>("input").forEach((i, k) => { i.value = String(rows[k][5]); i.dispatchEvent(new Event("input")); }));
  document.body.appendChild(pn);
}

// The her / him choice in the "have better sex" block: the photo changes only when one is chosen.
function chooser() {
  const bs = document.querySelector<HTMLElement>(".bs");
  const btns = Array.from(document.querySelectorAll<HTMLElement>(".ch-b"));
  if (!bs || !btns.length) return;
  // how tall his row of cards is, so the switch can sit just above it
  const row = document.querySelector<HTMLElement>(".fs-s.him .gl-r");
  const measure = () => { if (row && row.offsetHeight) document.documentElement.style.setProperty("--glh", row.offsetHeight + "px"); };
  measure(); window.addEventListener("resize", measure);
  // where the last press was, as a share of the photo (the circle opening starts there; elsewhere it starts mid-photo)
  document.addEventListener("pointerdown", (e) => {
    const f = document.querySelector<HTMLElement>(".fs");
    if (!f) return;
    const r = f.getBoundingClientRect();
    const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
    f.style.setProperty("--cx", inside ? ((e.clientX - r.left) / r.width * 100).toFixed(1) + "%" : "50%");
    f.style.setProperty("--cy", inside ? ((e.clientY - r.top) / r.height * 100).toFixed(1) + "%" : "0%");
  }, true);
  // the second switch by the photo simply presses the first one
  document.querySelectorAll<HTMLElement>(".sw button,.sw2").forEach((b) => b.addEventListener("click", () => {
    btns.find((x) => x.dataset.who === b.dataset.who)?.click();
  }));
  btns.forEach((b) => b.addEventListener("click", () => {
    bs.dataset.who = b.dataset.who || "her";
    document.documentElement.dataset.who = b.dataset.who || "her";
    const fsEl = document.querySelector<HTMLElement>(".fs");
    if (fsEl) { fsEl.classList.remove("flash"); void fsEl.offsetWidth; fsEl.classList.add("flash"); }
    measure();
    btns.forEach((x) => { x.classList.toggle("on", x === b); x.setAttribute("aria-selected", String(x === b)); });
  }));
}
// Preview only (round 22): the look of the choice. ?ch=1..4
function chBar() {
  const opts: [string, string][] = [["1", "1 Switch"], ["2", "2 Oval"], ["3", "3 Cards"], ["4", "4 Line + dot"]];
  const bar = document.createElement("div");
  bar.className = "hvb";
  const set = (id: string) => { document.body.dataset.ch = id; Array.from(bar.children).forEach((b, k) => b.setAttribute("aria-pressed", String(opts[k][0] === id))); };
  opts.forEach(([id, n]) => { const b = document.createElement("button"); b.type = "button"; b.textContent = n; b.addEventListener("click", () => set(id)); bar.appendChild(b); });
  if (window.innerWidth <= 760) bar.style.fontSize = "9px";
  document.body.appendChild(bar);
  const m = /[?&]ch=([1-4])/.exec(location.search);
  set(m ? m[1] : (document.body.dataset.ch || "1"));
  if (window.parent !== window) window.setTimeout(() => { const t = document.querySelector<HTMLElement>(".bs"); if (t) window.scrollTo(0, t.getBoundingClientRect().top + window.scrollY - 70); }, 700);
}

// Her photo, then his: a story-like strip (native sideways scroll + snap, so a finger swipe just works).
// The marker on show fills in 5.5s and then moves on; it waits while the strip is off screen or being held.
function stories() {
  const fs = document.querySelector<HTMLElement>(".fs");
  const tr = fs?.querySelector<HTMLElement>(".fs-t");
  const nav = fs?.querySelector<HTMLElement>(".fs-n");
  if (!fs || !tr || !nav) return;
  const btns = Array.from(nav.querySelectorAll<HTMLButtonElement>("button"));
  const n = btns.length;
  let cur = -1;
  const mark = (i: number) => {
    if (i === cur) return;
    cur = i;
    nav.style.setProperty("--i", String(n > 1 ? i / (n - 1) : 0));
    btns.forEach((b, k) => { b.classList.remove("on"); b.classList.toggle("done", k < i); });
    void nav.offsetWidth; // restart the fill
    btns[i].classList.add("on");
  };
  const go = (i: number) => tr.scrollTo({ left: ((i + n) % n) * tr.clientWidth, behavior: "smooth" });
  tr.addEventListener("scroll", () => mark(Math.round(tr.scrollLeft / Math.max(1, tr.clientWidth))), { passive: true });
  btns.forEach((b, k) => {
    b.addEventListener("click", () => go(k));
    b.querySelector("i")?.addEventListener("animationend", () => go(k + 1));
  });
  // a mouse: drag sideways, or click the right / left half
  let sx = 0, sl = 0, down = false, moved = false;
  tr.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse") return; down = true; moved = false; sx = e.clientX; sl = tr.scrollLeft; tr.style.scrollSnapType = "none"; fs.classList.add("hold"); });
  window.addEventListener("pointermove", (e) => { if (!down) return; if (Math.abs(e.clientX - sx) > 6) moved = true; tr.scrollLeft = sl - (e.clientX - sx); });
  window.addEventListener("pointerup", (e) => {
    if (!down) return; down = false; tr.style.scrollSnapType = ""; fs.classList.remove("hold");
    const dx = e.clientX - sx;
    if (moved) go(Math.abs(dx) > 60 ? cur + (dx < 0 ? 1 : -1) : cur);
    else { const r = tr.getBoundingClientRect(); go(cur + (e.clientX > r.left + r.width / 2 ? 1 : -1)); }
  });
  tr.addEventListener("dragstart", (e) => e.preventDefault());
  tr.addEventListener("touchstart", () => fs.classList.add("hold"), { passive: true });
  tr.addEventListener("touchend", () => fs.classList.remove("hold"), { passive: true });
  fs.classList.add("hold");
  new IntersectionObserver((en) => fs.classList.toggle("hold", !en[0].isIntersecting), { threshold: 0.35 }).observe(fs);
  mark(0);
}

// Preview only (round 20): her photo across the whole screen. ?fs=a|b|c|0 shows the switch (0 = the two tiles).
function fsBar() {
  const opts: [string, string][] = [["a", "A Under the title"], ["b", "B Photo behind the words"], ["c", "C In a frame"], ["", "The two tiles"]];
  const bar = document.createElement("div");
  bar.className = "hvb";
  const set = (id: string) => {
    if (id) document.body.dataset.fs = id; else delete document.body.dataset.fs;
    Array.from(bar.children).forEach((b, k) => { if (opts[k]) b.setAttribute("aria-pressed", String(opts[k][0] === id)); });
  };
  opts.forEach(([id, n]) => {
    const b = document.createElement("button");
    b.type = "button"; b.textContent = n;
    b.addEventListener("click", () => set(id));
    bar.appendChild(b);
  });
  const si: [string, string][] = [["1", "1 Dot + line"], ["2", "2 Story bars"], ["3", "3 Line + dot"], ["4", "4 Numbers"]];
  const sep = document.createElement("span"); sep.textContent = "|"; sep.style.opacity = ".4"; sep.style.padding = "0 6px"; bar.appendChild(sep);
  const sb: HTMLElement[] = [];
  const setSi = (id: string) => { document.body.dataset.si = id; sb.forEach((b, k) => b.setAttribute("aria-pressed", String(si[k][0] === id))); };
  si.forEach(([id, n]) => { const b = document.createElement("button"); b.type = "button"; b.textContent = n; b.addEventListener("click", () => setSi(id)); bar.appendChild(b); sb.push(b); });
  setSi(document.body.dataset.si || "1");
  bar.style.top = "16px";
  if (window.innerWidth <= 760) { bar.style.fontSize = "8.5px"; }
  document.body.appendChild(bar);
  const m = /[?&]fs=([abc0])/.exec(location.search);
  set(m ? (m[1] === "0" ? "" : m[1]) : (document.body.dataset.fs || ""));
  const fs = document.querySelector<HTMLElement>(".fs");
  if (window.parent !== window && fs && window.innerWidth <= 760) {
    // phone frame: a small panel beside the phone for the zoom of the upright photo
    const pw = window.parent, hd = pw.document;
    const st: Record<string, number> = { mz: 1.22, my: 40, mh: 178 }; // what he set for phones on 4 Dec 2026
    const mm = /#f=([^&]+)/.exec(pw.location.hash);
    if (mm) mm[1].split(",").forEach((kv) => { const [k, v] = kv.split(":"); if (k in st && !isNaN(+v)) st[k] = +v; });
    const rows: Record<string, [HTMLInputElement, HTMLElement]> = {};
    const apply = () => {
      Object.keys(st).forEach((k) => { fs.style.setProperty("--" + k, String(st[k])); if (rows[k]) { rows[k][0].value = String(st[k]); rows[k][1].textContent = String(Math.round(st[k] * 100) / 100); } });
      try { pw.history.replaceState(null, "", pw.location.pathname + "#f=" + Object.keys(st).map((k) => k + ":" + Math.round(st[k] * 100) / 100).join(",")); } catch { /* ignore */ }
    };
    const el = (t: string, c?: string, x?: string) => { const e = hd.createElement(t); if (c) e.className = c; if (x) e.textContent = x; return e; };
    const p = el("div", "pst");
    const h = el("div", "pst-h"); h.append(el("span", "", "התמונה שלה · טלפון")); p.append(h);
    p.append(el("h6", "", "אפשרויות"));
    const g = el("div", "pst-b"); p.append(g);
    ([["מה שבחרת", { mz: 1.22, my: 40, mh: 178 }], ["1 כל התמונה", { mz: 1, my: 40, mh: 177.8 }], ["2 זום קל", { mz: 1.2, my: 45, mh: 177.8 }], ["3 זום", { mz: 1.45, my: 45, mh: 177.8 }], ["4 קלוז־אפ", { mz: 1.9, my: 42, mh: 177.8 }], ["5 מסך אחד, זום קל", { mz: 1.15, my: 48, mh: 150 }], ["6 ריבוע גבוה, זום", { mz: 1.5, my: 45, mh: 125 }]] as [string, Record<string, number>][]).forEach(([n, v]) => {
      const b = el("button", "", n); b.addEventListener("click", () => { Object.assign(st, v); apply(); }); g.append(b);
    });
    p.append(el("h6", "", "לשחק"));
    ([["mz", "זום", 1, 2.6, 0.01], ["my", "למעלה / למטה", 0, 100, 1], ["mh", "גובה התמונה", 100, 178, 1]] as [string, string, number, number, number][]).forEach(([k, n, a, z, sp]) => {
      const l = el("label"); const i = el("input") as HTMLInputElement; const o = el("output");
      i.type = "range"; i.min = String(a); i.max = String(z); i.step = String(sp);
      i.addEventListener("input", () => { st[k] = +i.value; apply(); });
      l.append(el("span", "", n), i, o); p.append(l); rows[k] = [i, o];
    });
    p.append(el("h6", "", "הסימן שמראה באיזו תמונה אנחנו"));
    const g2 = el("div", "pst-b"); p.append(g2);
    const pb: HTMLElement[] = [];
    ([["1", "1 נקודה וקו"], ["2", "2 פסים למעלה"], ["3", "3 קו ונקודה נוסעת"], ["4", "4 מספרים"]] as [string, string][]).forEach(([id, n], k, all) => {
      const b = el("button", "", n); pb.push(b);
      b.addEventListener("click", () => { document.body.dataset.si = id; pb.forEach((x, j) => x.setAttribute("aria-pressed", String(all[j][0] === id))); });
      b.setAttribute("aria-pressed", String((document.body.dataset.si || "1") === id));
      g2.append(b);
    });
    p.append(el("p", "", "כשסיימת, תעתיק את הכתובת מלמעלה ותשלח לי."));
    hd.body.append(p);
    bar.style.display = "none";
    apply();
  }
  if (window.parent !== window) window.setTimeout(() => { const t = document.querySelector<HTMLElement>(".bs"); if (t) window.scrollTo(0, t.getBoundingClientRect().top + window.scrollY - 70); }, 700);
}

// The pair in the "have better sex" block: his own two photos, placed by numbers (one set for a computer, one for a phone).
// PAIR_D is what he approved on 4 Dec 2026. Add ?ps=1 to the address for the studio panel (layouts, sliders, drag);
// /phone shows the phone layout in a phone frame with the same panel beside it.
type PairS = Record<string, number>;
const PAIR_D: PairS = { gap: 12.8, off: 5.4, hw: 28, hh: 34, ww: 40.5, wh: 32.5, hz: 1.12, hx: 0, hy: 21, wz: 1, wx: 45, wy: 40, hf: -1, wf: -1, sw: 1, fr: 0, nf: 0, fl: 0, stk: 0 };
const PAIR_M0: PairS = { ...PAIR_D, gap: 4, off: 8, hw: 34, hh: 41, ww: 50, wh: 40 }; // the first phone layout, kept as option 1
const PAIR_M: PairS = { ...PAIR_D, gap: -1.6, off: 9.6, hz: 1.18, hx: 0, hy: 9, hw: 47.5, hh: 53.5, wz: 1, wx: 45, wy: 40, ww: 64, wh: 57.5 }; // what he set for phones on 4 Dec 2026
function pairInit() {
  const bx = document.querySelector<HTMLElement>(".bx");
  if (!bx || !document.body.dataset.ps) return;
  const mq = window.matchMedia("(max-width:760px)");
  const framed = /[?&]psf=/.test(location.search) && window.parent !== window;
  const studio = framed || /[?&]ps=/.test(location.search);
  let mob = mq.matches;
  let st: PairS = { ...(mob ? PAIR_M : PAIR_D) };
  const rows: Record<string, [HTMLInputElement, HTMLOutputElement]> = {};
  const tg: [HTMLElement, () => boolean][] = [];
  const hostWin: Window = framed ? window.parent : window;
  const paint = () => {
    ["gap", "off", "hw", "hh", "ww", "wh", "hz", "hx", "hy", "wz", "wx", "wy", "hf", "wf", "fl"].forEach((k) => bx.style.setProperty("--" + k, String(st[k])));
    const flag = (k: string, on: boolean, v = "1") => { if (on) bx.dataset[k] = v; else delete bx.dataset[k]; };
    flag("sw", !!st.sw); flag("nf", !!st.nf); flag("stk", !!st.stk);
    bx.dataset.front = st.fr ? "her" : "him";
    flag("ov", st.gap < 0 && !st.stk);
    flag("join", st.gap === 0 && st.off === 0 && st.hh === st.wh && !st.stk);
  };
  const apply = () => {
    paint();
    if (!studio) return;
    Object.keys(rows).forEach((k) => { rows[k][0].value = String(st[k]); rows[k][1].textContent = String(Math.round(st[k] * 100) / 100); });
    tg.forEach(([b, f]) => b.setAttribute("aria-pressed", String(f())));
    try { hostWin.history.replaceState(null, "", hostWin.location.pathname + hostWin.location.search + "#" + (mob ? "m" : "d") + "=" + Object.keys(PAIR_D).map((k) => k + ":" + Math.round(st[k] * 100) / 100).join(",")); } catch { /* ignore */ }
  };
  if (!studio) {
    paint();
    mq.addEventListener("change", () => { mob = mq.matches; st = { ...(mob ? PAIR_M : PAIR_D) }; paint(); });
    return;
  }
  const m = new RegExp("#" + (mob ? "m" : "d") + "=([^&]+)").exec(hostWin.location.hash);
  if (m) m[1].split(",").forEach((kv) => { const [k, v] = kv.split(":"); if (k in PAIR_D && !isNaN(+v)) st[k] = +v; });
  const D0: PairS = { gap: 4, off: 6, hw: 24, hh: 30, ww: 40, wh: 29.8, hz: 1, hx: 50, hy: 50, wz: 1, wx: 50, wy: 50, hf: 1, wf: 1, sw: 0, fr: 0, nf: 0, fl: 0, stk: 0 };
  const presets: [string, PairS][] = mob ? [
    ["מה שבחרת", { ...PAIR_M }],
    ["1 זה לצד זה", { ...PAIR_M0 }],
    ["2 חופפים", { ...PAIR_M0, gap: -12, off: 18, ww: 62, wh: 50, hw: 38, hh: 47 }],
    ["3 תמונה אחת", { ...PAIR_M0, gap: 0, off: 0, ww: 50, wh: 48, hw: 39, hh: 48 }],
    ["4 אחד מתחת לשני", { ...PAIR_M0, stk: 1, gap: 8, off: 25, ww: 89, wh: 71, hw: 64, hh: 78 }],
    ["5 טור גדול", { ...PAIR_M0, stk: 1, gap: 8, off: 0, ww: 89, wh: 71, hw: 89, hh: 108 }],
    ["6 קלוז־אפ", { ...PAIR_M0, gap: 2, off: 6, ww: 43, wh: 56, hw: 43, hh: 56, hz: 1.7, hx: 42, hy: 24, wz: 1.9, wx: 56, wy: 24 }],
    ["7 בלי מסגרות", { ...PAIR_M0, nf: 1, fl: 0.5, gap: -14, off: -6, hw: 44, hh: 55, ww: 58, wh: 43, fr: 1 }],
  ] : [
    ["מה שבחרת", { ...PAIR_D }],
    ["1 מדורג", { ...D0 }],
    ["2 קרובים", { ...D0, gap: 1.2, off: 4, hw: 24, hh: 30, ww: 40.3, wh: 30 }],
    ["3 תמונה אחת", { ...D0, gap: 0, off: 0, hw: 25, hh: 31.2, ww: 42, wh: 31.2 }],
    ["4 חופפים", { ...D0, gap: -5, off: 11, hw: 22, hh: 27.5, ww: 40, wh: 29.8 }],
    ["5 קלוז־אפ", { ...D0, gap: 1.2, off: 3, hw: 24, hh: 32, ww: 24, wh: 32, hz: 1.7, hx: 42, hy: 24, wz: 1.9, wx: 56, wy: 24 }],
    ["6 היא בראי", { ...D0, wf: -1 }],
    ["7 היא משמאל, הוא בראי", { ...D0, sw: 1, hf: -1, off: -6 }],
    ["8 בלי מסגרות", { ...D0, nf: 1, fl: 0.5, gap: -7, off: -4.8, hw: 30, hh: 37.5, ww: 44, wh: 32.7, fr: 1 }],
    ["9 בלי מסגרות, קרוב", { ...D0, nf: 1, fl: 0.5, gap: -9, off: 0, hw: 30, hh: 36, ww: 34, wh: 36, hz: 1.25, hx: 40, hy: 20, wz: 1.5, wx: 54, wy: 15, fr: 1 }],
  ];
  const hd = hostWin.document;
  const el = (t: string, c?: string, x?: string) => { const e = hd.createElement(t); if (c) e.className = c; if (x) e.textContent = x; return e; };
  const p = el("div", "pst");
  const h = el("div", "pst-h"); h.append(el("span", "", mob ? "סידור התמונות · טלפון" : "סידור התמונות · מחשב"), el("span", "", "▾"));
  h.addEventListener("click", () => p.classList.toggle("min"));
  p.append(h);
  const group = (t: string) => { p.append(el("h6", "", t)); const d = el("div", "pst-b"); p.append(d); return d; };
  const g0 = group("עיצובים");
  presets.forEach(([n, v]) => { const b = el("button", "", n); b.addEventListener("click", () => { st = { ...v }; apply(); }); g0.append(b); });
  const slider = (k: string, n: string, min: number, max: number, step: number) => {
    const l = el("label"); const i = el("input") as HTMLInputElement; const o = el("output") as HTMLOutputElement;
    i.type = "range"; i.min = String(min); i.max = String(max); i.step = String(step);
    i.addEventListener("input", () => { st[k] = +i.value; apply(); });
    l.append(el("span", "", n), i, o); p.append(l); rows[k] = [i, o];
  };
  const toggle = (d: HTMLElement, n: string, f: () => boolean, on: () => void) => { const b = el("button", "", n); b.addEventListener("click", () => { on(); apply(); }); d.append(b); tg.push([b, f]); };
  const g1 = group("בין שניהם");
  toggle(g1, "להחליף צדדים", () => !!st.sw, () => { st.sw = st.sw ? 0 : 1; });
  toggle(g1, "היא מקדימה", () => !!st.fr, () => { st.fr = st.fr ? 0 : 1; });
  toggle(g1, "בלי מסגרות", () => !!st.nf, () => { st.nf = st.nf ? 0 : 1; });
  toggle(g1, "אחד מתחת לשני", () => !!st.stk, () => { st.stk = st.stk ? 0 : 1; });
  slider("fl", "פילטר בהיר", 0, 1, 0.05);
  slider("gap", "מרווח", mob ? -30 : -14, mob ? 30 : 14, 0.2);
  slider("off", "הפרש גובה", mob ? -30 : -16, mob ? 50 : 16, 0.2);
  ([["h", "הוא", "hf"], ["w", "היא", "wf"]] as const).forEach(([c, n, f]) => {
    const g = group(n);
    toggle(g, "תמונת ראי", () => st[f] < 0, () => { st[f] = -st[f]; });
    slider(c + "z", "הגדלה", 1, 3, 0.02);
    slider(c + "x", "ימינה / שמאלה", 0, 100, 1);
    slider(c + "y", "למעלה / למטה", 0, 100, 1);
    slider(c + "w", "רוחב הריבוע", mob ? 20 : 14, mob ? 90 : 48, 0.5);
    slider(c + "h", "גובה הריבוע", mob ? 20 : 14, mob ? 110 : 48, 0.5);
  });
  p.append(el("p", "", "אפשר גם לגרור את התמונה עצמה בתוך הריבוע. כשסיימת, תעתיק את הכתובת מלמעלה ותשלח לי."));
  hd.body.append(p);
  document.body.classList.add("pst-on");
  if (!framed && window.innerWidth <= 760) p.classList.add("min");
  if (framed) window.setTimeout(() => { const t = document.querySelector<HTMLElement>(".bs-h"); if (t) window.scrollTo(0, t.getBoundingClientRect().top + window.scrollY - 60); }, 700);
  bx.querySelectorAll<HTMLElement>(".bx-c").forEach((c) => {
    const k = c.classList.contains("him") ? "h" : "w";
    const ph = c.querySelector<HTMLElement>(".bx-ph");
    if (!ph) return;
    let sx = 0, sy = 0, ox = 0, oy = 0, on = false, moved = false;
    ph.addEventListener("pointerdown", (e) => { on = true; moved = false; sx = e.clientX; sy = e.clientY; ox = st[k + "x"]; oy = st[k + "y"]; ph.setPointerCapture(e.pointerId); });
    ph.addEventListener("pointermove", (e) => {
      if (!on) return;
      const r = ph.getBoundingClientRect();
      const dx = (e.clientX - sx) / r.width * 100, dy = (e.clientY - sy) / r.height * 100;
      if (Math.abs(dx) + Math.abs(dy) > 1) moved = true;
      st[k + "x"] = Math.max(0, Math.min(100, Math.round(ox - dx * st[k + "f"])));
      st[k + "y"] = Math.max(0, Math.min(100, Math.round(oy - dy)));
      apply();
    });
    const end = () => { on = false; };
    ph.addEventListener("pointerup", end); ph.addEventListener("pointercancel", end);
    c.addEventListener("click", (e) => { if (moved) { e.preventDefault(); moved = false; } });
    ph.addEventListener("dragstart", (e) => e.preventDefault());
  });
  apply();
}

// Preview only (round 18): which pair of photos sits in the her / him tiles.
function ppBar() {
  const opts: [string, string][] = [["a", "A Her photo, wide"], ["b", "B New her + him"], ["c", "C New her + him leaning back"]];
  const bar = document.createElement("div");
  bar.className = "hvb";
  const set = (id: string) => {
    document.body.dataset.pp = id;
    Array.from(bar.children).forEach((b, k) => { if (opts[k]) b.setAttribute("aria-pressed", String(opts[k][0] === id)); });
  };
  opts.forEach(([id, n]) => {
    const b = document.createElement("button");
    b.type = "button"; b.textContent = n;
    b.addEventListener("click", () => set(id));
    bar.appendChild(b);
  });
  bar.style.top = "auto"; bar.style.bottom = "16px";
  document.body.appendChild(bar);
  const m = /[?&]pp=([abc])/.exec(location.search);
  set(m ? m[1] : "b");
}

// Preview only (round 17): her / him photo tiles in the "have better sex" block. ?bx=1..4 picks one (also on a phone; 0 = none).
function bxBar() {
  const opts: [string, string][] = [["", "No photos"], ["1", "1 Staggered"], ["2", "2 Big and close"], ["3", "3 Either side"], ["4", "4 Overlapping"]];
  const bar = document.createElement("div");
  bar.className = "hvb";
  const set = (id: string) => {
    if (id) document.body.dataset.bx = id; else delete document.body.dataset.bx;
    Array.from(bar.children).forEach((b, k) => { if (opts[k]) b.setAttribute("aria-pressed", String(opts[k][0] === id)); });
    try { history.replaceState(null, "", "?bx=" + (id || "0")); } catch { /* ignore */ }
  };
  opts.forEach(([id, n]) => {
    const b = document.createElement("button");
    b.type = "button"; b.textContent = n;
    b.addEventListener("click", () => set(id));
    bar.appendChild(b);
  });
  bar.style.top = "auto"; bar.style.bottom = "16px";
  document.body.classList.add("bx-pick");
  document.body.appendChild(bar);
  const m = /[?&]bx=([0-4])/.exec(location.search);
  set(m ? (m[1] === "0" ? "" : m[1]) : (document.body.dataset.bx || ""));
}

// Preview only (round 15): the openings. Each button plays that opening again over the page.
function introBar() {
  const opts: [string, string][] = [["a", "A Yellow"], ["e", "A Blue, white logo"], ["f", "A Blue, yellow logo"], ["b", "B Ring"], ["c", "C Roll"], ["d", "D Night"]];
  const bar = document.createElement("div");
  bar.className = "hvb";
  const root = document.documentElement;
  const playIt = (id: string) => {
    Array.from(bar.children).forEach((b, k) => b.setAttribute("aria-pressed", String(opts[k][0] === id)));
    const old = document.getElementById("intro");
    if (!old) return;
    const film = document.querySelector<HTMLVideoElement>(innerWidth <= 760 ? ".ph-film-m" : ".ph-film");
    if (film) { film.pause(); try { film.currentTime = 0; } catch { /* ignore */ } }
    window.scrollTo(0, 0);
    root.dataset.in = id;
    const el = old.cloneNode(true) as HTMLElement;
    el.style.display = "";
    old.replaceWith(el);
    window.setTimeout(() => { el.style.display = "none"; film?.play().catch(() => {}); }, 820);
  };
  opts.forEach(([id, n]) => {
    const b = document.createElement("button");
    b.type = "button"; b.textContent = n;
    b.addEventListener("click", () => playIt(id));
    bar.appendChild(b);
  });
  document.body.appendChild(bar);
  Array.from(bar.children).forEach((b, k) => b.setAttribute("aria-pressed", String(opts[k][0] === (root.dataset.in || "b"))));
}

// Preview only (round 14): the three ice buttons. ?hb=1..4 picks one (also on a phone; 0 = the earlier size); the bar switches on a computer.
function hbBar() {
  const opts: [string, string][] = [["", "Same size"], ["1", "1 Refined"], ["2", "2 Pop-out"], ["3", "3 Pills"], ["4", "4 Tiles"]];
  const bar = document.createElement("div");
  bar.className = "hvb";
  const set = (id: string) => {
    if (id) document.body.dataset.hb = id; else delete document.body.dataset.hb;
    Array.from(bar.children).forEach((b, k) => b.setAttribute("aria-pressed", String(opts[k][0] === id)));
    try { history.replaceState(null, "", "?hb=" + (id || "0")); } catch { /* ignore */ }
  };
  opts.forEach(([id, n]) => {
    const b = document.createElement("button");
    b.type = "button"; b.textContent = n;
    b.addEventListener("click", () => set(id));
    bar.appendChild(b);
  });
  document.body.appendChild(bar);
  const m = /[?&]hb=([0-4])/.exec(location.search);
  set(m ? (m[1] === "0" ? "" : m[1]) : (document.body.dataset.hb || ""));
}

// Preview only (round 13): the minimal first screens. ?mn=1..5 picks one (also on a phone); the bar switches on a computer.
function mnBar() {
  const opts: [string, string][] = [["", "Live"], ["1", "1 Whisper"], ["2", "2 Mono"], ["3", "3 Split"], ["4", "4 Oval"], ["5", "5 Centre"], ["6", "6 Like 4, font of 5"], ["7", "7 Same, no oval"], ["8", "8 Left, oval"], ["9", "9 Left, oval in Supreme"]];
  const bar = document.createElement("div");
  bar.className = "hvb";
  const set = (id: string) => {
    if (id) document.body.dataset.mn = id; else delete document.body.dataset.mn;
    Array.from(bar.children).forEach((b, k) => { if (opts[k]) b.setAttribute("aria-pressed", String(opts[k][0] === id)); });
    try { history.replaceState(null, "", id ? "?mn=" + id : location.pathname); } catch { /* ignore */ }
  };
  opts.forEach(([id, n]) => {
    const b = document.createElement("button");
    b.type = "button"; b.textContent = n;
    b.addEventListener("click", () => set(id));
    bar.appendChild(b);
  });
  // one more switch on the same bar: the three button labels in mono
  const bm = document.createElement("button");
  bm.type = "button"; bm.textContent = "Buttons: mono";
  const setBm = (on: boolean) => { if (on) document.body.dataset.bm = "1"; else delete document.body.dataset.bm; bm.setAttribute("aria-pressed", String(on)); };
  bm.addEventListener("click", () => setBm(document.body.dataset.bm !== "1"));
  bm.style.marginLeft = "10px";
  setBm(document.body.dataset.bm === "1" || /[?&]bm=1/.test(location.search));
  const m = /[?&]mn=([0-9])/.exec(location.search);
  set(m ? (m[1] === "0" ? "" : m[1]) : (document.body.dataset.mn || ""));
  bar.appendChild(bm);
  document.body.appendChild(bar);
}

// Preview only (round 12): how the home film meets the cards. Not for the live site.
function fxBar() {
  const opts: [string, string][] = [["", "Live"], ["a", "A Living ice"], ["b", "B On the film"], ["c", "C On the film, dim"], ["d", "D Clean"], ["e", "E Sky"]];
  const bar = document.createElement("div");
  bar.className = "hvb";
  const set = (id: string) => {
    if (id) document.body.dataset.fx = id; else delete document.body.dataset.fx;
    Array.from(bar.children).forEach((b, k) => b.setAttribute("aria-pressed", String(opts[k][0] === id)));
    try { history.replaceState(null, "", id ? "#fx-" + id : location.pathname); } catch { /* ignore */ }
    window.dispatchEvent(new Event("scroll"));
  };
  opts.forEach(([id, n]) => {
    const b = document.createElement("button");
    b.type = "button"; b.textContent = n;
    b.addEventListener("click", () => set(id));
    bar.appendChild(b);
  });
  document.body.appendChild(bar);
  const m = /^#fx-([a-e])$/.exec(location.hash);
  set(m ? m[1] : (document.body.dataset.fx || ""));
}

// The soft copy of the home film under the cards keeps time with the film above it; and for the "on the film" layouts
// the first screen's words step aside once you scroll, and the film rests when the page has moved past the cards.
function filmMeetsCards() {
  const film = document.querySelector<HTMLVideoElement>(".ph-film");
  const softs = Array.from(document.querySelectorAll<HTMLVideoElement>(".frost-film"));
  const ice = document.querySelector<HTMLElement>(".ice");
  if (film && softs.length) {
    const sync = () => softs.forEach((v) => { if (Math.abs(v.currentTime - film.currentTime) > 0.25) v.currentTime = film.currentTime; });
    film.addEventListener("timeupdate", sync);
    film.addEventListener("play", sync);
    softs.forEach((v) => v.addEventListener("play", sync));
  }
  // The mirror right under the film is painted from the film's own frames, so the two always match at the join.
  const cv = document.querySelector<HTMLCanvasElement>(".frost-mirror");
  const hero = document.querySelector<HTMLElement>("main.hero");
  if (film && cv && hero && innerWidth > 760) {
    const ctx = cv.getContext("2d");
    const paint = () => {
      if (!ctx || document.body.dataset.fx !== "a" || !film.videoWidth || !cv.offsetParent) return; // nothing to paint while the cards section is off
      if (cv.width !== 960) { cv.width = 960; cv.height = Math.round(960 * film.videoHeight / film.videoWidth); }
      if (cv.offsetHeight !== hero.offsetHeight) cv.style.height = hero.offsetHeight + "px";
      ctx.drawImage(film, 0, 0, cv.width, cv.height);
    };
    type V = HTMLVideoElement & { requestVideoFrameCallback?: (cb: () => void) => void };
    const f = film as V;
    const loop = () => { paint(); if (f.requestVideoFrameCallback) f.requestVideoFrameCallback(loop); else requestAnimationFrame(loop); };
    loop();
    film.addEventListener("seeked", paint);
    film.addEventListener("loadeddata", paint);
  }
  window.addEventListener("scroll", () => {
    const y = window.scrollY;
    document.body.classList.toggle("past", y > innerHeight * 0.18);
    if (ice) document.body.classList.toggle("deep", y > ice.offsetTop + ice.offsetHeight);
  }, { passive: true });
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
    smoothScroll();
    restOffscreen();
    headerOnScrollUp();
    // With the cards section off, everything that pointed at it (the three first-screen buttons, the menu) goes to the weight-loss block instead.
    if (document.body.dataset.nc === "1") {
      // weight-loss block on: links go there. Off (data-ng): the Weight loss button goes to the weight-loss tools, every other orphan link to the intake.
      const glpOff = document.body.dataset.ng === "1";
      document.querySelectorAll<HTMLAnchorElement>('a[href="#treat"]').forEach((a) => {
        if (!glpOff) { a.setAttribute("href", "#glp"); return; }
        const first = a.matches(".hbtn a:first-child");
        a.setAttribute("href", first && document.body.dataset.nt !== "1" ? "#bmi" : "https://tryrolu.com/intake");
      });
    }
    startHomeFilm();
    initHome();
    filmMeetsCards();
    pairInit();
    stories();
    chooser();
    if (/[?&]wl=/.test(location.search)) wlBar();
    // 6 Dec, live: headers on the gradient with fewer words (2), the hair block (1), white strip between the blocks
    { const root = document.documentElement; root.dataset.gb = "2"; root.dataset.hd = "1"; root.dataset.gg = "w"; gbFit(); }
    if (/[?&]gb/.test(location.search) && window.self === window.top) gbBar();
    // weight-loss card designs preview: panel on the desktop page; beside the phone on /phone-fs
    { (window as unknown as { roluWcPanel?: (h: HTMLElement) => void }).roluWcPanel = wcPanel; if (window.self === window.top && !window.matchMedia("(max-width: 760px)").matches) window.setTimeout(() => wcPanel(document.body), 300); else document.documentElement.dataset.wc = "0"; }
    // 3D glass preview: on in this preview; the panel shows on the desktop page (the phone page gets it beside the phone)
    { const w = window as unknown as { roluG3Panel?: (h: HTMLElement) => void }; w.roluG3Panel = g3Panel; document.documentElement.dataset.g3 = "1"; g3Wire(document); if (window.self === window.top && /[?&]g3/.test(location.search) && !window.matchMedia("(max-width: 760px)").matches) g3Panel(document.body); }
    if (/[?&]hd/.test(location.search) && window.self === window.top) hdStudio();
    if (/[?&]df/.test(location.search) && window.self === window.top) dfBar();
    if (/[?&]cl/.test(location.search) && window.self === window.top) window.setTimeout(clBar, 0);
    if (/[?&]ty/.test(location.search) && window.self === window.top) tyBar();
    if (/[?&]tx=/.test(location.search)) txBar();
    if (/[?&]sw=/.test(location.search)) swBar();
    if (/[?&]sx=/.test(location.search)) sxBar();
    if (/[?&]mm=/.test(location.search)) mmBar();
    if (/[?&]hs=/.test(location.search)) hsBar();
    if (/[?&]md=/.test(location.search)) mdBar();
    document.documentElement.dataset.pk = "2"; // live since 5 Dec 2026: see-through product cards on the photo
    document.documentElement.dataset.md = "c"; // live since 5 Dec 2026: the clinical heading (line, small oval, ticks)
    document.documentElement.dataset.mm = "3"; // phones: compact heading, photo not zoomed (his choice, 5 Dec 2026)
    document.documentElement.dataset.hs = "1"; // HSA/FSA eligible as the fourth tick (his choice, 5 Dec 2026)
    document.documentElement.dataset.sx = "1"; // the small lime "sex" tag beside every product name (his choice, 5 Dec 2026)
    document.documentElement.dataset.sw = "4"; // the "for him / for her" next button by the photo (his choice, 5 Dec 2026)
    document.documentElement.dataset.tx = "1"; // the photo changes through a soft veil of light, slowly (his choice, 5 Dec 2026)
    if (!/[?&]wl=/.test(location.search)) document.documentElement.dataset.wl6 = "1"; // weight-loss cards: the GLP-1 tag filled lime (his choice, 5 Dec 2026)
    if (!/[?&]cl/.test(location.search)) document.documentElement.dataset.cl = "a"; // quiet photos: one line and a headline on each, more air between blocks (his choice, 5 Dec 2026)
    if (!/[?&]df/.test(location.search)) document.documentElement.dataset.df = "1"; // computer polish: same gap above both blocks, one left edge on the photos, full-width card buttons (6 Dec 2026)
    document.documentElement.dataset.mf = "1"; // phone polish: even gaps, one button size, shorter product frames (6 Dec 2026)
    document.documentElement.dataset.ty = "1"; // one size per type role, site-wide (his choice, 5 Dec 2026)
    if (!location.hash && window.self === window.top) window.scrollTo(0, 0); // open at the top, whatever the browser remembered
    document.documentElement.dataset.sm = "1"; // phones: her photo in the sex block sized and placed as he set it, carried on below for her card (5 Dec 2026)
    document.documentElement.dataset.wl = "17"; document.documentElement.dataset.wl2 = "a"; document.documentElement.dataset.wl3 = "1"; if (!/[?&]wl=k/.test(location.search)) document.documentElement.dataset.wl4 = "w"; // weight loss: her seated photo, cards on it, the floor carried on below (his choice, 5 Dec 2026)
    cardRows();
    if (/[?&]pk=/.test(location.search)) pkBar();
    if (/[?&]ch=/.test(location.search)) chBar();
    if (/[?&]fs=/.test(location.search)) fsBar();
    if (/[?&]bx\b/.test(location.search)) bxBar(); // the other her / him layouts: add ?bx=1..4 (0 = none)
    if (/[?&]intro=/.test(location.search)) introBar(); // the openings that were tried: add ?intro=a..f
    if (/[?&]hb\b/.test(location.search)) hbBar(); // the other button designs stay one address away: add ?hb=1..4 (0 = the earlier size)
    if (/[?&]mn\b/.test(location.search)) mnBar(); // the other minimal first screens stay one address away: add ?mn=1..5 (0 = the earlier first screen)
    if (/[?&]fx\b/.test(location.search)) fxBar(); // the other four ways stay one address away: add ?fx to the address
    // the photos come first; films start once the page itself has loaded
    if (document.readyState === "complete") films();
    else window.addEventListener("load", films, { once: true });
  }, []);
  return null;
}
