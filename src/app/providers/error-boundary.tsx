import { Component, type ErrorInfo, type ReactNode } from "react";
import type { MonitoringProvider } from "@/shared/monitoring";
import { Button } from "@/shared/ui";

interface Props {
  children: ReactNode;
  monitoring: MonitoringProvider;
}
interface State {
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };
  static getDerivedStateFromError(error: Error): State {
    return { error };
  }
  componentDidCatch(error: Error, info: ErrorInfo) {
    this.props.monitoring.captureError(error, {
      componentStack: info.componentStack ?? "unavailable",
    });
  }
  render() {
    if (this.state.error)
      return (
        <main className="page">
          <section className="card">
            <h1>Application error</h1>
            <p className="muted">
              The application encountered an unexpected error. The event has been reported.
            </p>
            <Button onClick={() => globalThis.location.reload()}>Reload application</Button>
          </section>
        </main>
      );
    return this.props.children;
  }
}
