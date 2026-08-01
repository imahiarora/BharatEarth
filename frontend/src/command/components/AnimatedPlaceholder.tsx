import { useEffect, useState } from "react";
import { EXAMPLE_PROMPTS } from "@/command/promptParser";

const TYPE_SPEED_MS = 45;
const DELETE_SPEED_MS = 25;
const HOLD_MS = 1500;
const PAUSE_MS = 400;

type Phase = "typing" | "holding" | "deleting" | "pausing";

interface AnimatedPlaceholderProps {
  /** Only ticks while true — pauses cleanly instead of animating an unmounted/hidden bar. */
  active: boolean;
}

/**
 * A Spotlight/Arc-style typewriter effect cycling through the example prompts — typed character
 * by character, held, deleted, then advanced to the next one, with a blinking terminal-style
 * cursor. Rendered as an absolutely-positioned overlay (see `CommandCenter`) rather than the
 * input's native `placeholder`, since a plain `placeholder` attribute can't animate.
 */
export function AnimatedPlaceholder({ active }: AnimatedPlaceholderProps) {
  const [promptIndex, setPromptIndex] = useState(0);
  const [text, setText] = useState("");
  const [phase, setPhase] = useState<Phase>("typing");

  useEffect(() => {
    if (!active) return;
    const current = EXAMPLE_PROMPTS[promptIndex];
    let timeoutId: number;

    if (phase === "typing") {
      if (text.length < current.length) {
        timeoutId = window.setTimeout(() => setText(current.slice(0, text.length + 1)), TYPE_SPEED_MS);
      } else {
        timeoutId = window.setTimeout(() => setPhase("holding"), HOLD_MS);
      }
    } else if (phase === "holding") {
      timeoutId = window.setTimeout(() => setPhase("deleting"), HOLD_MS);
    } else if (phase === "deleting") {
      if (text.length > 0) {
        timeoutId = window.setTimeout(() => setText(current.slice(0, text.length - 1)), DELETE_SPEED_MS);
      } else {
        timeoutId = window.setTimeout(() => setPhase("pausing"), PAUSE_MS);
      }
    } else {
      timeoutId = window.setTimeout(() => {
        setPromptIndex((i) => (i + 1) % EXAMPLE_PROMPTS.length);
        setPhase("typing");
      }, 10);
    }

    return () => window.clearTimeout(timeoutId);
  }, [active, text, phase, promptIndex]);

  if (!active) return null;

  return (
    <span className="pointer-events-none inline-flex items-center font-display text-sm text-ink-tertiary">
      {text || " "}
      <span className="ml-0.5 inline-block h-[1.1em] w-[2px] animate-blink bg-azure-300/80" />
    </span>
  );
}
