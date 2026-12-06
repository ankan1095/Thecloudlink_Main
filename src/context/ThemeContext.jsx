import React, { createContext, useContext } from 'react';

export const ThemeContext = createContext({
  theme: 'light',
  isLight: true,
  isDark: false,
  toggleTheme: () => {}
});

export const ThemeProvider = ({ children, isDarkMode, toggleTheme }) => {
  const theme = isDarkMode ? 'dark' : 'light';
  return (
    <ThemeContext.Provider
      value={{
        theme,
        isLight: !isDarkMode,
        isDark: !!isDarkMode,
        toggleTheme: toggleTheme || (() => {})
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const ctx = useContext(ThemeContext);
  if (ctx && ctx.theme) return ctx;
  const isDark = typeof document !== 'undefined' && document.querySelector('.ovs-root')?.getAttribute('data-scheme') === 'dark';
  return {
    theme: isDark ? 'dark' : 'light',
    isLight: !isDark,
    isDark: !!isDark,
    toggleTheme: () => {}
  };
};

export default ThemeContext;

