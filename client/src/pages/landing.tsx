import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BookOpen, Brain, Users, Shield, Globe, Heart } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center">
              <BookOpen className="h-8 w-8 text-primary mr-3" />
              <h1 className="text-xl font-bold text-foreground">WellnessAI</h1>
            </div>
            <Button 
              onClick={() => window.location.href = '/demo-login'}
              className="bg-primary hover:bg-primary/90 text-primary-foreground"
              data-testid="button-login"
            >
              Get Started
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="gradient-bg text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl md:text-6xl font-bold mb-6">
            Your Digital Wellness Journey
          </h2>
          <p className="text-xl md:text-2xl mb-8 opacity-90 max-w-3xl mx-auto">
            Culturally-sensitive AI guidance and secure digital journaling across Africa. 
            Empowering wellness through technology that understands your context.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              size="lg"
              onClick={() => window.location.href = '/demo-login'}
              className="bg-white text-primary hover:bg-white/90"
              data-testid="button-start-journey"
            >
              Start Your Journey
            </Button>
            <Button 
              size="lg"
              variant="outline"
              className="border-white bg-white/10 text-white hover:bg-white hover:text-primary border-2 backdrop-blur-sm"
              onClick={() => {
                document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' });
              }}
              data-testid="button-learn-more"
            >
              Learn More
            </Button>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-20 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h3 className="text-3xl font-bold text-foreground mb-4">
              Wellness Technology Built for Africa
            </h3>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Our platform combines traditional wellness wisdom with modern AI technology, 
              designed specifically for African contexts and cultures.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <Card className="border-border hover:shadow-lg transition-shadow">
              <CardHeader>
                <Globe className="h-12 w-12 text-primary mb-4" />
                <CardTitle>Multilingual Support</CardTitle>
                <CardDescription>
                  Journal in English, Kiswahili, or Français with culturally-appropriate prompts and AI responses.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-border hover:shadow-lg transition-shadow">
              <CardHeader>
                <Brain className="h-12 w-12 text-accent mb-4" />
                <CardTitle>AI Wellness Insights</CardTitle>
                <CardDescription>
                  Get personalized summaries and suggestions that respect your cultural context and values.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-border hover:shadow-lg transition-shadow">
              <CardHeader>
                <Shield className="h-12 w-12 text-secondary mb-4" />
                <CardTitle>Privacy by Design</CardTitle>
                <CardDescription>
                  Your data stays secure and private, with encryption and local hosting compliance.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-border hover:shadow-lg transition-shadow">
              <CardHeader>
                <Users className="h-12 w-12 text-primary mb-4" />
                <CardTitle>Corporate Wellness</CardTitle>
                <CardDescription>
                  HR dashboards with anonymized insights to support employee wellbeing at scale.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-border hover:shadow-lg transition-shadow">
              <CardHeader>
                <Heart className="h-12 w-12 text-destructive mb-4" />
                <CardTitle>Crisis Support</CardTitle>
                <CardDescription>
                  Immediate escalation to professional help when needed, with local resource connections.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-border hover:shadow-lg transition-shadow">
              <CardHeader>
                <BookOpen className="h-12 w-12 text-accent mb-4" />
                <CardTitle>Guided Journaling</CardTitle>
                <CardDescription>
                  Thoughtful prompts that encourage reflection while respecting African cultural values.
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h3 className="text-3xl font-bold text-foreground mb-4">
              Trusted by Communities Across Africa
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Card>
              <CardContent className="pt-6">
                <p className="text-muted-foreground mb-4 italic">
                  "Finally, a wellness platform that understands our context. 
                  The Swahili prompts feel authentic and culturally relevant."
                </p>
                <div className="flex items-center">
                  <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center mr-3">
                    <span className="text-primary font-semibold">F</span>
                  </div>
                  <div>
                    <p className="font-semibold">Faith K.</p>
                    <p className="text-sm text-muted-foreground">University Student, Nairobi</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <p className="text-muted-foreground mb-4 italic">
                  "The corporate dashboard helps us support our team's wellbeing 
                  while maintaining complete privacy and confidentiality."
                </p>
                <div className="flex items-center">
                  <div className="w-10 h-10 bg-secondary/10 rounded-full flex items-center justify-center mr-3">
                    <span className="text-secondary font-semibold">A</span>
                  </div>
                  <div>
                    <p className="font-semibold">Amara N.</p>
                    <p className="text-sm text-muted-foreground">HR Manager, Lagos</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <p className="text-muted-foreground mb-4 italic">
                  "As a counselor, I appreciate how the platform escalates concerning cases 
                  while respecting user privacy and cultural sensitivities."
                </p>
                <div className="flex items-center">
                  <div className="w-10 h-10 bg-accent/10 rounded-full flex items-center justify-center mr-3">
                    <span className="text-accent font-semibold">K</span>
                  </div>
                  <div>
                    <p className="font-semibold">Dr. Kwame A.</p>
                    <p className="text-sm text-muted-foreground">Mental Health Professional, Accra</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-primary text-primary-foreground py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h3 className="text-3xl font-bold mb-4">
            Ready to Begin Your Wellness Journey?
          </h3>
          <p className="text-xl mb-8 opacity-90">
            Join thousands of individuals and organizations across Africa who are 
            prioritizing mental health and wellness with our culturally-sensitive platform.
          </p>
          <Button 
            size="lg"
            onClick={() => window.location.href = '/demo-login'}
            className="bg-white text-primary hover:bg-white/90"
            data-testid="button-join-now"
          >
            Join WellnessAI Today
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-card border-t border-border py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="col-span-2">
              <div className="flex items-center mb-4">
                <BookOpen className="h-6 w-6 text-primary mr-2" />
                <h4 className="text-lg font-bold">WellnessAI</h4>
              </div>
              <p className="text-muted-foreground mb-4">
                Empowering wellness through culturally-sensitive AI guidance and 
                secure digital journaling across Africa.
              </p>
            </div>
            
            <div>
              <h5 className="font-semibold mb-4">Support</h5>
              <ul className="space-y-2 text-muted-foreground">
                <li><a href="#" className="hover:text-foreground">Help Center</a></li>
                <li><a href="#" className="hover:text-foreground">Crisis Resources</a></li>
                <li><a href="#" className="hover:text-foreground">Community Guidelines</a></li>
              </ul>
            </div>
            
            <div>
              <h5 className="font-semibold mb-4">Legal</h5>
              <ul className="space-y-2 text-muted-foreground">
                <li><a href="#" className="hover:text-foreground">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-foreground">Terms of Service</a></li>
                <li><a href="#" className="hover:text-foreground">Data Protection</a></li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-border mt-8 pt-8 text-center text-muted-foreground">
            <p>&copy; 2024 WellnessAI Platform. Built with privacy and cultural sensitivity in mind.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
