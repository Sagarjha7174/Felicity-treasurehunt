'use client';

import { useTheme } from './ThemeProvider';
import { HiMoon, HiSun } from 'react-icons/hi';
import { useEffect, useState } from 'react';

export function CustomThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Don't render the toggle until mounted to avoid hydration mismatch
  if (!mounted) {
    return (
      <button 
        className="p-2 rounded-lg text-gray-500 dark:text-gray-400 w-9 h-9 flex items-center justify-center" 
        aria-label="Loading theme toggle"
        disabled
      >
        <HiSun className="w-5 h-5" />
      </button>
    );
  }

  return (
    <button
      onClick={toggleTheme}
      className="p-2 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-200 dark:focus:ring-gray-700 transition-colors"
      aria-label="Toggle theme"
    >
      {theme === 'dark' ? (
        <HiSun className="w-5 h-5" />
      ) : (
        <HiMoon className="w-5 h-5" />
      )}
    </button>
  );
}