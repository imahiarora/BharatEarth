import { AlertTriangle, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui";

interface ErrorFallbackProps {
  error: Error;
  onRetry: () => void;
  label?: string;
}

export function ErrorFallback({ error, onRetry, label }: ErrorFallbackProps) {
  return (
    <div className="flex min-h-[320px] w-full flex-col items-center justify-center rounded-lg border border-signal-red/25 bg-signal-red/[0.04] px-6 py-16 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full border border-signal-red/30 bg-signal-red/10">
        <AlertTriangle className="h-5 w-5 text-signal-red" strokeWidth={1.75} />
      </div>

      <p className="text-readout mt-5 text-signal-red">
        {label ? `${label} · Module Fault` : "Module Fault"}
      </p>
      <h3 className="mt-2 font-display text-lg text-ink-primary">Something broke in this view</h3>
      <p className="mt-2 max-w-sm text-sm text-ink-secondary">
        {error.message ||
          "An unexpected error interrupted this module. The rest of the platform is unaffected."}
      </p>

      <Button
        variant="secondary"
        size="sm"
        className="mt-6"
        onClick={onRetry}
        leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
      >
        Retry
      </Button>
    </div>
  );
}
