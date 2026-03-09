import { useState, useEffect, useCallback } from "react";
import { createClient } from "@metagptx/web-sdk";

type Theme = "light" | "dark";

const STORAGE_KEY = "budgetpro-theme";
const client = createClient();

function getSystemTheme(): Theme {
  if (typeof window === "undefined") return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function applyTheme(theme: Theme) {
  const root = document.documentElement;
  if (theme === "dark") {
    root.classList.add("dark");
  } else {
    root.classList.remove("dark");
  }
}

export function useTheme() {
  const [theme, setThemeState] = useState<Theme>(() => {
    // Immediate: check localStorage first for flash-free load
    const stored = localStorage.getItem(STORAGE_KEY) as Theme | null;
    if (stored === "light" || stored === "dark") return stored;
    return getSystemTheme();
  });
  const [isLoading, setIsLoading] = useState(true);

  // Apply theme to DOM whenever it changes
  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  // On mount: try to fetch preference from Atoms Cloud
  useEffect(() => {
    let cancelled = false;

    async function fetchPreference() {
      try {
        const user = await client.auth.me();
        if (!user?.data?.id || cancelled) {
          setIsLoading(false);
          return;
        }

        const response = await client.entities.user_preferences.query({
          query: {},
          limit: 1,
        });

        if (cancelled) return;

        const items = response?.data?.items;
        if (items && items.length > 0) {
          const savedTheme = items[0].theme as Theme;
          if (savedTheme === "light" || savedTheme === "dark") {
            setThemeState(savedTheme);
            localStorage.setItem(STORAGE_KEY, savedTheme);
          }
        }
      } catch {
        // Backend not available, use localStorage/system preference
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    fetchPreference();
    return () => {
      cancelled = true;
    };
  }, []);

  // Listen for system theme changes (only if no stored preference)
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) return; // User has explicit preference, don't follow system

    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const handler = (e: MediaQueryListEvent) => {
      const newTheme: Theme = e.matches ? "dark" : "light";
      setThemeState(newTheme);
    };
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  const setTheme = useCallback(
    async (newTheme: Theme) => {
      setThemeState(newTheme);
      localStorage.setItem(STORAGE_KEY, newTheme);

      // Persist to Atoms Cloud in background
      try {
        const user = await client.auth.me();
        if (!user?.data?.id) return;

        const response = await client.entities.user_preferences.query({
          query: {},
          limit: 1,
        });

        const items = response?.data?.items;
        if (items && items.length > 0) {
          await client.entities.user_preferences.update({
            id: items[0].id,
            data: { theme: newTheme },
          });
        } else {
          await client.entities.user_preferences.create({
            data: { theme: newTheme },
          });
        }
      } catch {
        // Silently fail - localStorage is the fallback
      }
    },
    []
  );

  const toggleTheme = useCallback(() => {
    setTheme(theme === "light" ? "dark" : "light");
  }, [theme, setTheme]);

  return { theme, setTheme, toggleTheme, isLoading };
}