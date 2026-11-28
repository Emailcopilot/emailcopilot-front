"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import { THEME_STORAGE_KEY } from "./theme-script";

export type ThemeChoice = "light" | "dark" | "system";

function isChoice(value: string | null): value is ThemeChoice {
  return value === "light" || value === "dark" || value === "system";
}

function readChoice(): ThemeChoice {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (isChoice(saved)) return saved;
  } catch {
    // storage unavailable
  }
  return "light";
}

function resolveDark(choice: ThemeChoice): boolean {
  if (choice === "dark") return true;
  if (choice === "system") {
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  }
  return false;
}

interface ThemeValue {
  /** What the user picked. */
  theme: ThemeChoice;
  /** Whether dark is actually shown right now. */
  isDark: boolean;
  setTheme: (theme: ThemeChoice) => void;
}

const ThemeContext = createContext<ThemeValue>({
  theme: "light",
  isDark: false,
  setTheme: () => {},
});

/**
 * Dark mode for the dashboard only: adds the `dark` class to <html> while the
 * dashboard is mounted and removes it when the user leaves (homepage stays light).
 */
export function ThemeProvider({ children }: { children: ReactNode }) {
  // null until the saved choice is read, so we never undo the init script.
  const [theme, setThemeState] = useState<ThemeChoice | null>(null);
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    setThemeState(readChoice());
  }, []);

  useEffect(() => {
    if (theme === null) return;
    const apply = () => {
      const dark = resolveDark(theme);
      document.documentElement.classList.toggle("dark", dark);
      setIsDark(dark);
    };
    apply();
    if (theme !== "system") return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, [theme]);

  useEffect(() => {
    return () => document.documentElement.classList.remove("dark");
  }, []);

  const setTheme = useCallback((next: ThemeChoice) => {
    setThemeState(next);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // storage unavailable: the choice lasts for this visit only
    }
  }, []);

  return (
    <ThemeContext.Provider value={{ theme: theme ?? "light", isDark, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
