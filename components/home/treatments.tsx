// Ported from the static home page. Markup only; behaviour lives in lib/legacy/home.js.
import { CardsStage } from "@/components/home/cards-stage";
import { TreatmentCards } from "@/components/home/treatment-cards";

export function Treatments() {
  return (
    <>
      <section className={"ice"} id={"treat"}><div className={"frost"} aria-hidden={"true"}><b></b><i></i><video className={"frost-film"} src={"/assets/vid/rolu-home-film-soft.mp4"} muted loop playsInline preload={"none"} /><canvas className={"frost-mirror"}></canvas></div><CardsStage /><div className={"rowc"} id={"rowc"} tabIndex={0} aria-label={"Treatments"}><TreatmentCards /></div><p className={"t-fn fn"}>{"Prescription products require an online consultation with a licensed provider, who decides whether treatment is appropriate. Compounded drug products are not approved or evaluated for safety, effectiveness, or quality by the FDA."}</p></section><div className={"strip t-h2"} aria-label={"The Washington Times, USA Today, Miami Herald, Benzinga, Forbes"}><div aria-hidden={"true"}><span>{"The Washington Times"}</span><span>{"USA Today"}</span><span>{"Miami Herald"}</span><span>{"Benzinga"}</span><span>{"Forbes"}</span><span>{"The Washington Times"}</span><span>{"USA Today"}</span><span>{"Miami Herald"}</span><span>{"Benzinga"}</span><span>{"Forbes"}</span><span>{"The Washington Times"}</span><span>{"USA Today"}</span><span>{"Miami Herald"}</span><span>{"Benzinga"}</span><span>{"Forbes"}</span><span>{"The Washington Times"}</span><span>{"USA Today"}</span><span>{"Miami Herald"}</span><span>{"Benzinga"}</span><span>{"Forbes"}</span></div></div>
    </>
  );
}
