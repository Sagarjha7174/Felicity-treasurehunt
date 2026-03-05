'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';

type Theme = 'light' | 'dark';

interface ThemeContextType {
  theme: Theme;
  toggleTheme: () => void;
  setTheme: (theme: Theme) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function useTheme() {
  const context = useContext(ThemeContext);
  
  // During SSR or if context is not available, return default values
  if (context === undefined) {
    // Return safe defaults for SSR
    return {
      theme: 'dark' as Theme,
      toggleTheme: () => {},
      setTheme: () => {}
    };
  }
  
  return context;
}

interface ThemeProviderProps {
  children: React.ReactNode;
}

export function ThemeProvider({ children }: ThemeProviderProps) {
  // Default to dark mode
  const [theme, setThemeState] = useState<Theme>('dark');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    
    // Only access localStorage on client side
    if (typeof window !== 'undefined') {
      try {
        const savedTheme = localStorage.getItem('theme') as Theme;
        const initialTheme = savedTheme || 'dark';
        
        setThemeState(initialTheme);
        applyTheme(initialTheme);
      } catch (error) {
        // If localStorage fails, stick with dark theme
        console.warn('Failed to access localStorage, using default theme:', error);
        applyTheme('dark');
      }
    }
  }, []);

  const applyTheme = (newTheme: Theme) => {
    if (typeof window !== 'undefined' && typeof document !== 'undefined') {
      try {
        const root = document.documentElement;
        
        // Remove existing theme classes
        root.classList.remove('light', 'dark');
        
        // Add new theme class
        root.classList.add(newTheme);
        
        // Update data attribute for Flowbite components
        root.setAttribute('data-theme', newTheme);
      } catch (error) {
        console.warn('Failed to apply theme:', error);
      }
    }
  };

  const setTheme = (newTheme: Theme) => {
    setThemeState(newTheme);
    
    // Only use localStorage on client side
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('theme', newTheme);
      } catch (error) {
        console.warn('Failed to save theme to localStorage:', error);
      }
    }
    
    applyTheme(newTheme);
  };

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
  };

  // For SSR and initial render, return dark theme
  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, setTheme }}>
      <div className={mounted ? theme : 'dark'}>
        {children}
      </div>
    </ThemeContext.Provider>
  );
}