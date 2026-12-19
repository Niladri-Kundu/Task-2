import React from 'react';

interface Props {
  children: React.ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error?.message || 'An unexpected error occurred.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FAF7F2] text-[#231A14] flex items-center justify-center px-6">
          <div className="max-w-md w-full border border-[#E5DBCB] bg-white p-8 text-center">
            <h1 className="font-serif text-3xl font-semibold text-[#1C1410] mb-3">
              Something went wrong
            </h1>
            <p className="text-sm text-[#615246] mb-6 leading-relaxed">
              We encountered an issue loading this view. Please reload the page to try again.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 bg-[#9A5A12] text-white text-sm font-medium hover:bg-[#7E480C] transition-colors cursor-pointer"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
