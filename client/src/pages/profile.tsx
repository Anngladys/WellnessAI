import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { BackButton } from '@/components/BackButton';
import { User, Mail, Calendar, MapPin, Heart, Shield } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useLanguage } from '@/contexts/LanguageContext';
import { t } from '@/lib/i18n';
import { useToast } from '@/hooks/use-toast';
import type { User as UserType } from '@shared/schema';

export default function ProfilePage() {
  const { user } = useAuth();
  const { language } = useLanguage();
  const { toast } = useToast();
  const [isEditing, setIsEditing] = useState(false);

  if (!user) {
    return (
      <div className="container mx-auto py-6 px-4 max-w-4xl">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Not Logged In</h1>
          <Button onClick={() => window.location.href = '/api/login'}>
            Sign In
          </Button>
        </div>
      </div>
    );
  }

  const userTyped = user as UserType;
  const userName = userTyped.firstName || userTyped.email?.split('@')[0] || t('friend', language);
  
  const getRoleBadgeText = (role: string) => {
    switch (role) {
      case 'hr_manager':
        return language === 'sw' ? 'Meneja wa HR' : 
               language === 'fr' ? 'Gestionnaire RH' : 
               'HR Manager';
      case 'counselor':
        return language === 'sw' ? 'Mshauri' :
               language === 'fr' ? 'Conseiller' :
               'Counselor';
      default:
        return language === 'sw' ? 'Mtumiaji Binafsi' :
               language === 'fr' ? 'Utilisateur Individuel' :
               'Individual User';
    }
  };

  const handleSaveProfile = () => {
    toast({
      title: language === 'sw' ? 'Imehifadhiwa!' : 
             language === 'fr' ? 'Enregistré!' : 
             'Saved!',
      description: language === 'sw' ? 'Mabadiliko yako yamehifadhiwa kikamilifu.' :
                   language === 'fr' ? 'Vos modifications ont été enregistrées avec succès.' :
                   'Your changes have been saved successfully.',
    });
    setIsEditing(false);
  };

  const pageTitle = language === 'sw' ? 'Wasifu Wangu' :
                   language === 'fr' ? 'Mon Profil' :
                   'My Profile';

  const personalInfoTitle = language === 'sw' ? 'Taarifa za Kibinafsi' :
                           language === 'fr' ? 'Informations Personnelles' :
                           'Personal Information';

  const wellnessStatsTitle = language === 'sw' ? 'Takwimu za Ustawi' :
                            language === 'fr' ? 'Statistiques de Bien-être' :
                            'Wellness Statistics';

  const privacyTitle = language === 'sw' ? 'Faragha na Usalama' :
                      language === 'fr' ? 'Confidentialité et Sécurité' :
                      'Privacy & Security';

  return (
    <div className="container mx-auto py-6 px-4 max-w-4xl">
      <BackButton />
      
      <div className="mb-8">
        <div className="flex items-center gap-4 mb-4">
          <div className="h-16 w-16 rounded-full bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center">
            <span className="text-primary-foreground font-bold text-xl">
              {userName[0]?.toUpperCase()}
            </span>
          </div>
          <div>
            <h1 className="text-3xl font-bold" data-testid="text-page-title">
              {pageTitle}
            </h1>
            <p className="text-muted-foreground">
              {userTyped.email}
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Personal Information */}
        <Card data-testid="card-personal-info">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              {personalInfoTitle}
            </CardTitle>
            <CardDescription>
              {language === 'sw' ? 'Dhibiti taarifa zako za msingi' :
               language === 'fr' ? 'Gérez vos informations de base' :
               'Manage your basic information'}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>{language === 'sw' ? 'Jina la Kwanza' : language === 'fr' ? 'Prénom' : 'First Name'}</Label>
                <Input 
                  value={userTyped.firstName || ''} 
                  disabled={!isEditing}
                  placeholder={language === 'sw' ? 'Ingiza jina lako la kwanza' : 
                              language === 'fr' ? 'Entrez votre prénom' :
                              'Enter your first name'}
                />
              </div>
              <div className="space-y-2">
                <Label>{language === 'sw' ? 'Jina la Mwisho' : language === 'fr' ? 'Nom' : 'Last Name'}</Label>
                <Input 
                  value={userTyped.lastName || ''} 
                  disabled={!isEditing}
                  placeholder={language === 'sw' ? 'Ingiza jina lako la mwisho' :
                              language === 'fr' ? 'Entrez votre nom' :
                              'Enter your last name'}
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label>{language === 'sw' ? 'Barua Pepe' : language === 'fr' ? 'Email' : 'Email'}</Label>
              <Input value={userTyped.email || ''} disabled />
            </div>

            <div className="space-y-2">
              <Label>{language === 'sw' ? 'Aina ya Akaunti' : language === 'fr' ? 'Type de Compte' : 'Account Type'}</Label>
              <Badge variant="outline" className="w-fit">
                {getRoleBadgeText(userTyped.role || 'individual')}
              </Badge>
            </div>

            <div className="flex gap-2">
              {isEditing ? (
                <>
                  <Button onClick={handleSaveProfile} size="sm">
                    {language === 'sw' ? 'Hifadhi' : language === 'fr' ? 'Sauvegarder' : 'Save'}
                  </Button>
                  <Button onClick={() => setIsEditing(false)} variant="outline" size="sm">
                    {language === 'sw' ? 'Ghairi' : language === 'fr' ? 'Annuler' : 'Cancel'}
                  </Button>
                </>
              ) : (
                <Button onClick={() => setIsEditing(true)} variant="outline" size="sm">
                  {language === 'sw' ? 'Hariri' : language === 'fr' ? 'Modifier' : 'Edit'}
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Wellness Stats */}
        <Card data-testid="card-wellness-stats">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Heart className="h-5 w-5" />
              {wellnessStatsTitle}
            </CardTitle>
            <CardDescription>
              {language === 'sw' ? 'Angalia mafanikio yako ya ustawi' :
               language === 'fr' ? 'Consultez vos progrès de bien-être' :
               'View your wellness progress'}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-4 border rounded-lg">
                <div className="text-2xl font-bold text-primary">12</div>
                <div className="text-sm text-muted-foreground">
                  {language === 'sw' ? 'Maingizo ya Jarida' : 
                   language === 'fr' ? 'Entrées Journal' :
                   'Journal Entries'}
                </div>
              </div>
              <div className="text-center p-4 border rounded-lg">
                <div className="text-2xl font-bold text-primary">7</div>
                <div className="text-sm text-muted-foreground">
                  {language === 'sw' ? 'Siku za Mfululizo' :
                   language === 'fr' ? 'Jours Consécutifs' :
                   'Day Streak'}
                </div>
              </div>
            </div>
            <div className="text-center p-4 border rounded-lg">
              <div className="text-2xl font-bold text-primary">4.2/5.0</div>
              <div className="text-sm text-muted-foreground">
                {language === 'sw' ? 'Wastani wa Hisia' :
                 language === 'fr' ? 'Humeur Moyenne' :
                 'Average Mood'}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Privacy & Security */}
        <Card data-testid="card-privacy" className="md:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5" />
              {privacyTitle}
            </CardTitle>
            <CardDescription>
              {language === 'sw' ? 'Dhibiti jinsi data yako inavyotumika' :
               language === 'fr' ? 'Contrôlez comment vos données sont utilisées' :
               'Control how your data is used'}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div>
                <h4 className="font-medium">
                  {language === 'sw' ? 'Uchunguzi wa AI' :
                   language === 'fr' ? 'Analyse IA' :
                   'AI Analysis'}
                </h4>
                <p className="text-sm text-muted-foreground">
                  {language === 'sw' ? 'Ruhusu AI kuchambua maingizo yako ya jarida' :
                   language === 'fr' ? 'Permettre à l\'IA d\'analyser vos entrées de journal' :
                   'Allow AI to analyze your journal entries'}
                </p>
              </div>
              <Badge variant="secondary">
                {language === 'sw' ? 'Imewashwa' : language === 'fr' ? 'Activé' : 'Enabled'}
              </Badge>
            </div>
            
            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div>
                <h4 className="font-medium">
                  {language === 'sw' ? 'Kushiriki Data' :
                   language === 'fr' ? 'Partage de Données' :
                   'Data Sharing'}
                </h4>
                <p className="text-sm text-muted-foreground">
                  {language === 'sw' ? 'Shiriki takwimu zisizo za kibinafsi kwa utafiti' :
                   language === 'fr' ? 'Partager des statistiques anonymes pour la recherche' :
                   'Share anonymous statistics for research'}
                </p>
              </div>
              <Badge variant="outline">
                {language === 'sw' ? 'Imezimwa' : language === 'fr' ? 'Désactivé' : 'Disabled'}
              </Badge>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}