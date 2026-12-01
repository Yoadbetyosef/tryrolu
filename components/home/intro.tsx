// Ported from the static home page. Markup only; behaviour lives in lib/legacy/home.js.

export function Intro() {
  return (
    <>
      <div className={"intro"} id={"intro"} aria-hidden={"true"}><div className={"icl"}><svg viewBox={"0 0 200 200"}><circle cx={"100.0"} cy={"28.0"} r={"6.0"} /><circle cx={"150.9"} cy={"49.1"} r={"8.6"} /><circle cx={"172.0"} cy={"100.0"} r={"11.2"} /><circle cx={"150.9"} cy={"150.9"} r={"13.8"} /><circle cx={"100.0"} cy={"172.0"} r={"16.4"} /><circle cx={"49.1"} cy={"150.9"} r={"19.0"} /><circle cx={"28.0"} cy={"100.0"} r={"21.6"} /><circle cx={"49.1"} cy={"49.1"} r={"24.2"} /></svg></div><p className={"i1"}>{"Rolu"}</p><p className={"i2"}>{"A better me"}<i></i><br />{"starts here"}</p><p className={"i3"}>{"Change, prescribed"}</p><p className={"i4"}>{"Feel like"}<br />{"yourself again."}</p></div>
    </>
  );
}
