// Hair block (preview, 5 Dec 2026): his photo, large, inside a pill shape. Site parts and sizes only (same header as weight loss).
// Designs by html[data-hp]: 1 one wide pill · 2 two pills, the photo and its mirror image facing each other · 3 one upright pill
// · 4 a two-tone capsule (photo half, Sky half with the words). html[data-hpm="1"] shows the mirror image.
// The photo is his own file, whole and untouched; zoom / position / size are CSS variables on .hp (--z --x --y --s) so he can set them himself.
const SRC = "/assets/img/hair-him-pill-1.webp";
const ALT = "A man with curly hair laughing, a yellow Rolu tablet between his teeth";
function Pill({ cls }: { cls: string }) {
  return (<div className={"hp-pl " + cls}><div className={"hp-i"}><img src={SRC} alt={cls === "b" ? "" : ALT} loading={"lazy"} decoding={"async"} /></div></div>);
}
export function HairPill() {
  return (
    <section className={"hp"} id={"hair"}>
      <div className={"hp-t"}>
        <span className={"bs-tag"}>{"hair regrowth"}</span>
        <h2 className={"hp-h"}>{"Grow back more of "}<em>{"you"}</em>{"."}</h2>
        <p className={"hp-p"}>{"Prescription hair regrowth, for her and for him."}</p>
        <a className={"pill"} href={"https://tryrolu.com/intake"}>{"Get started"}</a>
      </div>
      <div className={"hp-r"}>
        <Pill cls={"a"} />
        <Pill cls={"b"} />
        <div className={"hp-pl c"}>
          <p className={"hp-k"}>{"Rx only · For her and for him"}</p>
          <strong className={"hp-b"}>{"More hair."}<br />{"More you."}</strong>
          <a className={"pill"} href={"https://tryrolu.com/intake"}>{"Get started"}</a>
        </div>
      </div>
    </section>
  );
}
