import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { useMediaQuery } from "@/hooks";

interface RecommendationsPanelProps {
  recommendations: string[];
}

const CHARS_PER_SECOND = 42;

/** Sequentially "types out" each recommendation — the number of characters currently revealed
 * across all lines, joined by `\n` so the cadence reads as one continuous typing pass rather than
 * each line restarting from zero. Skips straight to fully revealed under reduced motion. */
function useTypewriter(fullText: string, enabled: boolean): number {
  const [revealed, setRevealed] = useState(enabled ? 0 : fullText.length);
  const frameRef = useRef<number>();

  useEffect(() => {
    if (!enabled) {
      setRevealed(fullText.length);
      return;
    }
    setRevealed(0);
    let last = performance.now();
    let accumulatedChars = 0;

    const step = (now: number) => {
      const elapsedSeconds = (now - last) / 1000;
      last = now;
      accumulatedChars += elapsedSeconds * CHARS_PER_SECOND;
      const wholeChars = Math.floor(accumulatedChars);
      if (wholeChars > 0) {
        accumulatedChars -= wholeChars;
        setRevealed((prev) => Math.min(fullText.length, prev + wholeChars));
      }
      frameRef.current = requestAnimationFrame(step);
    };
    frameRef.current = requestAnimationFrame(step);

    return () => {
      if (frameRef.current !== undefined) cancelAnimationFrame(frameRef.current);
    };
  }, [fullText, enabled]);

  return revealed;
}

export function RecommendationsPanel({ recommendations }: RecommendationsPanelProps) {
  const reduceMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const fullText = recommendations.join("\n");
  const revealedChars = useTypewriter(fullText, !reduceMotion);
  const isTyping = revealedChars < fullText.length;

  if (recommendations.length === 0) return null;

  let consumed = 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      className="surface-panel space-y-3 p-4"
    >
      <div className="flex items-center gap-1.5">
        <Sparkles className="h-3.5 w-3.5 text-azure-300" strokeWidth={1.75} />
        <p className="text-readout">AI Recommendations</p>
      </div>
      <ul className="space-y-2">
        {recommendations.map((recommendation, index) => {
          const start = consumed;
          const end = start + recommendation.length;
          consumed = end + 1; // +1 for the joining "\n"
          const visible = recommendation.slice(0, Math.max(0, Math.min(recommendation.length, revealedChars - start)));
          const lineIsTyping = isTyping && revealedChars > start && revealedChars < end;

          if (revealedChars <= start) return null;

          return (
            <li key={index} className="flex gap-2 text-xs leading-relaxed text-ink-secondary">
              <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-azure-300" />
              <span>
                {visible}
                {lineIsTyping && (
                  <span className="ml-0.5 inline-block h-3 w-[2px] animate-blink bg-azure-300 align-middle" />
                )}
              </span>
            </li>
          );
        })}
      </ul>
    </motion.div>
  );
}
