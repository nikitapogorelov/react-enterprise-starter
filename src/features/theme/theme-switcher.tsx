import { Moon, Sun } from "lucide-react";
import { useEffect } from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { Button } from "@/shared/ui";

type Theme = "light" | "dark";
interface ThemeState {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  toggle: () => void;
}
export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      theme: "light",
      setTheme: (theme) => set({ theme }),
      toggle: () => set((state) => ({ theme: state.theme === "light" ? "dark" : "light" })),
    }),
    { name: "enterprise-console.theme" },
  ),
);

export function ThemeEffect() {
  const theme = useThemeStore((state) => state.theme);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);
  return null;
}

export function ThemeSwitcher() {
  const { theme, toggle } = useThemeStore();
  return (
    <Button
      variant="ghost"
      size="small"
      onClick={toggle}
      aria-label={`Switch to ${theme === "light" ? "dark" : "light"} theme`}
    >
      {theme === "light" ? <Moon size={17} /> : <Sun size={17} />}
      <span>{theme === "light" ? "Dark" : "Light"}</span>
    </Button>
  );
}
