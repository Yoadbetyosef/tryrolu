"use client";

import * as React from "react";

// TEMPORARY — how the frost under the cards runs out into our sky blue. Preview only.
const CHOICES = [
  ["full", "Sky · full"],
  ["soft", "Sky · soft"],
  ["early", "Sky · early"],
  ["white", "Off-white (before)"],
] as const;

export function SkyOptions() {
  const [sky, setSky] = React.useState("full");
  React.useEffect(() => {
    document.body.dataset.sky = sky;
  }, [sky]);
  return (
    <div className="optbar" role="group" aria-label="How the frost ends">
      <span className="lb">Frost ends in</span>
      {CHOICES.map(([value, label]) => (
        <button key={value} type="button" aria-pressed={sky === value} onClick={() => setSky(value)}>
          {label}
        </button>
      ))}
    </div>
  );
}
