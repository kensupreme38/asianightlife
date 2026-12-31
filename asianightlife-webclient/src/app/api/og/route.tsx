import { ImageResponse } from "next/og";
import type { NextRequest } from "next/server";

export const runtime = "edge";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const title = (searchParams.get("title") || "Asia Night Life").slice(0, 80);
  const subtitle = (searchParams.get("subtitle") || "Verified Nightlife Booking • 24/7 WhatsApp Concierge").slice(0, 110);
  const badge = (searchParams.get("badge") || "ASIA NIGHT LIFE").slice(0, 40);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "60px 72px",
          background:
            "linear-gradient(135deg, #09090b 0%, #1a0b1e 48%, #2e0d1d 100%)",
          color: "#ffffff",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            <div
              style={{
                width: "52px",
                height: "52px",
                borderRadius: "12px",
                background: "linear-gradient(135deg, #f97316, #ec4899)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "22px",
                fontWeight: 800,
                color: "#ffffff",
              }}
            >
              ANL
            </div>
            <span style={{ fontSize: "26px", fontWeight: 700, letterSpacing: "0.04em", color: "#f8fafc" }}>
              ASIA NIGHT LIFE
            </span>
          </div>
          <div
            style={{
              padding: "8px 20px",
              borderRadius: "999px",
              background: "rgba(251, 146, 60, 0.18)",
              border: "1px solid rgba(251, 146, 60, 0.45)",
              color: "#fdba74",
              fontSize: "20px",
              fontWeight: 700,
            }}
          >
            {badge}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div
            style={{
              fontSize: title.length > 36 ? "50px" : "60px",
              fontWeight: 800,
              lineHeight: 1.12,
              background: "linear-gradient(90deg, #ffffff 0%, #fda4af 60%, #fb923c 100%)",
              backgroundClip: "text",
              color: "transparent",
            }}
          >
            {title}
          </div>
          <div style={{ fontSize: "28px", color: "#cbd5e1", lineHeight: 1.35 }}>
            {subtitle}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px solid rgba(255,255,255,0.16)",
            paddingTop: "22px",
            fontSize: "22px",
            color: "#94a3b8",
          }}
        >
          <span>24/7 WhatsApp Concierge • Verified Venues</span>
          <span style={{ color: "#fb923c", fontWeight: 700 }}>asianightlife.sg</span>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      headers: {
        "Cache-Control": "public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400",
      },
    }
  );
}
