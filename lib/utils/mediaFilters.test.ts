import { describe, expect, it } from "vitest";
import {
  buildMediaQueryString,
  hasActiveMediaFilters,
  parseMediaSearchParams,
} from "./mediaFilters";

describe("media filters", () => {
  it("parses supported filter values and defaults invalid values safely", () => {
    expect(
      parseMediaSearchParams({
        kind: "video",
        tournamentId: " demo-tourn-02 ",
        page: "3.8",
      }),
    ).toEqual({
      kind: "video",
      tournamentId: "demo-tourn-02",
      memberId: undefined,
      tag: undefined,
      page: 3,
    });
    expect(parseMediaSearchParams({ kind: "audio", page: "0" })).toEqual({
      kind: undefined,
      tournamentId: undefined,
      memberId: undefined,
      tag: undefined,
      page: 1,
    });
  });

  it("builds a shareable combined filter URL and detects active filters", () => {
    const filters = parseMediaSearchParams({
      kind: "image",
      tournamentId: "demo-tourn-04",
    });

    expect(buildMediaQueryString(filters)).toBe(
      "?kind=image&tournamentId=demo-tourn-04",
    );
    expect(hasActiveMediaFilters(filters)).toBe(true);
    expect(
      hasActiveMediaFilters(parseMediaSearchParams({})),
    ).toBe(false);
  });
});
