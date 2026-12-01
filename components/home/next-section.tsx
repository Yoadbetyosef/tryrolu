"use client";

import * as React from "react";

// The section after the cards: a full-bleed film with the words on its left.
// While the words and the layout are still open, a small bar at the bottom of the page switches between them.

const FILM =
  "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260806_114005_01ddc8ab-a73c-44d2-85da-51d3a7686830.mp4";
const INTAKE = "https://tryrolu.com/intake";

type Copy = { title: React.ReactNode; body: string; points: string[] };

const COPY: Record<string, Copy> = {
  // A — how it works
  a: {
    title: <>Care that comes<br />to you.</>,
    body: "Answer a few questions online. A licensed doctor reviews them and, if treatment is right for you, it is delivered to your door.",
    points: ["Online visit, no waiting room", "Reviewed by a licensed doctor", "Delivered to your door"],
  },
  // B — how it feels
  b: {
    title: <>Feel like<br />yourself again.</>,
    body: "Weight, hormones, energy, drive. One plan, built around your body by a licensed doctor and adjusted as you go.",
    points: ["A plan built around you", "Follow-ups with your provider", "Everything in one place"],
  },
  // C — who is behind it
  c: {
    title: <>Real doctors.<br />Real prescriptions.</>,
    body: "Every Rolu plan starts with a licensed provider who reviews your health history and decides what is right for you.",
    points: ["Licensed providers", "Prescribed only if appropriate", "Your information stays private"],
  },
};

const TREATMENTS = ["Weight loss", "Men’s health", "Testosterone", "Women’s hormones", "Peptides", "Longevity"];

function Tick() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 12.5l5 5L20 6.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const GROUPS = [
  { key: "copy", label: "Words", choices: [["a", "A · How it works"], ["b", "B · How it feels"], ["c", "C · Real doctors"]] },
  { key: "layout", label: "Layout", choices: [["left", "Left"], ["glass", "Glass card"], ["low", "Low"]] },
  { key: "edge", label: "Top edge", choices: [["straight", "Straight"], ["sheet", "Rounded sheet"]] },
] as const;

export function NextSection() {
  const [pick, setPick] = React.useState<Record<string, string>>({ copy: "a", layout: "left", edge: "sheet" });
  const copy = COPY[pick.copy];
  const film = React.useRef<HTMLVideoElement>(null);

  React.useEffect(() => {
    const v = film.current;
    if (!v) return;
    v.muted = true;
    v.play().catch(() => {});
  }, []);

  return (
    <>
      <section className="nx" id="how" data-layout={pick.layout} data-edge={pick.edge}>
        <video ref={film} className="nx-film" src={FILM} autoPlay loop muted playsInline />
        <div className="nx-in">
          <div className="nx-copy">
            <h2 className="t-h1">{copy.title}</h2>
            <p className="t-b1">{copy.body}</p>
            <div className="cta">
              <a className="pill" href={INTAKE}>Get started</a>
            </div>
            <ul className="nx-points">
              {copy.points.map((point) => (
                <li key={point} className="t-h2">
                  <Tick />
                  {point}
                </li>
              ))}
            </ul>
          </div>
          <div className="nx-bottom">
            <div>
              <p className="t-fn">One place for</p>
              <p className="nx-list t-h2">
                {TREATMENTS.map((name) => (
                  <span key={name}>{name}</span>
                ))}
              </p>
            </div>
            <a className="nx-hint t-h2" href={INTAKE}>
              Start your online visit <span aria-hidden="true">→</span>
            </a>
          </div>
        </div>
      </section>

      {/* TEMPORARY — choosing the words and the layout */}
      <div className="optbar" role="group" aria-label="Next section options">
        {GROUPS.map((group) => (
          <React.Fragment key={group.key}>
            <span className="lb">{group.label}</span>
            {group.choices.map(([value, label]) => (
              <button
                key={value}
                type="button"
                aria-pressed={pick[group.key] === value}
                onClick={() => {
                  setPick((p) => ({ ...p, [group.key]: value }));
                  document.getElementById("how")?.scrollIntoView({ behavior: "smooth", block: "start" });
                }}
              >
                {label}
              </button>
            ))}
          </React.Fragment>
        ))}
      </div>
    </>
  );
}
