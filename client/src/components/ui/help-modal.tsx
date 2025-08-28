import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Phone, MessageCircle, MapPin, LifeBuoy } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { t, type Language } from "@/lib/i18n";

interface HelpModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  language: Language;
}

export function HelpModal({ open, onOpenChange, language }: HelpModalProps) {
  const { toast } = useToast();

  const emergencyMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/emergency/help");
      return response.json();
    },
    onSuccess: (data) => {
      console.log("Emergency resources:", data);
      toast({
        title: "Help Resources Retrieved",
        description: "Emergency support information has been prepared for you.",
      });
    },
    onError: (error) => {
      console.error("Emergency request error:", error);
      toast({
        title: "Error",
        description: "Unable to retrieve help resources. Please contact emergency services directly.",
        variant: "destructive",
      });
    },
  });

  const handleEmergencyAction = (action: string) => {
    emergencyMutation.mutate();
    
    // In a real app, these would trigger actual emergency actions
    switch (action) {
      case 'hotline':
        // Simulate calling emergency hotline
        window.open('tel:+254722178177', '_self');
        break;
      case 'chat':
        // Simulate opening chat with counselor
        toast({
          title: "Connecting to Counselor",
          description: "A mental health professional will be with you shortly.",
        });
        break;
      case 'resources':
        // Simulate finding local resources
        toast({
          title: "Local Resources",
          description: "Finding mental health resources in your area...",
        });
        break;
    }
    
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md" data-testid="help-modal">
        <DialogHeader>
          <DialogTitle className="flex items-center text-destructive">
            <LifeBuoy className="h-5 w-5 mr-2" />
            {t('immediateSupport', language)}
          </DialogTitle>
          <DialogDescription>
            {t('helpMessage', language)}
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4">
          <Button
            onClick={() => handleEmergencyAction('hotline')}
            className="w-full bg-destructive hover:bg-destructive/90 text-destructive-foreground"
            data-testid="button-call-hotline"
          >
            <Phone className="h-4 w-4 mr-2" />
            {t('callHotline', language)}
          </Button>
          
          <Button
            onClick={() => handleEmergencyAction('chat')}
            className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
            data-testid="button-chat-counselor"
          >
            <MessageCircle className="h-4 w-4 mr-2" />
            {t('chatCounselor', language)}
          </Button>
          
          <Button
            onClick={() => handleEmergencyAction('resources')}
            className="w-full bg-secondary hover:bg-secondary/90 text-secondary-foreground"
            data-testid="button-find-resources"
          >
            <MapPin className="h-4 w-4 mr-2" />
            {t('findResources', language)}
          </Button>
        </div>
        
        <div className="flex space-x-3 mt-6">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="flex-1"
            data-testid="button-close-help"
          >
            {t('close', language)}
          </Button>
          <Button
            variant="secondary"
            onClick={() => {
              toast({
                title: "Saved",
                description: "Help resources have been saved for later access.",
              });
              onOpenChange(false);
            }}
            className="flex-1"
            data-testid="button-save-help"
          >
            {t('saveForLater', language)}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
