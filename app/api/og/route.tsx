import { ImageResponse } from "next/og";

export const runtime = "edge";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const rawName = searchParams.get("to") ?? "Guest";
  const guestName = rawName
    .trim()
    .replace(/[\u0000-\u001F\u007F]/g, "")
    .slice(0, 80) || "Guest";

  return new ImageResponse(
    (
      <div
        style={{
          width: "1200",
          height: "630",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#FAF8F5",
          color: "#2D3E34",
          fontFamily: "Georgia, serif",
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 38,
            border: "2px solid #B89758",
            borderRadius: 18,
          }}
        />
        <div
          style={{
            width: 1080,
            height: 510,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            textAlign: "center",
            border: "1px solid #E6E0D6",
            borderRadius: 14,
            background: "#FFFFFF",
          }}
        >
          <div
            style={{
              width: 112,
              height: 112,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              borderRadius: "999px",
              borderWidth: 3,
              borderStyle: "double",
              borderColor: "#B89758",
              fontSize: 48,
              letterSpacing: 4,
              marginBottom: 22,
            }}
          >
            R &amp; N
          </div>
          <div style={{ fontSize: 24, color: "#B89758", letterSpacing: 8, marginBottom: 10 }}>
            THE WEDDING OF
          </div>
          <div style={{ fontSize: 66, lineHeight: 1, marginBottom: 16 }}>Raka &amp; Nadya</div>
          <div style={{ fontSize: 30, color: "#5C635F", marginBottom: 14 }}>
            Sabtu, 12 Desember 2026
          </div>
          <div
            style={{
              display: "flex",
              maxWidth: 820,
              padding: "14px 32px",
              borderTop: "1px solid #E6E0D6",
              borderBottom: "1px solid #E6E0D6",
              fontSize: 28,
              color: "#2D3E34",
            }}
          >
            Untuk: {guestName}
          </div>
        </div>
      </div>
    ),
    { width: 1200, height: 630 }
  );
}
