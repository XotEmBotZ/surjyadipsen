import { describe, expect, test } from "bun:test";
import { sortProjects } from "./utils";

describe("sortProjects", () => {
  test("places ongoing projects before completed ones and sorts by start date descending", () => {
    const input = [
      {
        id: "old",
        entry: { dateRange: { start: "2023-01-01", end: "2023-06-01" } },
      },
      {
        id: "ongoing-old",
        entry: { dateRange: { start: "2022-05-01", end: null } },
      },
      {
        id: "recent",
        entry: { dateRange: { start: "2025-02-01", end: "2025-08-01" } },
      },
      { id: "ongoing-new", entry: { dateRange: { start: "2024-03-01" } } },
    ];

    const result = sortProjects(input).map((p) => p.id);
    expect(result).toEqual(["ongoing-new", "ongoing-old", "recent", "old"]);
  });

  test("does not mutate the input array", () => {
    const input = [
      {
        id: "b",
        entry: { dateRange: { start: "2023-01-01", end: "2023-02-01" } },
      },
      {
        id: "a",
        entry: { dateRange: { start: "2024-01-01", end: "2024-02-01" } },
      },
    ];
    sortProjects(input);
    expect(input.map((p) => p.id)).toEqual(["b", "a"]);
  });
});
