import { useEffect } from "react";
import { isRouteErrorResponse, useRouteError } from "react-router-dom";
import { useMonitoring } from "@/shared/monitoring";
import { ErrorState } from "@/shared/ui";

export function RouteErrorPage() {
  const error = useRouteError();
  const monitoring = useMonitoring();
  const message = isRouteErrorResponse(error)
    ? `${error.status} ${error.statusText}`
    : error instanceof Error
      ? error.message
      : "An unexpected route error occurred";
  useEffect(() => {
    monitoring.captureError(error, { source: "router" });
  }, [error, monitoring]);
  return (
    <main className="page">
      <ErrorState
        title="Page error"
        description={message}
        onRetry={() => globalThis.location.reload()}
      />
    </main>
  );
}
