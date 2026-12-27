import { ImageResponse } from "next/og";

export const alt = "MockSocial. Write one chat. See it in twelve apps.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const LINES = [
  { text: "did you feed the cat", me: false },
  { text: "define feed", me: true },
  { text: "he ordered for himself", me: true },
  { text: "on MY account??", me: false },
];

/** The site's display font. Google sends a TTF, the format ImageResponse reads, to clients it doesn't know. */
async function loadGabarito() {
  const css = await fetch("https://fonts.googleapis.com/css2?family=Gabarito:wght@700").then((r) => r.text());
  const url = css.match(/src: url\((.+?)\) format\('truetype'\)/)?.[1];
  if (!url) throw new Error("Google Fonts did not return a TTF for Gabarito");
  return fetch(url).then((r) => r.arrayBuffer());
}

export default async function OpenGraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", background: "#f1f0f5", color: "#17151f", padding: 72, gap: 56 }}>
        <div style={{ display: "flex", flexDirection: "column", width: 560 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 36, fontWeight: 700 }}>
            <svg width="56" height="56" viewBox="0 0 32 32">
              <path fill="#17151f" d="M10 3h9a7 7 0 0 1 7 7v3a7 7 0 0 1-7 7H4.500A1.500 1.500 0 0 1 3 18.500V10a7 7 0 0 1 7-7z" />
              <path fill="#ff5c2e" stroke="#f1f0f5" strokeWidth="2" d="M14.500 11H23a7 7 0 0 1 7 7v10.500a1.500 1.500 0 0 1-1.500 1.500h-14A7.500 7.500 0 0 1 7 22.500v-4a7.500 7.500 0 0 1 7.500-7.500z" />
            </svg>
            MockSocial
          </div>
          <div style={{ marginTop: 48, fontSize: 84, fontWeight: 700, lineHeight: 1, letterSpacing: -3 }}>Write one chat. See it in twelve apps.</div>
        </div>
        <div style={{ display: "flex", flex: 1, flexDirection: "column", justifyContent: "center", gap: 14, height: 486, padding: 36, background: "#ff5c2e", borderRadius: "72px 72px 20px 72px" }}>
          {LINES.map(({ text, me }) => (
            <div
              key={text}
              style={{
                display: "flex",
                alignSelf: me ? "flex-end" : "flex-start",
                padding: "18px 26px",
                fontSize: 30,
                background: me ? "#1d0b04" : "#ffffff",
                color: me ? "#ffffff" : "#17151f",
                borderRadius: me ? "30px 30px 8px 30px" : "30px 30px 30px 8px",
              }}
            >
              {text}
            </div>
          ))}
        </div>
      </div>
    ),
    { ...size, fonts: [{ name: "Gabarito", data: await loadGabarito(), weight: 700 }] },
  );
}
