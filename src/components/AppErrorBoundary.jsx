import { Component } from "react";

export class AppErrorBoundary extends Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    // Preserve the root cause in development tools instead of silently hiding it.
    console.error("Application render failed:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="app-error" role="alert">
          <p>Transmission interrupted.</p>
          <h1>The experience could not start.</h1>
          <button type="button" onClick={() => window.location.reload()}>Reload</button>
        </main>
      );
    }

    return this.props.children;
  }
}
