import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Heart, Phone, MessageCircle, MapPin, Clock, Shield, Users } from 'lucide-react';
import { HelpModal } from '@/components/ui/help-modal';
import { useState } from 'react';

export default function HelpMeNow() {
  const [isHelpModalOpen, setIsHelpModalOpen] = useState(false);

  const emergencyResources = {
    hotlines: [
      { name: "Kenya Mental Health Helpline", number: "+254-722-178-177", available: "24/7" },
      { name: "South Africa Mental Health", number: "+27-800-567-567", available: "24/7" },
      { name: "Nigeria Emotional Support", number: "+234-809-993-3333", available: "24/7" }
    ],
    counselors: [
      { name: "Dr. Amina Hassan", specialty: "Crisis Counseling", language: "English/Swahili" },
      { name: "Dr. Kwame Asante", specialty: "Mental Health", language: "English/French" }
    ],
    localResources: [
      { name: "Community Mental Health Center", address: "Nairobi, Kenya" },
      { name: "Ubuntu Wellness Center", address: "Cape Town, South Africa" }
    ]
  };

  return (
    <div className="container mx-auto py-6 px-4 max-w-6xl">
      <div className="mb-8 text-center">
        <h1 className="text-4xl font-bold mb-4 text-destructive" data-testid="text-page-title">
          Help Me Now
        </h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          Immediate support and resources for when you need help right now. 
          You're not alone, and help is always available.
        </p>
        
        <div className="mt-6">
          <Button 
            onClick={() => setIsHelpModalOpen(true)}
            size="lg"
            className="help-now-btn text-white font-semibold px-8 py-4 text-lg"
            data-testid="button-emergency-help"
          >
            <Heart className="mr-2 h-6 w-6" />
            I Need Help Now
          </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 mb-8">
        {/* Crisis Hotlines */}
        <Card className="border-red-200 bg-red-50/50 dark:bg-red-900/10" data-testid="card-crisis-hotlines">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-700 dark:text-red-300">
              <Phone className="h-5 w-5" />
              Crisis Hotlines
            </CardTitle>
            <CardDescription>24/7 immediate support</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {emergencyResources.hotlines.map((hotline, index) => (
              <div key={index} className="space-y-2">
                <p className="font-medium text-sm">{hotline.name}</p>
                <div className="flex items-center justify-between">
                  <a 
                    href={`tel:${hotline.number}`}
                    className="text-red-600 dark:text-red-400 font-mono text-sm hover:underline"
                    data-testid={`link-hotline-${index}`}
                  >
                    {hotline.number}
                  </a>
                  <Badge variant="outline" className="text-xs">
                    <Clock className="h-3 w-3 mr-1" />
                    {hotline.available}
                  </Badge>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Professional Counselors */}
        <Card className="border-blue-200 bg-blue-50/50 dark:bg-blue-900/10" data-testid="card-counselors">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-blue-700 dark:text-blue-300">
              <Users className="h-5 w-5" />
              Professional Counselors
            </CardTitle>
            <CardDescription>Qualified mental health professionals</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {emergencyResources.counselors.map((counselor, index) => (
              <div key={index} className="space-y-2">
                <p className="font-medium text-sm">{counselor.name}</p>
                <div className="space-y-1">
                  <Badge variant="secondary" className="text-xs">
                    {counselor.specialty}
                  </Badge>
                  <p className="text-xs text-muted-foreground">
                    Languages: {counselor.language}
                  </p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Local Resources */}
        <Card className="border-green-200 bg-green-50/50 dark:bg-green-900/10" data-testid="card-local-resources">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-green-700 dark:text-green-300">
              <MapPin className="h-5 w-5" />
              Local Resources
            </CardTitle>
            <CardDescription>Community support centers</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {emergencyResources.localResources.map((resource, index) => (
              <div key={index} className="space-y-2">
                <p className="font-medium text-sm">{resource.name}</p>
                <div className="flex items-center gap-1">
                  <MapPin className="h-3 w-3 text-muted-foreground" />
                  <p className="text-xs text-muted-foreground">{resource.address}</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Safety Information */}
      <Card className="mb-8" data-testid="card-safety-info">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Your Safety & Privacy
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <h4 className="font-medium text-sm">✓ Confidential Support</h4>
              <p className="text-xs text-muted-foreground">
                All help requests are private and secure. Your information is protected.
              </p>
            </div>
            
            <div className="space-y-2">
              <h4 className="font-medium text-sm">✓ Immediate Response</h4>
              <p className="text-xs text-muted-foreground">
                Emergency resources are available 24/7 with trained professionals.
              </p>
            </div>
            
            <div className="space-y-2">
              <h4 className="font-medium text-sm">✓ Cultural Sensitivity</h4>
              <p className="text-xs text-muted-foreground">
                Support services are designed with African contexts and cultural understanding.
              </p>
            </div>
            
            <div className="space-y-2">
              <h4 className="font-medium text-sm">✓ Multiple Languages</h4>
              <p className="text-xs text-muted-foreground">
                Help is available in English, Swahili, French, and other local languages.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Self-Care Resources */}
      <Card data-testid="card-self-care">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Heart className="h-5 w-5" />
            Immediate Self-Care Steps
          </CardTitle>
          <CardDescription>
            Things you can do right now to help yourself feel safer and more grounded.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-3">
              <h4 className="font-medium">Breathing Exercise</h4>
              <p className="text-sm text-muted-foreground">
                Breathe in for 4 counts, hold for 4, breathe out for 6. Repeat 5 times.
              </p>
              
              <h4 className="font-medium">Ground Yourself</h4>
              <p className="text-sm text-muted-foreground">
                Name 5 things you can see, 4 you can touch, 3 you can hear, 2 you can smell, 1 you can taste.
              </p>
            </div>
            
            <div className="space-y-3">
              <h4 className="font-medium">Reach Out</h4>
              <p className="text-sm text-muted-foreground">
                Call a trusted friend, family member, or use the emergency numbers above.
              </p>
              
              <h4 className="font-medium">Safe Space</h4>
              <p className="text-sm text-muted-foreground">
                Move to a place where you feel safe and comfortable, away from stressors.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Important Notice */}
      <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4 mt-6">
        <div className="flex items-start gap-3">
          <div className="text-yellow-600 dark:text-yellow-400 mt-1">⚠️</div>
          <div>
            <h4 className="font-medium text-yellow-800 dark:text-yellow-200 text-sm mb-1">
              Hackathon Simulation Notice
            </h4>
            <p className="text-xs text-yellow-700 dark:text-yellow-300">
              This emergency support system is simulated for demonstration purposes. 
              In a real deployment, these would connect to actual crisis intervention services, 
              licensed therapists, and local emergency resources with proper training and certification.
            </p>
          </div>
        </div>
      </div>

      <HelpModal 
        open={isHelpModalOpen}
        onOpenChange={setIsHelpModalOpen}
      />
    </div>
  );
}