import { ImageResponse } from "next/og";

export const runtime = "edge";

export async function GET() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "#0a0a0a",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        <div style={{ fontSize: 80, marginBottom: 16 }}>🔥</div>
        <div
          style={{
            fontSize: 64,
            fontWeight: 900,
            color: "white",
            letterSpacing: "-3px",
          }}
        >
          Burn<span style={{ color: "#f97316" }}>Rate</span>
        </div>
        <div
          style={{
            fontSize: 28,
            color: "#6B7280",
            marginTop: 16,
          }}
        >
          How much is this meeting costing?
        </div>
        <div
          style={{
            display: "flex",
            gap: 40,
            marginTop: 48,
          }}
        >
          <div style={{ textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center" }}>
            <div style={{ fontSize: 48, fontWeight: 800, color: "#f97316", fontFamily: "monospace" }}>$347.52</div>
            <div style={{ fontSize: 16, color: "#6B7280", marginTop: 4 }}>and counting...</div>
          </div>
        </div>
        <div
          style={{
            position: "absolute",
            bottom: 40,
            fontSize: 18,
            color: "#4B5563",
          }}
        >
          This meeting could&apos;ve been an email.
        </div>
      </div>
    ),
    { width: 1200, height: 630 }
  );
}
