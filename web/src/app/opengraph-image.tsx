import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const alt = "Ferrum Files: native Linux file manager and disk cleaner in Rust";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const BARS = [
  { label: "Build & Deps", pct: 46, color: "#f97316" },
  { label: "Videos", pct: 28, color: "#a78bfa" },
  { label: "Archives", pct: 14, color: "#fbbf24" },
  { label: "Code", pct: 12, color: "#34d399" },
];

export default async function OpengraphImage() {
  const iconData = await readFile(join(process.cwd(), "public", "ferrum-icon.png"));
  const iconSrc = `data:image/png;base64,${iconData.toString("base64")}`;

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
          background: "#0a0b0e",
          color: "#f3f5f8",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
          <img src={iconSrc} width={88} height={88} alt="" />
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ fontSize: 46, fontWeight: 700 }}>Ferrum Files</span>
            <span style={{ fontSize: 24, color: "#60a5fa" }}>Rust + Tauri v2 · Linux</span>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              fontSize: 48,
              fontWeight: 700,
              lineHeight: 1.15,
            }}
          >
            <span>Dolphin power, Windows 11 clarity,</span>
            <span>built-in disk intelligence.</span>
          </div>
          <span style={{ fontSize: 26, color: "#a6afbf" }}>
            Folder weight by file type · Dev Bloat cleaner · BLAKE3 duplicates
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ display: "flex", width: "100%", height: 22, borderRadius: 11, overflow: "hidden" }}>
            {BARS.map((bar) => (
              <div key={bar.label} style={{ width: `${bar.pct}%`, background: bar.color }} />
            ))}
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 22, color: "#a6afbf" }}>
            <span>$ curl -fsSL …/install.sh | bash</span>
            <span>MIT · 0 telemetry</span>
          </div>
        </div>
      </div>
    ),
    size,
  );
}
