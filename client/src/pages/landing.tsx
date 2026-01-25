import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Settings, Bug, Rocket, BarChart3, Shield, Users } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      <nav className="fixed top-0 w-full z-50 bg-background/80 backdrop-blur-sm border-b">
        <div className="container mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <Settings className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="font-bold text-xl">ORO24 I&M</span>
          </div>
          <Button asChild data-testid="button-login">
            <a href="/api/login">Sign In</a>
          </Button>
        </div>
      </nav>

      <main className="pt-24">
        <section className="container mx-auto px-6 py-20">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-6 leading-tight">
              Implementation & Maintenance
              <span className="text-primary block mt-2">Management System</span>
            </h1>
            <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
              Track system issues, analyze root causes, and manage new implementations 
              with the Technology Go-Live workflow. Built for the ORO24 Developments team.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Button size="lg" asChild data-testid="button-get-started">
                <a href="/api/login">Get Started</a>
              </Button>
            </div>
          </div>
        </section>

        <section className="container mx-auto px-6 py-16">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card className="hover-elevate">
              <CardContent className="pt-6">
                <div className="w-12 h-12 rounded-lg bg-red-500/10 flex items-center justify-center mb-4">
                  <Bug className="h-6 w-6 text-red-500" />
                </div>
                <h3 className="font-semibold text-lg mb-2">Issue Tracking</h3>
                <p className="text-muted-foreground text-sm">
                  Log and track system issues from all departments including CED, Leasing, Projects, Finance, and Community.
                </p>
              </CardContent>
            </Card>
            
            <Card className="hover-elevate">
              <CardContent className="pt-6">
                <div className="w-12 h-12 rounded-lg bg-orange-500/10 flex items-center justify-center mb-4">
                  <Shield className="h-6 w-6 text-orange-500" />
                </div>
                <h3 className="font-semibold text-lg mb-2">Root Cause Analysis</h3>
                <p className="text-muted-foreground text-sm">
                  Identify recurring issues and their root causes to eliminate problems and maintain system health.
                </p>
              </CardContent>
            </Card>
            
            <Card className="hover-elevate">
              <CardContent className="pt-6">
                <div className="w-12 h-12 rounded-lg bg-blue-500/10 flex items-center justify-center mb-4">
                  <Rocket className="h-6 w-6 text-blue-500" />
                </div>
                <h3 className="font-semibold text-lg mb-2">New Implementations</h3>
                <p className="text-muted-foreground text-sm">
                  Follow the Technology Go-Live flow with Kanban board from System Gathering to Deployment.
                </p>
              </CardContent>
            </Card>
            
            <Card className="hover-elevate">
              <CardContent className="pt-6">
                <div className="w-12 h-12 rounded-lg bg-green-500/10 flex items-center justify-center mb-4">
                  <BarChart3 className="h-6 w-6 text-green-500" />
                </div>
                <h3 className="font-semibold text-lg mb-2">Analytics & Reports</h3>
                <p className="text-muted-foreground text-sm">
                  Dynamic reports with Excel export to share progress with stakeholders and senior management.
                </p>
              </CardContent>
            </Card>
            
            <Card className="hover-elevate">
              <CardContent className="pt-6">
                <div className="w-12 h-12 rounded-lg bg-purple-500/10 flex items-center justify-center mb-4">
                  <Users className="h-6 w-6 text-purple-500" />
                </div>
                <h3 className="font-semibold text-lg mb-2">Team Management</h3>
                <p className="text-muted-foreground text-sm">
                  Manage team members, track who creates and resolves issues, and monitor workload distribution.
                </p>
              </CardContent>
            </Card>
            
            <Card className="hover-elevate">
              <CardContent className="pt-6">
                <div className="w-12 h-12 rounded-lg bg-cyan-500/10 flex items-center justify-center mb-4">
                  <Settings className="h-6 w-6 text-cyan-500" />
                </div>
                <h3 className="font-semibold text-lg mb-2">Customizable</h3>
                <p className="text-muted-foreground text-sm">
                  Add and manage departments, team members, issue categories, and more to fit your workflow.
                </p>
              </CardContent>
            </Card>
          </div>
        </section>

        <footer className="border-t py-8">
          <div className="container mx-auto px-6 text-center text-sm text-muted-foreground">
            <p>ORO24 Developments - Implementation & Maintenance System</p>
          </div>
        </footer>
      </main>
    </div>
  );
}
