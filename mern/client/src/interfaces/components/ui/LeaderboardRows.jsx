import { useEffect, useRef, useState } from "react";

const avatarColors = [
  "bg-[#e6daf8]",
  "bg-[#f6dc9a]",
  "bg-[#bcd9ee]",
  "bg-[#c5dfb3]",
  "bg-[#efd1b8]",
];

const medalColors = [
  { medal: "bg-[#f4c542]", ribbon: "bg-[#e6ad18]" },
  { medal: "bg-[#c4d0d8]", ribbon: "bg-[#a9b8c2]" },
  { medal: "bg-[#d69a5d]", ribbon: "bg-[#bd7d41]" },
];

export default function LeaderboardRows({
  entries,
  compact = false,
  currentUserId,
}) {
  const [isScrolling, setIsScrolling] = useState(false);
  const scrollTimeout = useRef(null);

  useEffect(() => () => clearTimeout(scrollTimeout.current), []);

  function handleScroll() {
    setIsScrolling(true);
    clearTimeout(scrollTimeout.current);
    scrollTimeout.current = setTimeout(() => setIsScrolling(false), 700);
  }

  return (
    <ol
      onScroll={handleScroll}
      style={
        compact
          ? { maxHeight: "min(35rem, calc(100dvh - 12rem))" }
          : undefined
      }
      className={`auto-hide-scrollbar max-h-[35rem] overflow-y-auto divide-y divide-stone-100 ${
        compact ? "" : "border-t border-stone-200"
      } ${isScrolling ? "is-scrolling" : ""}`}
    >
      {entries.map(({ userId, username, totalPoints, rank }, index) => {
        const position = rank ?? index + 1;
        const medal = medalColors[position - 1];
        const isCurrentUser =
          currentUserId != null && userId === currentUserId;

        return (
          <li
            key={userId}
            aria-current={isCurrentUser ? "true" : undefined}
            className={`grid min-h-14 items-center py-2 ${
              compact
                ? "grid-cols-[32px_32px_minmax(0,1fr)_auto] gap-x-1 px-3"
                : "grid-cols-[32px_40px_minmax(0,1fr)_auto] gap-3 px-4"
            } ${
              isCurrentUser
                  ? "bg-[var(--selection)]"
                : ""
            }`}
          >
            {medal ? (
              <span
                className="relative grid size-8 shrink-0 place-items-center"
                role="img"
                aria-label={`Rank ${position}`}
              >
                <span
                  aria-hidden="true"
                  className={`absolute bottom-0 left-1/2 h-4 w-5 -translate-x-1/2 ${medal.ribbon}`}
                  style={{
                    clipPath:
                      "polygon(0 0, 100% 0, 100% 100%, 50% 72%, 0 100%)",
                  }}
                />
                <span
                  aria-hidden="true"
                  className={`relative z-10 grid size-6 place-items-center rounded-full text-xs font-extrabold text-white ${medal.medal}`}
                >
                  {position}
                </span>
              </span>
            ) : (
              <span className="text-center text-base font-extrabold text-[var(--selection-text)]">
                {position}
              </span>
            )}

            <span
              aria-hidden="true"
              className={`grid shrink-0 place-items-center rounded-full font-bold text-[#24413B] ${
                compact ? "size-8 text-sm" : "size-10 text-base"
              } ${avatarColors[index % avatarColors.length]}`}
            >
              {username.charAt(0).toUpperCase()}
            </span>

            <span
              className={`min-w-0 break-words font-bold text-[#333] ${
                compact ? "text-sm" : "text-lg"
              }`}
            >
              {username}
            </span>
            <span
              className={`whitespace-nowrap text-right font-normal text-stone-500 ${
                compact ? "text-sm" : "text-lg"
              }`}
            >
              {totalPoints} pts
            </span>
          </li>
        );
      })}
    </ol>
  );
}
