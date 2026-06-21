import { useEffect, type ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAnalytics } from "@/shared/analytics";
import { useAuthStore } from "@/shared/auth";
import { Spinner } from "@/shared/ui";

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const status = useAuthStore((state) => state.status);
  const initialize = useAuthStore((state) => state.initialize);
  useEffect(() => {
    if (status === "initializing") void initialize();
  }, [initialize, status]);
  if (status === "initializing")
    return (
      <div className="page" style={{ placeItems: "center", minHeight: "100vh" }}>
        <Spinner label="Restoring session" />
      </div>
    );
  if (status === "anonymous") return <Navigate to="/login" replace />;
  return children;
}

export function PageTracker() {
  const location = useLocation();
  const analytics = useAnalytics();
  useEffect(() => {
    analytics.page(location.pathname);
  }, [analytics, location.pathname]);
  return null;
}
