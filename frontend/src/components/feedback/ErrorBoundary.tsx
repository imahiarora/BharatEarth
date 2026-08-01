import { Component, type ErrorInfo, type ReactNode } from "react";
import { ErrorFallback } from "./ErrorFallback";

interface ErrorBoundaryProps {
  children: ReactNode;
  /** Optional custom fallback renderer; defaults to <ErrorFallback />. */
  fallback?: (error: Error, reset: () => void) => ReactNode;
  /** Label shown in the default fallback to identify which section failed. */
  boundaryLabel?: string;
  onError?: (error: Error, info: ErrorInfo) => void;
}

interface ErrorBoundaryState {
  error: Error | null;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    this.props.onError?.(error, info);
    console.error(`[Bharat Earth] ${this.props.boundaryLabel ?? "Unhandled"} boundary caught:`, error, info);
  }

  reset = (): void => {
    this.setState({ error: null });
  };

  render(): ReactNode {
    const { error } = this.state;
    if (error) {
      if (this.props.fallback) return this.props.fallback(error, this.reset);
      return <ErrorFallback error={error} onRetry={this.reset} label={this.props.boundaryLabel} />;
    }
    return this.props.children;
  }
}
