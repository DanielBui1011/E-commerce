import { CONDITION_LABELS, type Condition } from "@/lib/condition";

const LEVELS: Condition[] = [1, 2, 3, 4, 5];

/** Viên sáng có mặt cắt và tô đặc, viên tắt chỉ còn ổ rỗng: phân biệt được mà không cần màu. */
function Gem({ lit }: { lit: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24">
      {lit ? (
        <>
          <path d="M7 3h10l5 6-10 12L2 9Z" fill="var(--verdigris)" stroke="var(--brass)" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M7 3 9 9l3 12 3-12 2-6-5 6Z" fill="#6fae97" fillOpacity=".75" />
          <path d="M7 3 2 9h7l3-6Z" fill="#c9ecdc" fillOpacity=".75" />
        </>
      ) : (
        <path
          d="M8.5 6h7L19 10l-7 8.5L5 10Z"
          fill="none"
          stroke="currentColor"
          strokeOpacity=".7"
          strokeWidth="1.25"
          strokeDasharray="2.5 2"
        />
      )}
    </svg>
  );
}

export function GemRating({ value, className = "" }: { value: Condition; className?: string }) {
  return (
    <span className={`inline-flex flex-wrap items-center gap-x-2.5 gap-y-1 ${className}`}>
      <span aria-hidden="true" className="inline-flex gap-0.5">
        {LEVELS.map((level) => (
          <Gem key={level} lit={level <= value} />
        ))}
      </span>
      <span className="font-extrabold">
        {CONDITION_LABELS[value]} ({value}/5)
      </span>
    </span>
  );
}
