import { Button } from "@/components/ui/button";
import luckyCharacter from "@assets/image_1769345773379.png";

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      <nav className="fixed top-0 w-full z-50 bg-background/80 backdrop-blur-sm border-b">
        <div className="container mx-auto px-6 py-4 flex items-center justify-end">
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
                src={luckyCharacter} 
                alt="Lucky character" 
                className="w-full max-w-md"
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
