import React, { useState } from 'react';
import { Link, useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { AccessibilityToggle } from '@/components/AccessibilityControls';
import { Menu, BookOpen, BarChart3, Building, Heart, Settings, Lightbulb, User, LogOut } from 'lucide-react';
import { LanguageSelector } from '@/components/ui/language-selector';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';
import { useLanguage } from '@/contexts/LanguageContext';
import { t, type Language } from '@/lib/i18n';
import { cn } from '@/lib/utils';

interface NavItem {
  href: string;
  label: string;
  icon: React.ReactNode;
}

const getNavItems = (language: any): NavItem[] => [
  { href: '/', label: t('dashboard', language), icon: <BarChart3 className="h-4 w-4" /> },
  { href: '/journal', label: t('journal', language), icon: <BookOpen className="h-4 w-4" /> },
  { href: '/insights', label: t('insights', language), icon: <Lightbulb className="h-4 w-4" /> },
  { href: '/corporate', label: t('corporate', language), icon: <Building className="h-4 w-4" /> },
  { href: '/help', label: t('helpMeNow', language), icon: <Heart className="h-4 w-4" style={{color: '#f97316'}} /> },
  { href: '/settings', label: t('settings', language), icon: <Settings className="h-4 w-4" /> },
];

export function ResponsiveNavigation() {
  const [location] = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const { language, setLanguage } = useLanguage();
  const { user } = useAuth();
  const { toast } = useToast();
  
  const userName = user?.firstName || user?.email?.split('@')[0] || t('friend', language);
  
  // Get nav items with current language and filter based on user role
  const navItems = getNavItems(language);
  const filteredNavItems = navItems.filter(item => {
    if (item.href === '/corporate') {
      return user?.role === 'hr_manager';
    }
    return true;
  });

  const NavLinks = ({ mobile = false }: { mobile?: boolean }) => (
    <nav className={cn(
      mobile ? "flex flex-col space-y-2" : "hidden md:flex md:space-x-1"
    )}>
      {filteredNavItems.map((item) => (
        <Link key={item.href} href={item.href}>
          <Button
            variant={location === item.href ? "default" : "ghost"}
            className={cn(
              "justify-start gap-2",
              mobile ? "w-full h-12 text-base" : "h-9 text-sm",
              location === item.href && "bg-primary text-primary-foreground"
            )}
            onClick={() => mobile && setIsOpen(false)}
            data-testid={`link-nav-${item.label.toLowerCase().replace(/\s+/g, '-')}`}
          >
            {item.icon}
            {item.label}
          </Button>
        </Link>
      ))}
    </nav>
  );

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between px-4">
        <div className="flex items-center space-x-4">
          <Link href="/">
            <div className="flex items-center space-x-2 cursor-pointer hover:opacity-80 transition-opacity" data-testid="link-logo">
              <Heart className="h-6 w-6 text-primary" />
              <span className="hidden sm:inline-block font-bold text-lg">WellnessAI</span>
              <span className="sm:hidden font-bold text-lg">WAI</span>
            </div>
          </Link>
          
          <NavLinks />
        </div>

        <div className="flex items-center space-x-4">
          <LanguageSelector value={language} onValueChange={(value) => setLanguage(value as Language)} />
          
          <AccessibilityToggle />
          
          {/* Profile Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-10 w-10 rounded-full p-0" data-testid="button-profile">
                <div className="h-8 w-8 rounded-full bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center">
                  <span className="text-primary-foreground font-semibold text-sm">
                    {userName[0]?.toUpperCase()}
                  </span>
                </div>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <div className="flex items-center justify-start gap-2 p-2">
                <div className="h-8 w-8 rounded-full bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center">
                  <span className="text-primary-foreground font-semibold text-sm">
                    {userName[0]?.toUpperCase()}
                  </span>
                </div>
                <div className="flex flex-col space-y-1">
                  <p className="text-sm font-medium">{userName}</p>
                  <p className="text-xs text-muted-foreground">{user?.email}</p>
                </div>
              </div>
              <DropdownMenuSeparator />
              <Link href="/profile">
                <DropdownMenuItem>
                  <User className="mr-2 h-4 w-4" />
                  {t('profile', language)}
                </DropdownMenuItem>
              </Link>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => window.location.href = '/api/logout'}>
                <LogOut className="mr-2 h-4 w-4" />
                {t('logout', language)}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          
          {/* Mobile Navigation */}
          <Sheet open={isOpen} onOpenChange={setIsOpen}>
            <SheetTrigger asChild>
              <Button 
                variant="ghost" 
                size="sm" 
                className="md:hidden"
                data-testid="button-mobile-menu"
              >
                <Menu className="h-5 w-5" />
                <span className="sr-only">Toggle navigation menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-64">
              <div className="flex flex-col space-y-4 mt-6">
                <div className="flex items-center space-x-2 mb-4">
                  <Heart className="h-6 w-6 text-primary" />
                  <span className="font-bold text-lg">WellnessAI</span>
                </div>
                <NavLinks mobile />
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}