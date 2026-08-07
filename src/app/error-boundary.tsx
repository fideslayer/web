/* eslint-disable i18next/no-literal-string */
import { Component, type ErrorInfo, type ReactNode } from "react";

interface ErrorBoundaryProps {
  children: ReactNode;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
}

interface ErrorBoundaryState {
  error: Error | null;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("FidesLayer encountered an unrecoverable UI error", error, errorInfo);
    this.props.onError?.(error, errorInfo);
  }

  private retry = () => {
    this.setState({ error: null });
  };

  private reload = () => {
    globalThis.location.reload();
  };

  render() {
    if (!this.state.error) {
      return this.props.children;
    }

    const isDevelopment = import.meta.env.DEV;
    const message = this.state.error.message || "An unexpected error interrupted the workspace.";

    return (
      <main className="error-boundary-screen" aria-labelledby="error-boundary-title">
        <section className="error-boundary-card" role="alert">
          <p className="error-boundary-eyebrow">FidesLayer workspace</p>
          <h1 id="error-boundary-title">Something went wrong</h1>
          <p className="error-boundary-copy">
            The workspace could not finish rendering. Try recovering the current view, or reload the app if the problem continues.
          </p>
          <div className="error-boundary-actions">
            <button type="button" onClick={this.retry}>Try again</button>
            <button className="secondary-button" type="button" onClick={this.reload}>Reload app</button>
          </div>
          {isDevelopment ? (
            <details className="error-boundary-details">
              <summary>Technical details</summary>
              <pre>{message}</pre>
            </details>
          ) : null}
        </section>
      </main>
    );
  }
}
