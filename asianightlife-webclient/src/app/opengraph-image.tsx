import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "Asia Night Life — Verified KTVs, Clubs & VIP Lounges in Southeast Asia";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background:
            "linear-gradient(135deg, #09090b 0%, #1a0b1e 48%, #2e0d1d 100%)",
          color: "#ffffff",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "16px",
          }}
        >
          <div
            style={{
              width: "56px",
              height: "56px",
              borderRadius: "14px",
              background: "linear-gradient(135deg, #f97316, #ec4899)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "24px",
              fontWeight: 800,
              color: "#ffffff",
            }}
          >
            ANL
          </div>
          <span
            style={{
              fontSize: "28px",
              fontWeight: 700,
              letterSpacing: "0.04em",
              color: "#f8fafc",
            }}
          >
            ASIA NIGHT LIFE
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div
            style={{
              fontSize: "60px",
              fontWeight: 800,
              lineHeight: 1.12,
              background: "linear-gradient(90deg, #ffffff 0%, #fda4af 60%, #fb923c 100%)",
              backgroundClip: "text",
              color: "transparent",
            }}
          >
            Singapore &amp; Southeast Asia Nightlife Booking
          </div>
          <div
            style={{
              fontSize: "28px",
              color: "#cbd5e1",
              lineHeight: 1.4,
            }}
          >
            Verified KTVs • Nightclubs • Live Houses • VIP Lounges
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px solid rgba(255,255,255,0.16)",
            paddingTop: "24px",
            fontSize: "22px",
            color: "#94a3b8",
          }}
        >
          <span>Singapore • Vietnam • Thailand • Malaysia</span>
          <span style={{ color: "#fb923c", fontWeight: 700 }}>asianightlife.sg</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
