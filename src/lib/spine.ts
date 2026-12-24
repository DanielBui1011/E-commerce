export const SPINE_TONES = ["leather", "verdigris", "saddle", "umber", "moss"] as const;
export type SpineTone = (typeof SPINE_TONES)[number];

/** Chiều cao và màu gáy suy ra từ mã môn, nên server và client luôn vẽ giống nhau. */
export function spineLook(code: string): { height: number; tone: SpineTone } {
  // FNV-1a, có trộn bit cuối để các mã liền nhau (KT01, KT02) không ra cùng một dáng
  let hash = 0x811c9dc5;
  for (const char of code) {
    hash = Math.imul(hash ^ char.codePointAt(0)!, 0x01000193);
  }
  hash = Math.imul(hash ^ (hash >>> 15), 0x85ebca6b);
  hash = (hash ^ (hash >>> 13)) >>> 0;

  return {
    height: 288 + (hash % 6) * 16,
    tone: SPINE_TONES[(hash >>> 8) % SPINE_TONES.length] ?? "leather",
  };
}
