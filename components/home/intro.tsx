// Ported from the static home page. Markup only; behaviour lives in lib/legacy/home.js.

// The site opens straight onto the film: there is no opening screen (html.no-intro, set before the first paint).
// The openings that were designed stay available for a look: add ?intro=a..f to the address (a spin, b through the ring,
// c roll, d night, e/f spin on the bottle blue). To bring one back for everyone, make the boot script pick it by default.
const INTRO_BOOT = `(function(){var r=document.documentElement,m=/[?&]intro=([a-f])/.exec(location.search);if(!m){r.classList.add("no-intro");return}r.setAttribute("data-in",m[1]);r.classList.add("introing");window.__introT=performance.now();setTimeout(function(){r.classList.remove("introing")},1700)})()`;

// The earlier yellow opening (ring, four corner lines) is kept on the branch keep/intro-yellow.
export function Intro() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: INTRO_BOOT }} />
      <div className={"intro sig"} id={"intro"} aria-hidden={"true"}>
        <i className={"in-hole"}></i>
        <svg className={"in-mk"} viewBox={"0 0 200 200"}><use href={"#mk"} /></svg>
        <div className={"in-lock"}><svg className={"mk"} viewBox={"0 0 200 200"}><use href={"#mk"} /></svg><svg className={"wm"} viewBox={"0 0 1835 690"}><use href={"#rolu"} /></svg><i className={"in-ln"}></i></div>
        <span className={"in-tx"}>{"A better way to be you"}</span>
      </div>
    </>
  );
}
