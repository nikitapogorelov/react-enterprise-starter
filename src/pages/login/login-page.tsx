import { Navigate } from "react-router-dom";
import { LoginForm } from "@/features/auth";
import { useAuthStore } from "@/shared/auth";
import styles from "./login-page.module.css";

export function LoginPage() {
  const status = useAuthStore((state) => state.status);
  if (status === "authenticated") return <Navigate to="/" replace />;
  return (
    <main className={styles.page}>
      <section className={styles.panel} aria-labelledby="login-title">
        <div>
          <span className={styles.eyebrow}>Enterprise Console</span>
          <h1 id="login-title">Welcome back</h1>
          <p>Sign in to manage your workspace.</p>
        </div>
        <LoginForm />
      </section>
    </main>
  );
}
