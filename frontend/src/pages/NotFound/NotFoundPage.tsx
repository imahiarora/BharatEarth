import { Link } from "react-router-dom";
import { Compass } from "lucide-react";
import { PLATFORM_ROOT } from "@/lib/constants";

export function NotFoundPage() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-full border border-line-strong bg-surface-raised">
        <Compass className="h-6 w-6 text-ink-tertiary" strokeWidth={1.5} />
      </div>
      <p className="text-readout mt-6">Error 404</p>
      <h1 className="mt-2 font-display text-2xl text-ink-primary">Coordinates not found</h1>
      <p className="mt-2 max-w-sm text-sm text-ink-secondary">
        The route you requested doesn't map to any location within the Bharat Earth platform.
      </p>
      <Link
        to={PLATFORM_ROOT}
        className="mt-6 inline-flex h-10 items-center justify-center rounded-md border border-line-strong bg-surface-raised px-4 text-sm text-ink-primary transition-colors hover:border-saffron-400/50 hover:text-saffron-300"
      >
        Return to Command Center
      </Link>
    </div>
  );
}
