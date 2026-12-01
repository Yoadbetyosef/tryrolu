"use client";

import * as React from "react";

// The section after the cards: three cards on a field of colour —
// a BMI check, a film, and a "you could lose" estimate with a starting-weight slider.
// While its colour, the strip between the blocks and its cards are open, a bar at the bottom of the page switches them.

const INTAKE = "https://tryrolu.com/intake";
const FILM = "https://d8j0ntlcm91z4.cloudfront.net/user_3DSL63TGngiexHNYyHPnuPUiRZB/hf_20261201_071317_0ec11b9a-c24a-421e-9787-35e1c41c7a23.mp4";
const FILM_STILL = "https://d8j0ntlcm91z4.cloudfront.net/user_3DSL63TGngiexHNYyHPnuPUiRZB/hf_20261201_071159_408df06c-d952-43ee-8dc9-684cf1c32a3e.png";

// Share of starting weight shown as "you could lose". PLACEHOLDER: this has to come from the
// clinical source for what Rolu actually prescribes, with its footnote, before the section goes live.
const AVERAGE_LOSS = 0.15;
const MIN_WEIGHT = 150;
const MAX_WEIGHT = 400;

function bmiNote(bmi: number) {
  if (bmi < 18.5) return "Below the healthy range. A licensed provider can help you understand why.";
  if (bmi < 25) return "Within the healthy range.";
  if (bmi < 30) return "Above the recommended range. See which options may fit you.";
  return "In a range where extra support may help. See which options may fit you.";
}

function BmiCard() {
  const [feet, setFeet] = React.useState("");
  const [inches, setInches] = React.useState("");
  const [pounds, setPounds] = React.useState("");
  const [bmi, setBmi] = React.useState<number | null>(null);
  const [missing, setMissing] = React.useState(false);

  const calculate = (e: React.FormEvent) => {
    e.preventDefault();
    const total = Number(feet) * 12 + Number(inches || 0);
    const lb = Number(pounds);
    if (!(total > 0) || !(lb > 0)) {
      setMissing(true);
      setBmi(null);
      return;
    }
    setMissing(false);
    setBmi(Math.round(((703 * lb) / (total * total)) * 10) / 10);
  };

  return (
    <form className="tl-card tl-bmi" onSubmit={calculate} noValidate>
      <div>
        <h3 className="t-h1">Check your BMI</h3>
        <p className="t-b1">Enter your height and weight below</p>
      </div>
      <p className="tl-big t-h1" aria-live="polite">{bmi ?? 0}</p>
      {bmi !== null ? <p className="tl-note t-b1">{bmiNote(bmi)}</p> : null}
      <div className="tl-fields">
        <span className="tl-lab t-b1">Height</span>
        <div className="tl-two">
          <label className="tl-in">
            <input inputMode="numeric" placeholder="Feet" aria-label="Height, feet" value={feet} onChange={(e) => setFeet(e.target.value.replace(/[^0-9]/g, ""))} />
            <span>ft</span>
          </label>
          <label className="tl-in">
            <input inputMode="numeric" placeholder="Inches" aria-label="Height, inches" value={inches} onChange={(e) => setInches(e.target.value.replace(/[^0-9.]/g, ""))} />
            <span>in</span>
          </label>
        </div>
        <span className="tl-lab t-b1">Weight</span>
        <label className="tl-in">
          <input inputMode="decimal" placeholder="Weight (pounds)" aria-label="Weight, pounds" value={pounds} onChange={(e) => setPounds(e.target.value.replace(/[^0-9.]/g, ""))} />
          <span>lbs</span>
        </label>
        {missing ? <p className="tl-err t-b1" role="alert">Enter your height and weight to see your BMI.</p> : null}
      </div>
      <div className="tl-act">
        {bmi === null ? (
          <button type="submit" className="pill line">Calculate BMI</button>
        ) : (
          <>
            <a className="pill" href={INTAKE}>Check your options</a>
            <button type="submit" className="tl-again t-h2">Calculate again</button>
          </>
        )}
      </div>
    </form>
  );
}

