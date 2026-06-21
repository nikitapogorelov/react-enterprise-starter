import { createBrowserRouter, createHashRouter, Outlet, RouterProvider } from "react-router-dom";
import { AppShell } from "@/widgets/app-shell";
import { env } from "@/shared/config/env";
import { Spinner } from "@/shared/ui";
import { PageTracker, ProtectedRoute } from "./route-guards";
import { RouteErrorPage } from "./route-error";

function TrackedOutlet() {
  return (
    <>
      <PageTracker />
      <Outlet />
    </>
  );
}
function ProtectedLayout() {
  return (
    <ProtectedRoute>
      <PageTracker />
      <AppShell />
    </ProtectedRoute>
  );
}
function RouteLoading() {
  return (
    <div className="page" style={{ minHeight: "100vh", placeItems: "center" }}>
      <Spinner label="Loading application" />
    </div>
  );
}

const routes = [
  {
    element: <TrackedOutlet />,
    HydrateFallback: RouteLoading,
    errorElement: <RouteErrorPage />,
    children: [
      {
        path: "/login",
        lazy: async () => ({ Component: (await import("@/pages/login")).LoginPage }),
      },
      {
        element: <ProtectedLayout />,
        children: [
          {
            index: true,
            lazy: async () => ({ Component: (await import("@/pages/dashboard")).DashboardPage }),
          },
          {
            path: "users",
            lazy: async () => ({ Component: (await import("@/pages/users")).UsersPage }),
          },
          {
            path: "users/:userId",
            lazy: async () => ({
              Component: (await import("@/pages/user-details")).UserDetailsPage,
            }),
          },
          {
            path: "organizations",
            lazy: async () => ({
              Component: (await import("@/pages/organizations")).OrganizationsPage,
            }),
          },
          {
            path: "billing",
            lazy: async () => ({ Component: (await import("@/pages/billing")).BillingPage }),
          },
          {
            path: "settings",
            lazy: async () => ({ Component: (await import("@/pages/settings")).SettingsPage }),
          },
          {
            path: "*",
            lazy: async () => ({ Component: (await import("@/pages/not-found")).NotFoundPage }),
          },
        ],
      },
    ],
  },
];

const router =
  env.VITE_ROUTER_MODE === "hash" ? createHashRouter(routes) : createBrowserRouter(routes);
export function AppRouter() {
  return <RouterProvider router={router} />;
}
