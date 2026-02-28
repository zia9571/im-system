import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import luckyCharacter from "@assets/image_1769345773379.png";

export default function Landing() {
  const [, navigate] = useLocation();

  return (
    <div className="h-screen flex flex-col overflow-hidden" style={{ backgroundColor: '#fefefe' }}>
      <nav className="w-full border-b shrink-0" style={{ backgroundColor: '#fefefe' }}>
        <div className="container mx-auto px-6 py-3 flex items-center justify-end">
          <Button
            data-testid="button-login"
            className="bg-[#a8c686] hover:bg-[#95b574] text-white border-[#95b574]"
            onClick={() => navigate("/auth")}
          >
            Sign In
          </Button>
        </div>
      </nav>

      <main className="flex-1 flex items-center" style={{ backgroundColor: '#fefefe' }}>
        <section className="container mx-auto px-6">
          <div className="flex flex-col md:flex-row items-center gap-8 max-w-5xl mx-auto">
            <div className="flex-1 text-center md:text-left">
              <h1 className="text-4xl md:text-5xl font-bold mb-4 leading-tight text-gray-900">
                Implementation & Maintenance
                <span className="text-[#a8c686] block mt-2">Made Simple</span>
              </h1>
              <p className="text-lg text-gray-600 mb-6 max-w-lg">
                Track issues, manage projects, and analyze root causes all in one place. 
                Built for teams who want to get things done.
              </p>
              <Button
                size="lg"
                data-testid="button-get-started"
                className="bg-[#a8c686] hover:bg-[#95b574] text-white border-[#95b574]"
                onClick={() => navigate("/auth")}
              >
                Get Started
              </Button>
            </div>
            <div className="flex-1 flex justify-center">
              <img 
                src={luckyCharacter} 
                alt="Lucky character" 
                className="w-full max-w-sm"
                data-testid="img-hero-illustration"
              />
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t py-4 shrink-0" style={{ backgroundColor: '#fefefe' }}>
        <div className="container mx-auto px-6 text-center text-sm text-gray-500">
          <p>Designed and built by Zasha. All rights reserved &copy; 2026</p>
        </div>
      </footer>
    </div>
  );
}
