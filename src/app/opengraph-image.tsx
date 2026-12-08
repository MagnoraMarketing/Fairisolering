import { ImageResponse } from "next/og";

export const alt = "Fair Isolering – få et varmere hjem og spar på varmeregningen";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OG() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, background: "#163024", color: "#fff", fontFamily: "serif" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 34 }}>
          <div style={{ width: 64, height: 64, borderRadius: 18, background: "#2a4f3d", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 36, color: "#e7a77c" }}>⌂</div>
          Fair Isolering
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 76, lineHeight: 1.05, maxWidth: 980 }}>Få et varmere hjem – og spar på varmeregningen</div>
          <div style={{ marginTop: 28, fontSize: 32, color: "#c7dace", fontFamily: "sans-serif" }}>Beregn din isoleringspris ud fra BBR · fairisolering.dk</div>
        </div>
      </div>
    ),
    size,
  );
}
