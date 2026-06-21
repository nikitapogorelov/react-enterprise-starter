import { useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getSettings, settingsKeys, updateSettings } from "@/entities/settings";
import { useThemeStore } from "@/features/theme";
import type { Settings } from "@/shared/types";
import { Button, ErrorState, Select, Skeleton, useToast } from "@/shared/ui";
import styles from "./settings.module.css";

const options: Array<{ key: keyof Settings; label: string; description: string }> = [
  {
    key: "emailNotifications",
    label: "Security alerts",
    description: "Receive important account and access alerts.",
  },
  {
    key: "productUpdates",
    label: "Product updates",
    description: "Learn about platform capabilities and releases.",
  },
  {
    key: "weeklyDigest",
    label: "Weekly digest",
    description: "Get a weekly summary of workspace activity.",
  },
];

export function SettingsPage() {
  const query = useQuery({
    queryKey: settingsKeys.all,
    queryFn: ({ signal }) => getSettings(signal),
  });
  const [overrides, setOverrides] = useState<Partial<Settings>>({});
  const theme = useThemeStore((state) => state.theme);
  const setTheme = useThemeStore((state) => state.setTheme);
  const queryClient = useQueryClient();
  const { notify } = useToast();
  const form = query.data ? { ...query.data, ...overrides } : null;
  const mutation = useMutation({
    mutationFn: updateSettings,
    onMutate: async (next) => {
      await queryClient.cancelQueries({ queryKey: settingsKeys.all });
      const previous = queryClient.getQueryData<Settings>(settingsKeys.all);
      queryClient.setQueryData(settingsKeys.all, next);
      return { previous };
    },
    onError: (_error, _next, context) => {
      queryClient.setQueryData(settingsKeys.all, context?.previous);
      notify("Settings could not be saved", "error");
    },
    onSuccess: (next) => {
      queryClient.setQueryData(settingsKeys.all, next);
      setOverrides({});
      notify("Settings saved");
    },
  });
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (form) mutation.mutate(form);
  };
  if (query.isError)
    return (
      <div className="page">
        <ErrorState
          description="Settings could not be loaded."
          onRetry={() => void query.refetch()}
        />
      </div>
    );
  if (query.isLoading || !form)
    return (
      <div className="page">
        <Skeleton style={{ height: 360 }} />
      </div>
    );
  return (
    <div className="page">
      <header className="page-header">
        <div>
          <h1>Settings</h1>
          <p>Control notifications and interface preferences.</p>
        </div>
      </header>
      <div className={styles.layout}>
        <form className={`card ${styles.form}`} onSubmit={submit}>
          <h2>Notifications</h2>
          {options.map((option) => (
            <div className={styles.toggle} key={option.key}>
              <input
                id={option.key}
                type="checkbox"
                checked={form[option.key]}
                onChange={(event) =>
                  setOverrides((current) => ({
                    ...current,
                    [option.key]: event.target.checked,
                  }))
                }
              />
              <label htmlFor={option.key}>
                <strong>{option.label}</strong>
                <span>{option.description}</span>
              </label>
            </div>
          ))}
          <div className={styles.actions}>
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending ? "Saving..." : "Save changes"}
            </Button>
          </div>
        </form>
        <aside className={`card ${styles.themeOptions}`}>
          <h2>Appearance</h2>
          <Select
            label="Color theme"
            value={theme}
            onChange={(event) => setTheme(event.target.value as "light" | "dark")}
          >
            <option value="light">Light</option>
            <option value="dark">Dark</option>
          </Select>
          <p className="muted">Your choice is stored locally and applied before future sessions.</p>
        </aside>
      </div>
    </div>
  );
}
