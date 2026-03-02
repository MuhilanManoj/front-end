import { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ConsoleErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    // Filter out the specific console primitive conversion error
    if (error.message?.includes('Cannot convert object to primitive value')) {
      console.warn('Console primitive conversion error caught and suppressed:', error.message);
      return;
    }

    // Log other errors normally
    console.error('Error caught by ConsoleErrorBoundary:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      if (this.state.error?.message?.includes('Cannot convert object to primitive value')) {
        // For console errors, just render children normally
        return this.props.children;
      }

      // For other errors, show fallback
      return this.props.fallback || (
        <div className="p-4 text-center">
          <h2 className="text-lg font-semibold text-red-600 mb-2">Something went wrong</h2>
          <p className="text-gray-600">Please refresh the page and try again.</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Refresh Page
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}