import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { SPINE_TONES } from "@/lib/spine";

const css = readFileSync("src/app/globals.css", "utf8");

function luminance(token: string): number {
  const hex = new RegExp(`--${token}: #([0-9a-f]{6});`).exec(css)?.[1];
  if (!hex) throw new Error(`Không thấy màu --${token}`);
  const [r, g, b] = [0, 2, 4].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (light + 0.05) / (dark + 0.05);
}

describe("tương phản chữ tối thiểu 4.5:1", () => {
  it.each([
    ["parchment", "night"],
    ["parchment", "leather"],
    ["brass", "night"],
    ["brass", "leather"],
    ["ink", "parchment"],
    ["ink", "vellum"],
    ["wax", "parchment"],
    ["verdigris", "parchment"],
    ["vellum", "wax"],
    ...SPINE_TONES.map((tone) => ["parchment", tone]),
  ] as [string, string][])("%s trên %s", (text, background) => {
    expect(contrast(text, background)).toBeGreaterThanOrEqual(4.5);
  });
});
