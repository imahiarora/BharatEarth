import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { TimelineChart } from "@/simulation/components/TimelineChart";
import type { MetricSnapshot } from "@/simulation/types";

describe("TimelineChart", () => {
  it("renders an SVG for a simple timeline without throwing", () => {
    const timeline: MetricSnapshot[] = [
      { month: 0, values: { TRAFFIC: 55 } as MetricSnapshot["values"] },
      { month: 1, values: { TRAFFIC: 52 } as MetricSnapshot["values"] },
      { month: 2, values: { TRAFFIC: 48 } as MetricSnapshot["values"] },
    ];

    render(<TimelineChart timeline={timeline} metric="TRAFFIC" />);

    expect(screen.getByRole("img", { name: /TRAFFIC timeline chart/i })).toBeInTheDocument();
    expect(screen.getByText("Month 0")).toBeInTheDocument();
    expect(screen.getByText("Month 2")).toBeInTheDocument();
  });
});
