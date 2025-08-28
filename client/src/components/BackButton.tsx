import React from 'react';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import { useLocation } from 'wouter';
import { useLanguage } from '@/contexts/LanguageContext';
import { t } from '@/lib/i18n';

export function BackButton() {
  const [, setLocation] = useLocation();
  const { language } = useLanguage();

  const handleBack = () => {
    // Check if browser supports history API
    if (window.history && window.history.length > 1) {
      window.history.back();
    } else {
      // Fallback to dashboard
      setLocation('/');
    }
  };

  return (
    <Button 
      variant="ghost" 
      size="sm"
      onClick={handleBack}
      className="flex items-center gap-2 mb-4"
      data-testid="button-back"
    >
      <ArrowLeft className="h-4 w-4" />
      {t('backButton', language)}
    </Button>
  );
}