import { describe, expect, it } from "vitest";
import { renderSafeMarkdown } from "./markdown";

describe("renderSafeMarkdown", () => {
  it("escapes raw HTML and script tags", () => {
    const html = renderSafeMarkdown(
      'Hello <script>alert(1)</script> <img src=x onerror="alert(2)">',
    );
    expect(html).not.toContain("<script>");
    expect(html).not.toContain("<img");
    expect(html).toContain("&lt;script&gt;");
  });

  it("strips unsafe javascript: link protocols while keeping https links", () => {
    const html = renderSafeMarkdown(
      "[bad](javascript:alert(1)) and [good](https://example.com)",
    );
    expect(html).not.toContain("javascript:");
    expect(html).toContain('href="https://example.com/"');
  });

  it("renders headings, bold text, and lists", () => {
    const html = renderSafeMarkdown("## Update\n- **First** item");
    expect(html).toContain("<h2");
    expect(html).toContain("<strong>First</strong>");
    expect(html).toContain("<ul");
  });
});
