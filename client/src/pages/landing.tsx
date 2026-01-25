import { Button } from "@/components/ui/button";
import { Settings } from "lucide-react";
import teamIllustration from "../assets/images/team-illustration.png";

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      <nav className="fixed top-0 w-full z-50 bg-background/80 backdrop-blur-sm border-b">
        <div className="container mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <Settings className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="font-bold text-xl">I&M System</span>
          </div>
          <Button asChild data-testid="button-login">
            <a href="/api/login">Sign In</a>
          </Button>
        </div>
      </nav>

      <main className="pt-24">
        <section className="container mx-auto px-6 py-16 md:py-24">
          <div className="flex flex-col md:flex-row items-center gap-12 max-w-5xl mx-auto">
            <div className="flex-1 text-center md:text-left">
              <h1 className="text-4xl md:text-5xl font-bold mb-6 leading-tight">
                Implementation & Maintenance
                <span className="text-primary block mt-2">Made Simple</span>
              </h1>
              <p className="text-lg text-muted-foreground mb-8 max-w-lg">
                Track issues, manage projects, and analyze root causes all in one place. 
                Built for teams who want to get things done.
              </p>
              <Button size="lg" asChild data-testid="button-get-started">
                <a href="/api/login">Get Started</a>
              </Button>
            </div>
            <div className="flex-1 flex justify-center">
              <img 
                src={teamIllustration} 
                alt="Team collaboration" 
                className="w-full max-w-md rounded-lg"
                data-testid="img-hero-illustration"
              />
            </div>
          </div>
        </section>

        <footer className="border-t py-8">
          <div className="container mx-auto px-6 text-center text-sm text-muted-foreground">
            <p>Implementation & Maintenance System</p>
          </div>
        </footer>
      </main>
    </div>
  );
}
