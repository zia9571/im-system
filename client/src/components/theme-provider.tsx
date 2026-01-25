import { createContext, useContext, useEffect, useState } from "react";

type Theme = "light" | "dark";

export type ColorTheme = "blue" | "green" | "purple" | "orange" | "rose" | "teal";

export const colorThemes: { id: ColorTheme; name: string; primary: string }[] = [
  { id: "blue", name: "Blue", primary: "#3B82F6" },
  { id: "green", name: "Green", primary: "#22C55E" },
  { id: "purple", name: "Purple", primary: "#8B5CF6" },
  { id: "orange", name: "Orange", primary: "#F97316" },
  { id: "rose", name: "Rose", primary: "#F43F5E" },
  { id: "teal", name: "Teal", primary: "#14B8A6" },
];

const colorThemeValues: Record<ColorTheme, { light: string; dark: string }> = {
  blue: { light: "221 83% 53%", dark: "217 91% 60%" },
  green: { light: "142 71% 45%", dark: "142 71% 45%" },
  purple: { light: "262 83% 58%", dark: "262 83% 65%" },
  orange: { light: "24 95% 53%", dark: "24 95% 53%" },
  rose: { light: "350 89% 60%", dark: "350 89% 65%" },
  teal: { light: "168 76% 42%", dark: "168 76% 42%" },
};

interface ThemeContextType {
  theme: Theme;
  colorTheme: ColorTheme;
  toggleTheme: () => void;
  setTheme: (theme: Theme) => void;
  setColorTheme: (colorTheme: ColorTheme) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<Theme>(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("theme") as Theme;
      if (stored) return stored;
      return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    }
    return "light";
  });

  const [colorTheme, setColorThemeState] = useState<ColorTheme>(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("colorTheme") as ColorTheme;
      if (stored && colorThemeValues[stored]) return stored;
    }
    return "blue";
  });

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove("light", "dark");
    root.classList.add(theme);
    localStorage.setItem("theme", theme);

    const colors = colorThemeValues[colorTheme];
    const primaryValue = theme === "dark" ? colors.dark : colors.light;
    root.style.setProperty("--primary", primaryValue);
    root.style.setProperty("--ring", primaryValue);
    root.style.setProperty("--chart-1", primaryValue);
    root.style.setProperty("--sidebar-primary", primaryValue);
    root.style.setProperty("--sidebar-ring", primaryValue);
  }, [theme, colorTheme]);

  useEffect(() => {
    localStorage.setItem("colorTheme", colorTheme);
  }, [colorTheme]);

  const toggleTheme = () => {
    setThemeState((prev) => (prev === "light" ? "dark" : "light"));
  };

  const setTheme = (newTheme: Theme) => {
    setThemeState(newTheme);
  };

  const setColorTheme = (newColorTheme: ColorTheme) => {
    setColorThemeState(newColorTheme);
  };

  return (
    <ThemeContext.Provider value={{ theme, colorTheme, toggleTheme, setTheme, setColorTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
}
