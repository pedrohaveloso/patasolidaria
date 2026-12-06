import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { formatDate, pluralizeUnit, today } from "../src/ui.js";

describe("formatDate", () => {
  it("turns an ISO date into the Brazilian format", () => {
    expect(formatDate("2026-11-07")).toBe("07/11/2026");
  });
});

describe("pluralizeUnit", () => {
  it.each([
    ["saco", 1, "saco"],
    ["saco", 6, "sacos"],
    ["sachê", 12, "sachês"],
    ["unidade", 2, "unidades"],
    ["galão", 1, "galão"],
    ["galão", 2, "galões"],
  ])("%s with %i gives %s", (unit, quantity, expected) => {
    expect(pluralizeUnit(unit, quantity)).toBe(expected);
  });
});

describe("today", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("uses the local calendar day, padded to AAAA-MM-DD", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 0, 5, 23, 30));
    expect(today()).toBe("2026-01-05");
  });
});
