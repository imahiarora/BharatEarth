import { forwardRef, useState, type ButtonHTMLAttributes, type PointerEvent } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { Spinner } from "./Spinner";

type NativeButtonProps = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "onDrag" | "onDragStart" | "onDragEnd" | "onAnimationStart" | "onAnimationEnd" | "onAnimationIteration"
>;

const VARIANT_CLASSES = {
  primary: "bg-saffron-500 text-void hover:bg-saffron-400 active:bg-saffron-600 shadow-glow-saffron",
  secondary:
    "bg-surface-raised text-ink-primary border border-line-strong hover:border-azure-400/50 hover:text-azure-300",
  ghost: "bg-transparent text-ink-secondary hover:text-ink-primary hover:bg-white/5",
  danger: "bg-signal-red/15 text-signal-red border border-signal-red/30 hover:bg-signal-red/25",
  outline: "bg-transparent border border-line-strong text-ink-primary hover:border-saffron-400/60",
} as const;

// Additive hover/press glow per variant — layered on top of each variant's existing shadow,
// never replacing the base colors/borders defined above.
const VARIANT_GLOW = {
  primary:
    "hover:shadow-[0_0_0_1px_rgba(255,140,59,0.35),0_0_28px_-4px_rgba(255,140,59,0.7)] active:shadow-[0_0_0_1px_rgba(255,140,59,0.45),0_0_14px_-4px_rgba(255,140,59,0.55)]",
  secondary:
    "hover:shadow-[0_0_0_1px_rgba(61,214,245,0.25),0_0_22px_-6px_rgba(61,214,245,0.5)] active:shadow-[0_0_0_1px_rgba(61,214,245,0.3)]",
  ghost: "hover:shadow-[0_0_16px_-6px_rgba(255,255,255,0.3)]",
  danger:
    "hover:shadow-[0_0_0_1px_rgba(255,92,92,0.3),0_0_22px_-6px_rgba(255,92,92,0.55)] active:shadow-[0_0_0_1px_rgba(255,92,92,0.4)]",
  outline:
    "hover:shadow-[0_0_0_1px_rgba(255,140,59,0.3),0_0_20px_-6px_rgba(255,140,59,0.5)] active:shadow-[0_0_0_1px_rgba(255,140,59,0.4)]",
} as const;

const SIZE_CLASSES = {
  sm: "h-8 px-3 text-xs gap-1.5 rounded-sm",
  md: "h-10 px-4 text-sm gap-2 rounded-md",
  lg: "h-12 px-6 text-sm gap-2.5 rounded-md",
} as const;

export interface ButtonProps extends NativeButtonProps {
  variant?: keyof typeof VARIANT_CLASSES;
  size?: keyof typeof SIZE_CLASSES;
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  fullWidth?: boolean;
}

interface Ripple {
  id: number;
  x: number;
  y: number;
  size: number;
}

let rippleSeq = 0;

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "primary",
      size = "md",
      isLoading = false,
      disabled,
      leftIcon,
      rightIcon,
      fullWidth,
      children,
      onPointerDown,
      ...props
    },
    ref
  ) => {
    const [ripples, setRipples] = useState<Ripple[]>([]);
    const isInactive = disabled || isLoading;

    const handlePointerDown = (event: PointerEvent<HTMLButtonElement>) => {
      onPointerDown?.(event);
      if (isInactive) return;

      const rect = event.currentTarget.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height) * 1.7;
      const x = event.clientX - rect.left - size / 2;
      const y = event.clientY - rect.top - size / 2;
      const id = ++rippleSeq;

      setRipples((prev) => [...prev, { id, x, y, size }]);
      window.setTimeout(() => {
        setRipples((prev) => prev.filter((r) => r.id !== id));
      }, 550);
    };

    return (
      <motion.button
        ref={ref}
        whileTap={isInactive ? undefined : { scale: 0.96, y: 1 }}
        transition={{ duration: 0.12, ease: "easeOut" }}
        disabled={isInactive}
        onPointerDown={handlePointerDown}
        className={cn(
          "relative isolate inline-flex items-center justify-center overflow-hidden font-medium tracking-tight",
          "transition-[background-color,border-color,color,box-shadow,transform] duration-300 ease-out-expo",
          "disabled:pointer-events-none disabled:opacity-40",
          VARIANT_CLASSES[variant],
          VARIANT_GLOW[variant],
          SIZE_CLASSES[size],
          fullWidth && "w-full",
          className
        )}
        {...props}
      >
        {/* Ripple layer — purely visual, clipped to the button's own rounded corners */}
        <span className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]">
          <AnimatePresence>
            {ripples.map((ripple) => (
              <motion.span
                key={ripple.id}
                initial={{ opacity: 0.4, scale: 0 }}
                animate={{ opacity: 0, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.55, ease: "easeOut" }}
                className="absolute rounded-full bg-white/60"
                style={{ left: ripple.x, top: ripple.y, width: ripple.size, height: ripple.size }}
              />
            ))}
          </AnimatePresence>
        </span>

        {isLoading ? (
          <Spinner size={size === "lg" ? 18 : 14} />
        ) : (
          leftIcon && <span className="relative inline-flex shrink-0">{leftIcon}</span>
        )}
        <span className={cn("relative", isLoading && "opacity-70")}>{children}</span>
        {!isLoading && rightIcon && <span className="relative inline-flex shrink-0">{rightIcon}</span>}
      </motion.button>
    );
  }
);

Button.displayName = "Button";
