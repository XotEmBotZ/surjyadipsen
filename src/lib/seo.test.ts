import { describe, expect, test } from "bun:test";
import { getAbsoluteUrl, getBreadcrumbSchema, getSiteUrl } from "./seo";

describe("seo helpers", () => {
  test("returns normalized site URL", () => {
    expect(getSiteUrl().endsWith("/")).toBe(false);
  });

  test("normalizes relative paths to absolute URLs", () => {
    expect(getAbsoluteUrl("/posts/test")).toBe(`${getSiteUrl()}/posts/test`);
    expect(getAbsoluteUrl("posts/test")).toBe(`${getSiteUrl()}/posts/test`);
    expect(getAbsoluteUrl("https://example.com/a")).toBe(
      "https://example.com/a"
    );
    expect(getAbsoluteUrl(null)).toBeUndefined();
  });

  test("builds BreadcrumbList schema with 1-based positions", () => {
    const schema = getBreadcrumbSchema([
      { name: "Home", item: "/" },
      { name: "Posts", item: "/posts" },
    ]);
    expect(schema["@type"]).toBe("BreadcrumbList");
    expect(schema.itemListElement[0].position).toBe(1);
    expect(schema.itemListElement[1].position).toBe(2);
    expect(schema.itemListElement[1].item).toBe(`${getSiteUrl()}/posts`);
  });
});
