import { describe, expect, it } from "vitest";
import { clamp, cn, formatCoordinate, formatISTClock, formatMissionDate } from "@/lib/utils";

describe("cn", () => {
  it("merges class names and resolves Tailwind conflicts", () => {
    expect(cn("px-2", "px-4")).toBe("px-4");
    expect(cn("text-ink-primary", "font-medium")).toBe("text-ink-primary font-medium");
  });
});

describe("clamp", () => {
  it("keeps values within the given bounds", () => {
    expect(clamp(5, 0, 10)).toBe(5);
    expect(clamp(-5, 0, 10)).toBe(0);
    expect(clamp(15, 0, 10)).toBe(10);
  });
});

describe("formatCoordinate", () => {
  it("formats a lat/lng pair with hemisphere suffixes", () => {
    expect(formatCoordinate(22.3511, 78.6677)).toBe("22.3511°N 78.6677°E");
    expect(formatCoordinate(-22.3511, -78.6677)).toBe("22.3511°S 78.6677°W");
  });
});

describe("formatISTClock", () => {
  it("formats a date as a 24-hour IST clock reading", () => {
    const date = new Date("2026-07-31T10:30:00Z");
    expect(formatISTClock(date)).toMatch(/^\d{2}:\d{2}:\d{2}$/);
  });
});

describe("formatMissionDate", () => {
  it("formats a date in the compact mission style", () => {
    const date = new Date("2026-07-31T10:30:00Z");
    expect(formatMissionDate(date)).toMatch(/^\d{2} [A-Z]{3} \d{4}$/);
  });
});
