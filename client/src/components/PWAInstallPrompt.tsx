import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { X, Download, Smartphone } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { t } from '@/lib/i18n';

export function PWAInstallPrompt() {
  const [showPrompt, setShowPrompt] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const { language } = useLanguage();

  useEffect(() => {
    // Show prompt after 2 seconds if not dismissed
    const timer = setTimeout(() => {
      const dismissed = localStorage.getItem('pwa-prompt-dismissed');
      if (!dismissed) {
        setShowPrompt(true);
      }
    }, 2000);

    // Listen for the beforeinstallprompt event
    const handleBeforeInstallPrompt = (e: any) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    return () => {
      clearTimeout(timer);
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstall = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setDeferredPrompt(null);
        setShowPrompt(false);
      }
    } else {
      // Fallback for browsers that don't support beforeinstallprompt
      // Show instructions based on browser
      const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
      const isAndroid = /Android/.test(navigator.userAgent);
      
      let instructions = '';
      if (isIOS) {
        instructions = language === 'sw' ? 'Bofya kitufe cha "Shiriki" halafu chagua "Ongeza kwenye Home Screen"' :
                     language === 'fr' ? 'Appuyez sur le bouton "Partager" puis sélectionnez "Ajouter à l\'écran d\'accueil"' :
                     'Tap the Share button and select "Add to Home Screen"';
      } else if (isAndroid) {
        instructions = language === 'sw' ? 'Bofya menyu ya kivinjari (nukta tatu) halafu chagua "Ongeza app kwenye home screen"' :
                     language === 'fr' ? 'Appuyez sur le menu du navigateur (trois points) puis sélectionnez "Ajouter l\'app à l\'écran d\'accueil"' :
                     'Tap the browser menu (three dots) and select "Add app to home screen"';
      } else {
        instructions = language === 'sw' ? 'Tumia menyu ya kivinjari kuongeza app hii kwenye desktop yako' :
                     language === 'fr' ? 'Utilisez le menu du navigateur pour ajouter cette app à votre bureau' :
                     'Use your browser menu to add this app to your desktop';
      }
      
      alert(instructions);
      setShowPrompt(false);
    }
  };

  const handleDismiss = () => {
    setShowPrompt(false);
    localStorage.setItem('pwa-prompt-dismissed', 'true');
  };

  if (!showPrompt) return null;

  const title = language === 'sw' ? 'Pakua App ya WellnessAI' :
               language === 'fr' ? 'Télécharger l\'App WellnessAI' :
               'Download WellnessAI App';

  const description = language === 'sw' ? 'Pata ufikiaji wa haraka wa ustawi wako popote ulipo. Ongeza app hii kwenye screen yako ya nyumbani!' :
                     language === 'fr' ? 'Accédez rapidement à votre bien-être partout où vous êtes. Ajoutez cette app à votre écran d\'accueil !' :
                     'Get quick access to your wellness anywhere. Add this app to your home screen!';

  const installText = language === 'sw' ? 'Ongeza App' :
                     language === 'fr' ? 'Installer l\'App' :
                     'Install App';

  const laterText = language === 'sw' ? 'Baadaye' :
                   language === 'fr' ? 'Plus tard' :
                   'Maybe Later';

  return (
    <div className="fixed bottom-4 left-4 right-4 z-50 max-w-md mx-auto">
      <Card className="p-4 bg-card border border-border shadow-lg">
        <div className="flex items-start space-x-3">
          <div className="flex-shrink-0">
            <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
              <Smartphone className="h-5 w-5 text-primary-foreground" />
            </div>
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-sm font-semibold text-foreground">{title}</h3>
            <p className="text-xs text-muted-foreground mt-1">{description}</p>
            <div className="flex items-center space-x-2 mt-3">
              <Button 
                size="sm" 
                onClick={handleInstall}
                className="bg-primary hover:bg-primary/90 text-primary-foreground"
                data-testid="button-install-pwa"
              >
                <Download className="h-3 w-3 mr-1" />
                {installText}
              </Button>
              <Button 
                size="sm" 
                variant="ghost" 
                onClick={handleDismiss}
                className="text-muted-foreground"
                data-testid="button-dismiss-pwa"
              >
                {laterText}
              </Button>
            </div>
          </div>
          <button
            onClick={handleDismiss}
            className="flex-shrink-0 text-muted-foreground hover:text-foreground"
            data-testid="button-close-pwa"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </Card>
    </div>
  );
}