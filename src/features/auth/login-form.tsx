import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "@/shared/auth";
import { useAnalytics } from "@/shared/analytics";
import { Button, Input } from "@/shared/ui";
import styles from "./login-form.module.css";

export function LoginForm() {
  const login = useAuthStore((state) => state.login);
  const navigate = useNavigate();
  const analytics = useAnalytics();
  const [email, setEmail] = useState("admin@example.com");
  const [password, setPassword] = useState("Admin123!");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await login(email, password);
      analytics.track("login_succeeded");
      void navigate("/", { replace: true });
    } catch (caught) {
      analytics.track("login_failed");
      setError(caught instanceof Error ? caught.message : "Unable to sign in");
    } finally {
      setSubmitting(false);
    }
  };
  return (
    <form className={styles.form} onSubmit={(event) => void handleSubmit(event)}>
      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}
      <Input
        label="Email address"
        type="email"
        autoComplete="username"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        required
      />
      <Input
        label="Password"
        type="password"
        autoComplete="current-password"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        required
      />
      <Button className={styles.button} type="submit" disabled={submitting}>
        {submitting ? "Signing in..." : "Sign in"}
      </Button>
      <div className={styles.credentials}>
        Demo: <code>admin@example.com</code> / <code>Admin123!</code>
      </div>
    </form>
  );
}
