import { forwardRef, type ButtonHTMLAttributes } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

type NativeButtonProps = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "onDrag" | "onDragStart" | "onDragEnd" | "onAnimationStart" | "onAnimationEnd" | "onAnimationIteration"
>;

export interface IconButtonProps extends NativeButtonProps {
  label: string;
  active?: boolean;
  size?: "sm" | "md" | "lg";
}

const SIZE_CLASSES = {
  sm: "h-7 w-7",
  md: "h-9 w-9",
  lg: "h-11 w-11",
} as const;

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
  ({ className, label, active = false, size = "md", children, ...props }, ref) => {
    return (
      <motion.button
        ref={ref}
        type="button"
        aria-label={label}
        title={label}
        whileTap={{ scale: 0.92 }}
        transition={{ duration: 0.12, ease: "easeOut" }}
        className={cn(
          "inline-flex items-center justify-center rounded-sm text-ink-secondary transition-colors duration-150",
          "hover:bg-white/5 hover:text-ink-primary",
          "disabled:pointer-events-none disabled:opacity-40",
          active && "bg-saffron-500/10 text-saffron-400",
          SIZE_CLASSES[size],
          className
        )}
        {...props}
      >
        {children}
      </motion.button>
    );
  }
);

IconButton.displayName = "IconButton";
