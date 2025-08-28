import React, { createContext, useContext, useEffect, useState } from 'react';

export type ThemeMode = 'light' | 'dark' | 'high-contrast';
export type FontSize = 'small' | 'medium' | 'large' | 'extra-large';

interface AccessibilityState {
  theme: ThemeMode;
  fontSize: FontSize;
  isOffline: boolean;
}

interface AccessibilityContextType extends AccessibilityState {
  setTheme: (theme: ThemeMode) => void;
  setFontSize: (size: FontSize) => void;
  toggleTheme: () => void;
}

const AccessibilityContext = createContext<AccessibilityContextType | undefined>(undefined);

export function AccessibilityProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<ThemeMode>(() => {
    const saved = localStorage.getItem('accessibility-theme');
    return (saved as ThemeMode) || 'light';
  });
  
  const [fontSize, setFontSize] = useState<FontSize>(() => {
    const saved = localStorage.getItem('accessibility-fontSize');
    return (saved as FontSize) || 'medium';
  });
  
  const [isOffline, setIsOffline] = useState(!navigator.onLine);

  useEffect(() => {
    localStorage.setItem('accessibility-theme', theme);
    
    // Apply theme classes to document
    document.documentElement.className = '';
    document.documentElement.classList.add(theme);
    document.documentElement.classList.add(`font-${fontSize}`);
  }, [theme, fontSize]);

  useEffect(() => {
    localStorage.setItem('accessibility-fontSize', fontSize);
    document.documentElement.classList.remove('font-small', 'font-medium', 'font-large', 'font-extra-large');
    document.documentElement.classList.add(`font-${fontSize}`);
  }, [fontSize]);

  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const toggleTheme = () => {
    const themes: ThemeMode[] = ['light', 'dark', 'high-contrast'];
    const currentIndex = themes.indexOf(theme);
    const nextIndex = (currentIndex + 1) % themes.length;
    setTheme(themes[nextIndex]);
  };

  return (
    <AccessibilityContext.Provider value={{
      theme,
      fontSize,
      isOffline,
      setTheme,
      setFontSize,
      toggleTheme,
    }}>
      {children}
    </AccessibilityContext.Provider>
  );
}

export function useAccessibility() {
  const context = useContext(AccessibilityContext);
  if (!context) {
    throw new Error('useAccessibility must be used within AccessibilityProvider');
  }
  return context;
}