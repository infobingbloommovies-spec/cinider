import { useEffect } from "react";

const FOCUS_SELECTOR = '[data-tv-focus="true"]';

const isVisible = (element: HTMLElement) => {
  const rect = element.getBoundingClientRect();
  const style = window.getComputedStyle(element);
  return rect.width > 0 && rect.height > 0 && style.visibility !== "hidden" && style.display !== "none";
};

const focusTarget = (element: HTMLElement) => {
  element.focus({ preventScroll: true });
  element.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "nearest" });
};

export const useTheaterRemoteNavigation = () => {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) return;

      const target = event.target as HTMLElement | null;
      if (target?.matches("input, textarea, select") || target?.isContentEditable) return;

      const candidates = Array.from(document.querySelectorAll<HTMLElement>(FOCUS_SELECTOR)).filter(isVisible);
      if (candidates.length === 0) return;

      const current = target?.closest<HTMLElement>(FOCUS_SELECTOR);
      if (!current) {
        event.preventDefault();
        focusTarget(candidates[0]);
        return;
      }

      const currentRect = current.getBoundingClientRect();
      const currentX = currentRect.left + currentRect.width / 2;
      const currentY = currentRect.top + currentRect.height / 2;
      const horizontal = event.key === "ArrowLeft" || event.key === "ArrowRight";
      const direction = event.key === "ArrowLeft" || event.key === "ArrowUp" ? -1 : 1;

      const next = candidates
        .filter((candidate) => candidate !== current)
        .map((candidate) => {
          const rect = candidate.getBoundingClientRect();
          const x = rect.left + rect.width / 2;
          const y = rect.top + rect.height / 2;
          const primary = horizontal ? x - currentX : y - currentY;
          if (Math.sign(primary) !== direction || Math.abs(primary) < 4) return null;
          const secondary = horizontal ? Math.abs(y - currentY) : Math.abs(x - currentX);
          return { candidate, score: Math.abs(primary) + secondary * 2.4 };
        })
        .filter((entry): entry is { candidate: HTMLElement; score: number } => entry !== null)
        .sort((a, b) => a.score - b.score)[0]?.candidate;

      if (!next) return;
      event.preventDefault();
      focusTarget(next);
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);
};