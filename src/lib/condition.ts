export type Condition = 1 | 2 | 3 | 4 | 5;

export const CONDITION_LABELS: Record<Condition, string> = {
  5: "Như mới",
  4: "Tốt",
  3: "Khá",
  2: "Cũ",
  1: "Rất cũ",
};