function LoseCard() {
  const [weight, setWeight] = React.useState(234);
  const lose = Math.round(weight * AVERAGE_LOSS);
  const share = (weight - MIN_WEIGHT) / (MAX_WEIGHT - MIN_WEIGHT);

  return (
    <div className="tl-card tl-lose">
      <p className="t-b1">You could lose:</p>
      <p className="tl-big t-h1" aria-live="polite">
        {lose}
        <small>lbs</small>
      </p>
      <div className="tl-ruler" aria-hidden="true">
        <i className="tl-mark" />
        <div className="tl-bars" style={{ transform: `translateX(${(-share * 46).toFixed(2)}%)` }}>
          {Array.from({ length: 72 }, (_, k) => (
            <b key={k} className={k % 3 === 0 ? "tall" : undefined} />
          ))}
        </div>
      </div>
      <p className="t-b1">Starting weight:</p>
      <p className="tl-badge t-h1">
        {weight}
        <small>lbs</small>
      </p>
      <input
        className="tl-range"
        type="range"
        min={MIN_WEIGHT}
        max={MAX_WEIGHT}
        step={1}
        value={weight}
        aria-label="Starting weight in pounds"
        onChange={(e) => setWeight(Number(e.target.value))}
      />
    </div>
  );
}

const GROUPS = [
  { key: "secbg", label: "Section", choices: [["sky", "Sky"], ["lilac", "Lilac"], ["lagoon", "Lagoon"], ["blush", "Blush"], ["peach", "Peach"], ["white", "Off-white"], ["yellow", "Neon"], ["ink", "Black"]] },
  { key: "page", label: "Between", choices: [["white", "White"], ["offwhite", "Off-white"]] },
  { key: "gap", label: "Gap", choices: [["hims", "Like Hims"], ["tight", "Tight"]] },
  { key: "cards", label: "Cards", choices: [["white", "Off-white"], ["pure", "White"], ["glass", "Glass"]] },
] as const;

export function ToolsSection() {
  const [pick, setPick] = React.useState<Record<string, string>>({ secbg: "sky", page: "white", gap: "hims", cards: "white" });
  const film = React.useRef<HTMLVideoElement>(null);

  React.useEffect(() => {
    document.body.dataset.secbg = pick.secbg;
    document.body.dataset.page = pick.page;
    document.body.dataset.gap = pick.gap;
  }, [pick.secbg, pick.page, pick.gap]);

  React.useEffect(() => {
    const v = film.current;
    if (!v) return;
    v.muted = true;
    v.play().catch(() => {});
  }, []);

  return (
    <>
      <section className="tl" id="tools" data-cards={pick.cards}>
        <div className="tl-grid">
          <BmiCard />
          <div className="tl-card tl-film">
            {/* DRAFT film (low resolution) made in Higgsfield from our own still. Served from Higgsfield for now;
                the final render is to be saved into public/assets/vid before the section goes live. */}
            <video ref={film} src={FILM} poster={FILM_STILL} autoPlay loop muted playsInline aria-label="A Rolu vial, tablets and an injector pen floating against a blue sky" />
          </div>
          <LoseCard />
        </div>
        <p className="tl-fine t-fn">
          Illustrative only. Individual results vary. Prescription products require an online consultation with a licensed provider, who decides whether treatment is appropriate. Compounded drug products are not approved or evaluated for safety, effectiveness, or quality by the FDA.
        </p>
      </section>

      {/* TEMPORARY — choosing the section colour, the strip between blocks, the gap and the cards */}
      <div className="optbar" role="group" aria-label="Section options">
        {GROUPS.map((group) => (
          <React.Fragment key={group.key}>
            <span className="lb">{group.label}</span>
            {group.choices.map(([value, label]) => (
              <button key={value} type="button" aria-pressed={pick[group.key] === value} onClick={() => setPick((p) => ({ ...p, [group.key]: value }))}>
                {label}
              </button>
            ))}
          </React.Fragment>
        ))}
      </div>
    </>
  );
}
