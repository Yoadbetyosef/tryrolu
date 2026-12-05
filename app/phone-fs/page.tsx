import type { Metadata } from "next";

export const metadata: Metadata = { title: "Rolu — phone preview", robots: { index: false, follow: false } };

// Preview tool: the home page inside a phone frame, with the full-screen photo options switch.
export default function PhonePreview() {
  return (
    <div className={"phs"} style={{ paddingRight: 0 }}>
      <div className={"phs-f"}>
        <iframe src={"/?fs=a"} title={"Rolu on a phone"} />
      </div>
    </div>
  );
}
