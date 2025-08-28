import React, { useState } from 'react';
import { Link, useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { AccessibilityToggle } from '@/components/AccessibilityControls';
import { Menu, BookOpen, BarChart3, Building, Heart, Settings, Lightbulb } from 'lucide-react';
import { cn } from '@/lib/utils';

interface NavItem {
  href: string;
  label: string;
  icon: React.ReactNode;
}

const navItems: NavItem[] = [
  { href: '/', label: 'Dashboard', icon: <BarChart3 className="h-4 w-4" /> },
  { href: '/journal', label: 'Journal', icon: <BookOpen className="h-4 w-4" /> },
  { href: '/insights', label: 'Insights', icon: <Lightbulb className="h-4 w-4" /> },
  { href: '/corporate', label: 'Corporate', icon: <Building className="h-4 w-4" /> },
  { href: '/help', label: 'Help Me Now', icon: <Heart className="h-4 w-4" /> },
  { href: '/settings', label: 'Settings', icon: <Settings className="h-4 w-4" /> },
];

export function ResponsiveNavigation() {
  const [location] = useLocation();
  const [isOpen, setIsOpen] = useState(false);

  const NavLinks = ({ mobile = false }: { mobile?: boolean }) => (
    <nav className={cn(
      mobile ? "flex flex-col space-y-2" : "hidden md:flex md:space-x-1"
    )}>
      {navItems.map((item) => (
        <Link key={item.href} href={item.href}>
          <Button
            variant={location === item.href ? "default" : "ghost"}
            className={cn(
              "w-full justify-start gap-2",
              mobile ? "h-12 text-base" : "h-9 text-sm",
              location === item.href && "bg-primary text-primary-foreground"
            )}
            onClick={() => mobile && setIsOpen(false)}
            data-testid={`link-nav-${item.label.toLowerCase().replace(' ', '-')}`}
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
            <div className="flex items-center space-x-2" data-testid="link-logo">
              <Heart className="h-6 w-6 text-primary" />
              <span className="hidden sm:inline-block font-bold text-lg">WellnessAI</span>
              <span className="sm:hidden font-bold text-lg">WAI</span>
            </div>
          </Link>
          
          <NavLinks />
        </div>

        <div className="flex items-center space-x-2">
          <AccessibilityToggle />
          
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