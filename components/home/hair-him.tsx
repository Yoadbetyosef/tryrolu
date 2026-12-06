// Hair block (preview, 5 Dec 2026): his photo in a section of its own, built like the sex and weight-loss blocks
// (same header, same full-width rounded frame, same white words on the photo). Site parts and sizes only.
// Designs by html[data-hh]: 1 grey section, like weight loss · 2 the section itself in the photo's deep blue
// · 3 the photo is the whole section, the header sits on its blue. html[data-hhm="1"] = mirror image.
// The photo is his own file, whole and untouched; --z --x --y --fh (zoom, position, frame height) are his to set.
export function HairHim() {
  return (
    <section className={"hh"} id={"hair"}>
      <div className={"hh-t"}>
        <span className={"bs-tag"}>{"hair regrowth"}</span>
        <h2 className={"hh-h"}>{"Grow back more of "}<em>{"you"}</em>{"."}</h2>
        <p className={"hh-p"}>{"Prescription hair regrowth, for her and for him."}</p>
        <a className={"pill"} href={"https://tryrolu.com/intake"}>{"Get started"}</a>
      </div>
      <div className={"hh-f"}>
        <div className={"hh-i"}><img src={"/assets/img/hair-him-1.webp"} alt={"A man with curly hair laughing, a yellow Rolu tablet between his teeth"} loading={"lazy"} decoding={"async"} /></div>
        <div className={"hh-w"}>
          <p className={"hh-k"}>{"Rx only · For her and for him"}</p>
          <strong className={"hh-b"}>{"More hair."}<br />{"More you."}</strong>
        </div>
        <div className={"hh-o"}>
          <span className={"bs-tag"}>{"hair regrowth"}</span>
          <h2 className={"hh-h"}>{"Grow back more of "}<em>{"you"}</em>{"."}</h2>
          <p className={"hh-p"}>{"Prescription hair regrowth, for her and for him."}</p>
          <a className={"pill"} href={"https://tryrolu.com/intake"}>{"Get started"}</a>
        </div>
      </div>
    </section>
  );
}
