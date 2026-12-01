"use client";

import * as React from "react";
import { CURVE_DEFAULTS, type CurveOptions } from "@/components/home/curved-cards";

// TEMPORARY — the bar at the bottom of the page for trying the open choices on the live site.
// Once a choice is locked its value moves into the code and its group leaves this bar;
// when nothing is open, <OptionsBar /> comes out of app/page.tsx.

type Choice = { value: string; label: string };
type Group = { key: string; label: string; choices: Choice[] };

const GROUPS: Group[] = [
  { key: "bg", label: "Behind", choices: [{ value: "pin", label: "Photo stays" }, { value: "over", label: "Overlap" }, { value: "ice", label: "Ice (before)" }] },
  { key: "sides", label: "Sides", choices: [{ value: "fade", label: "Fade" }, { value: "ice", label: "Ice" }] },
  { key: "yellow", label: "Yellow", choices: [{ value: "centre", label: "Middle card" }, { value: "hover", label: "Pointer only" }] },
  { key: "speed", label: "Speed", choices: [{ value: "8", label: "Slow" }, { value: "5", label: "Medium" }, { value: "3", label: "Fast" }] },
  { key: "curve", label: "Bend", choices: [{ value: "50", label: "Soft" }, { value: "68", label: "Medium" }, { value: "80", label: "Strong" }] },
];

const START: Record<string, string> = {
  bg: "pin",
  sides: CURVE_DEFAULTS.sides,
  yellow: CURVE_DEFAULTS.yellow,
  speed: String(CURVE_DEFAULTS.speed),
  curve: String(CURVE_DEFAULTS.curve),
};

function apply(state: Record<string, string>) {
  document.body.dataset.bg = state.bg;
  const detail: Partial<CurveOptions> = {
    sides: state.sides as CurveOptions["sides"],
    yellow: state.yellow as CurveOptions["yellow"],
    speed: Number(state.speed),
    curve: Number(state.curve),
  };
  window.dispatchEvent(new CustomEvent("rolu-opt", { detail }));
}

export function OptionsBar() {
  const [state, setState] = React.useState(START);

  React.useEffect(() => {
    let saved = START;
    try {
      saved = { ...START, ...JSON.parse(localStorage.getItem("rolu-options") || "{}") };
    } catch {}
    setState(saved);
    apply(saved);
  }, []);

  const pick = (key: string, value: string) => {
    const next = { ...state, [key]: value };
    setState(next);
    apply(next);
    try {
      localStorage.setItem("rolu-options", JSON.stringify(next));
    } catch {}
  };

  return (
    <div className="optbar" role="group" aria-label="Design options">
      {GROUPS.map((group) => (
        <React.Fragment key={group.key}>
          <span className="lb">{group.label}</span>
          {group.choices.map((choice) => (
            <button
              key={choice.value}
              type="button"
              aria-pressed={state[group.key] === choice.value}
              onClick={() => pick(group.key, choice.value)}
            >
              {choice.label}
            </button>
          ))}
        </React.Fragment>
      ))}
    </div>
  );
}
