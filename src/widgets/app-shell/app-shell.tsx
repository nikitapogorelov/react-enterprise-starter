import { useState } from "react";
import {
  Bell,
  Building2,
  CreditCard,
  LayoutDashboard,
  Menu,
  Settings,
  Users,
  X,
} from "lucide-react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { getNotifications, notificationKeys } from "@/entities/notification";
import { NotificationDrawer, useNotificationDrawer } from "@/features/notifications";
import { ThemeSwitcher } from "@/features/theme";
import { useAnalytics } from "@/shared/analytics";
import { useAuthStore } from "@/shared/auth";
import { Button } from "@/shared/ui";
import styles from "./app-shell.module.css";

const navItems = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/users", label: "Users", icon: Users },
  { to: "/organizations", label: "Organizations", icon: Building2 },
  { to: "/billing", label: "Billing", icon: CreditCard },
  { to: "/settings", label: "Settings", icon: Settings },
];

export function AppShell() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const setNotificationsOpen = useNotificationDrawer((state) => state.setOpen);
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const analytics = useAnalytics();
  const navigate = useNavigate();
  const notifications = useQuery({
    queryKey: notificationKeys.all,
    queryFn: ({ signal }) => getNotifications(signal),
    staleTime: 60_000,
  });
  const unread = notifications.data?.some((item) => !item.read) ?? false;
  const handleLogout = async () => {
    await logout();
    analytics.reset();
    void navigate("/login", { replace: true });
  };
  return (
    <div className={styles.layout}>
      {mobileOpen && (
        <button
          className={styles.mobileBackdrop}
          aria-label="Close navigation"
          onClick={() => setMobileOpen(false)}
        />
      )}
      <aside className={`${styles.sidebar} ${mobileOpen ? styles.sidebarOpen : ""}`}>
        <div className={styles.brand}>
          <span className={styles.brandMark}>EC</span>Enterprise Console
        </div>
        <nav className={styles.nav} aria-label="Primary navigation">
          {navItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              {...(end ? { end: true } : {})}
              onClick={() => setMobileOpen(false)}
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className={styles.profile}>
          <strong>{user?.name}</strong>
          <span>{user?.role}</span>
          <Button variant="ghost" size="small" onClick={() => void handleLogout()}>
            Sign out
          </Button>
        </div>
      </aside>
      <div className={styles.content}>
        <header className={styles.topbar}>
          <Button
            className={styles.mobileButton}
            variant="ghost"
            size="small"
            aria-label="Open navigation"
            onClick={() => setMobileOpen(true)}
          >
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </Button>
          <ThemeSwitcher />
          <Button
            className={styles.notificationButton}
            variant="ghost"
            size="small"
            aria-label="Open notifications"
            onClick={() => setNotificationsOpen(true)}
          >
            <Bell size={18} />
            {unread && <span className={styles.badge} aria-label="Unread notifications" />}
          </Button>
        </header>
        <main>
          <Outlet />
        </main>
      </div>
      <NotificationDrawer />
    </div>
  );
}
