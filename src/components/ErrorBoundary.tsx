import React from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: "" };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || "Something went wrong.",
    };
  }

  componentDidCatch(error: Error) {
    console.error("BEE ErrorBoundary caught:", error);
  }

  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#070d0a] p-6 text-emerald-50">
        <div className="w-full max-w-md rounded-2xl border border-amber-500/50 bg-[#0d1712] p-6 space-y-4 text-center">
          <AlertTriangle className="mx-auto h-10 w-10 text-amber-400" />
          <h1 className="font-display text-xl font-bold">
            BEE hit a small problem
          </h1>
          <p className="text-sm text-emerald-100/85">
            Your saved records on this phone are still safe. Tap reload to
            continue.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 text-sm font-bold text-slate-950 hover:bg-emerald-400"
          >
            <RotateCcw className="h-4 w-4" />
            Reload BEE
          </button>
        </div>
      </div>
    );
  }
}
