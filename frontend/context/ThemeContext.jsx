"use client";

import { createContext, useContext, useEffect } from "react";

const ThemeContext = createContext({
  theme: "light",
  isLight: true,
  toggleTheme: () => {},
  setTheme: () => {},
});

const STORAGE_KEY = "labaumkm_theme";

export function ThemeProvider({ children }) {
  useEffect(() => {
    document.documentElement.dataset.theme = "light";
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore storage errors
    }
  }, []);

  return (
    <ThemeContext.Provider
      value={{
        theme: "light",
        isLight: true,
        toggleTheme: () => {},
        setTheme: () => {},
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
