import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { parseCsv } from "@/lib/import/csv";
import { detectDateFormat, detectProfile } from "@/lib/import/detect";
import { normalizeRow } from "@/lib/import/normalizeRow";
import { BUILTIN_PROFILES } from "@/lib/import/profiles";

const headersOf = (f: string) =>
  parseCsv(fs.readFileSync(`tests/fixtures/${f}`, "utf8")).headers;

describe("detectProfile", () => {
  it("finds Chase card", () =>
    expect(detectProfile(headersOf("chase.csv"), BUILTIN_PROFILES)?.name).toBe(
      "Chase (card)",
    ));
  it("finds Bank of America", () =>
    expect(detectProfile(headersOf("bofa.csv"), BUILTIN_PROFILES)?.name).toBe(
      "Bank of America",
    ));
  it("finds Amex", () =>
    expect(detectProfile(headersOf("amex.csv"), BUILTIN_PROFILES)?.name).toBe(
      "American Express",
    ));
  it("uses Apple Card transaction dates and reverses the export signs", () => {
    const { headers, rows } = parseCsv(
      fs.readFileSync("tests/fixtures/apple-card.csv", "utf8"),
    );
    const profile = detectProfile(headers, BUILTIN_PROFILES);
    expect(profile?.name).toBe("Apple Card");
    if (!profile) throw new Error("Expected Apple Card profile");
    expect(rows.map((row, i) => normalizeRow(row, profile, i))).toMatchObject([
      {
        ok: true,
        row: {
          date: "2026-01-31",
          amountCents: -2495,
          rawDescription: "DEMO BOOKS, SPRINGFIELD IL",
        },
      },
      { ok: true, row: { date: "2026-02-04", amountCents: 350 } },
      { ok: true, row: { date: "2026-02-13", amountCents: 2145 } },
    ]);
  });
  it("returns null for unknown", () =>
    expect(
      detectProfile(headersOf("unknown.csv"), BUILTIN_PROFILES),
    ).toBeNull());
});

describe("detectDateFormat", () => {
  it("ISO", () =>
    expect(detectDateFormat(["2026-03-04"])).toEqual({
      format: "YMD",
      ambiguous: false,
    }));
  it("day > 12 in first slot means DMY", () =>
    expect(detectDateFormat(["31/03/2026", "01/04/2026"])).toEqual({
      format: "DMY",
      ambiguous: false,
    }));
  it("day > 12 in second slot means MDY", () =>
    expect(detectDateFormat(["03/14/2026"])).toEqual({
      format: "MDY",
      ambiguous: false,
    }));
  it("all ≤12 is ambiguous, defaults MDY", () =>
    expect(detectDateFormat(["03/04/2026", "05/06/2026"])).toEqual({
      format: "MDY",
      ambiguous: true,
    }));
});
