import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { onCLS, onINP, onLCP } from "web-vitals";
import { App } from "@/app";
import { monitoring } from "@/app/providers/platform";
import { env } from "@/shared/config/env";
import "@/app/styles/global.css";

async function enableMocking() {
  if (env.VITE_API_MODE !== "mock") return;
  const { worker } = await import("@/shared/api/mocks/browser");
  await worker.start({
    onUnhandledRequest: "bypass",
    serviceWorker: { url: `${import.meta.env.BASE_URL}mockServiceWorker.js` },
  });
}

function report(metric: { name: string; value: number; rating: string }) {
  monitoring.capturePerformance({ name: metric.name, value: metric.value, rating: metric.rating });
}

void enableMocking().then(() => {
  const root = document.getElementById("root");
  if (!root) throw new Error("Root element was not found");
  createRoot(root).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
  onCLS(report);
  onINP(report);
  onLCP(report);
});
