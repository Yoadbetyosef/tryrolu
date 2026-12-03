// Ported from the static home page. Markup only; behaviour lives in lib/legacy/home.js.

// The opening plays once per browser session. This runs before the first paint: on a later page of the same session
// it switches the opening off (html.no-intro), otherwise it locks scrolling (html.introing) and notes the start time.
// The lock is also released on a timer here, so the page is never left stuck if the main script fails to load.
const INTRO_BOOT = `(function(){var r=document.documentElement;try{if(sessionStorage.getItem("rolu-intro")&&!/[?&]intro\\b/.test(location.search)){r.classList.add("no-intro");return}sessionStorage.setItem("rolu-intro","1")}catch(e){}var m=/[?&]intro=([a-d])/.exec(location.search);r.setAttribute("data-in",m?m[1]:"b");r.classList.add("introing");window.__introT=performance.now();setTimeout(function(){r.classList.remove("introing")},1700)})()`;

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
