import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { useAccessibility, type ThemeMode, type FontSize } from '@/contexts/AccessibilityContext';
import { Moon, Sun, Contrast, Type, Wifi, WifiOff } from 'lucide-react';

export function AccessibilityControls() {
  const { theme, fontSize, isOffline, setTheme, setFontSize, toggleTheme } = useAccessibility();

  const getThemeIcon = () => {
    switch (theme) {
      case 'dark': return <Moon className="h-4 w-4" />;
      case 'high-contrast': return <Contrast className="h-4 w-4" />;
      default: return <Sun className="h-4 w-4" />;
    }
  };

  const getThemeLabel = () => {
    switch (theme) {
      case 'dark': return 'Dark Mode';
      case 'high-contrast': return 'High Contrast';
      default: return 'Light Mode';
    }
  };

  const getFontSizeLabel = (size: FontSize) => {
    switch (size) {
      case 'small': return 'Small (14px)';
      case 'medium': return 'Medium (16px)';
      case 'large': return 'Large (18px)';
      case 'extra-large': return 'Extra Large (20px)';
    }
  };

  return (
    <>
      <Card className="w-full max-w-md" data-testid="accessibility-controls">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Type className="h-5 w-5" />
            Accessibility Settings
          </CardTitle>
          <CardDescription>
            Customize your viewing experience for optimal readability and comfort.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="text-sm font-medium mb-2 block">Theme Mode</label>
            <Button
              onClick={toggleTheme}
              variant="outline" 
              className="w-full justify-start gap-2"
              data-testid="button-toggle-theme"
            >
              {getThemeIcon()}
              {getThemeLabel()}
            </Button>
          </div>

          <div>
            <label className="text-sm font-medium mb-2 block">Font Size</label>
            <Select value={fontSize} onValueChange={(value: FontSize) => setFontSize(value)}>
              <SelectTrigger data-testid="select-font-size">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="small">{getFontSizeLabel('small')}</SelectItem>
                <SelectItem value="medium">{getFontSizeLabel('medium')}</SelectItem>
                <SelectItem value="large">{getFontSizeLabel('large')}</SelectItem>
                <SelectItem value="extra-large">{getFontSizeLabel('extra-large')}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="text-sm font-medium mb-2 block">Connection Status</label>
            <Badge 
              variant={isOffline ? "destructive" : "default"}
              className="flex items-center gap-1 w-fit"
              data-testid="badge-connection-status"
            >
              {isOffline ? (
                <>
                  <WifiOff className="h-3 w-3" />
                  Offline Mode
                </>
              ) : (
                <>
                  <Wifi className="h-3 w-3" />
                  Online
                </>
              )}
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* Offline Mode Badge - Bottom Right */}
      {isOffline && (
        <div 
          className="fixed bottom-4 right-4 z-50"
          data-testid="badge-offline-floating"
        >
          <Badge variant="destructive" className="flex items-center gap-1 px-3 py-1 text-sm font-medium shadow-lg">
            <WifiOff className="h-3 w-3" />
            Offline Mode
          </Badge>
        </div>
      )}
    </>
  );
}

export function AccessibilityToggle() {
  const { toggleTheme, theme } = useAccessibility();
  
  const getThemeIcon = () => {
    switch (theme) {
      case 'dark': return <Moon className="h-4 w-4" />;
      case 'high-contrast': return <Contrast className="h-4 w-4" />;
      default: return <Sun className="h-4 w-4" />;
    }
  };

  return (
    <Button
      onClick={toggleTheme}
      variant="ghost"
      size="sm"
      className="gap-2"
      data-testid="button-accessibility-toggle"
    >
      {getThemeIcon()}
      <span className="sr-only">Toggle theme</span>
    </Button>
  );
}