// Ported from the static home page. Markup only; behaviour lives in lib/legacy/home.js.

export function SiteHeader() {
  return (
    <>
      <header className={"menu"}><a className={"lk"} href={"#top"} aria-label={"Rolu home"}><svg className={"mk m1"} viewBox={"0 0 200 200"}><use href={"#mk"} /></svg><svg className={"wm"} viewBox={"0 0 1835 690"}><use href={"#rolu"} /></svg><svg className={"mk m2"} viewBox={"0 0 200 200"}><use href={"#mk"} /></svg></a><a className={"mn mnl"} href={"#top"}>{"Menu"}</a><nav className={"cats"} aria-label={"Treatments"}><a href={"#treat"}><i>{"01"}</i>{"Weight loss"}</a><a href={"#treat"}><i>{"02"}</i>{"Men’s health"}</a><a href={"#treat"}><i>{"03"}</i>{"Testosterone"}</a><a href={"#treat"}><i>{"04"}</i>{"Women’s hormones"}</a><a href={"#treat"}><i>{"05"}</i>{"Peptides"}</a><a href={"#treat"}><i>{"06"}</i>{"Longevity"}</a></nav><div className={"acts"}><a className={"mn mnr"} href={"#top"}>{"Menu"}</a><a className={"lg"} href={"#top"}>{"Log in"}</a><a className={"pill"} href={"https://tryrolu.com/intake"}>{"Get started"}</a></div></header>
    </>
  );
}
