import { describe, expect, test } from "bun:test";
import {
  formatDotDate,
  formatIsoDate,
  formatLogTimestamp,
  formatMonthYear,
  formatShortDate,
  formatYear,
} from "./date";

describe("date helpers", () => {
  const sample = "2026-07-15T09:05:00.000Z";

  test("formats year", () => {
    expect(formatYear(sample)).toBe("2026");
  });

  test("formats ISO date", () => {
    expect(formatIsoDate(sample)).toBe("2026-07-15");
  });

  test("formats dot date", () => {
    expect(formatDotDate(sample)).toBe("2026.07.15");
  });

  test("formats short date", () => {
    expect(formatShortDate(sample)).toBe("Jul 15, 2026");
  });

  test("formats month and year", () => {
    expect(formatMonthYear(sample)).toBe("Jul,2026");
  });

  test("formats log timestamp in UTC", () => {
    expect(formatLogTimestamp(sample)).toBe("2026.07.15.0905.UTC");
  });
});
