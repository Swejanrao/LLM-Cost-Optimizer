import { ImageResponse } from "next/og";
import { getReport, money } from "@/lib/reports";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "LLM savings report";

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const report = await getReport((await params).id);
  const headline = report ? `Save ${money(report.annual)} a year` : "LLM Cost Optimizer";
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", background: "#1e3a8a", color: "white" }}>
        <div style={{ fontSize: 84 }}>{headline}</div>
        <div style={{ fontSize: 36, marginTop: 24 }}>Estimated LLM API costs</div>
      </div>
    ),
    size,
  );
}
