"use client";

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

// The hero is this many card-heights tall, so the cards at the ends have room
// to swell as they come toward you. Tile height is its share of that.
const ROOM = 2.3;

export function CurvedCards() {
  return (
    <TiltedGridHero
      className="cv"
      images={IMAGES}
      aspectRatio={4 / 5}
      tileHeight={100 / ROOM}
      axis={44}
      gap={7}
      curve={68}
      fade={8}
      speed={5}
      bare
    />
  );
}
