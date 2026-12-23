import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';

const STORAGE_KEY = 'qypulse-theme';
const PRIMARY_THEME = 'light';

const ThemeContext = createContext({
  theme: PRIMARY_THEME,
  isLight: true,
  isHunter: false,
  isFirmament: false,
  setTheme: () => {},
  toggleTheme: () => {},
});

export function ThemeProvider({ children }) {
  const [theme] = useState(PRIMARY_THEME);

  const applyThemeToDom = useCallback(() => {
    const root = document.documentElement;
    root.classList.remove('dark', 'hunter', 'firmament');
    root.classList.add(PRIMARY_THEME);
    try {
      window.localStorage.setItem(STORAGE_KEY, PRIMARY_THEME);
    } catch {
      // Ignore storage quota/privacy mode errors
    }
  }, []);

  useEffect(() => {
    applyThemeToDom();
  }, [applyThemeToDom]);

  const setTheme = useCallback(() => {}, []);
  const toggleTheme = useCallback(() => {}, []);

  const value = useMemo(
    () => ({
      theme,
      isLight: true,
      isHunter: false,
      isFirmament: false,
      setTheme,
      toggleTheme,
    }),
    [theme, setTheme, toggleTheme]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  return useContext(ThemeContext);
}
