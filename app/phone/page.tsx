import type { Metadata } from "next";

export const metadata: Metadata = { title: "Rolu — phone studio", robots: { index: false, follow: false } };

// Preview tool: the home page inside a phone frame, with the pair studio panel beside it.
export default function PhoneStudio() {
  return (
    <div className={"phs"}>
      <div className={"phs-f"}>
        <iframe src={"/?psf=1"} title={"Rolu on a phone"} />
      </div>
    </div>
  );
}
