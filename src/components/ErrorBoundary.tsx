import {Component, type ReactNode} from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {hasError: false};
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return {hasError: true};
  }

  componentDidCatch(error: Error): void {
    console.error('Ace Apply caught render error:', error.message);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-[#4b1121] text-[#fff6f7]">
          <div className="max-w-md w-full rounded-3xl bg-white text-[#241016] p-8 text-center shadow-2xl border border-[#ECDCE1]">
            <h1 className="font-display text-3xl font-semibold">Ace Apply</h1>
            <p className="mt-3 text-sm text-[#694B54] leading-relaxed">
              Something went wrong while loading your desk. Refreshing the page
              should restore everything safely.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="cta-bordeaux mt-6 px-6 py-2.5 rounded-full text-sm font-semibold cursor-pointer"
            >
              Reload page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
