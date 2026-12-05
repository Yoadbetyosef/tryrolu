import type { Metadata } from "next";

export const metadata: Metadata = { title: "Rolu — phone preview", robots: { index: false, follow: false } };

// Preview tool: the home page inside a phone frame, with the full-screen photo options switch.
export default function PhonePreview() {
  return (
    <div className={"phs"}>
      <div className={"phs-f"}>
        <iframe src={"/?mm=1&hs=0"} title={"Rolu on a phone"} />
      </div>
    </div>
  );
}
