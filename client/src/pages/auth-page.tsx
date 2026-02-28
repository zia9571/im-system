import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import luckyCharacter from "@assets/image_1769345773379.png";

export default function AuthPage() {
  const [, navigate] = useLocation();
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const authMutation = useMutation({
    mutationFn: async () => {
      const endpoint = isLogin ? "/api/auth/login" : "/api/auth/register";
      const body = isLogin
        ? { username, password }
        : { username, password, firstName: firstName || undefined, lastName: lastName || undefined };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || "Authentication failed");
      }

      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      navigate("/");
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    authMutation.mutate();
  };

  return (
    <div className="h-screen flex flex-col overflow-hidden" style={{ backgroundColor: '#fefefe' }}>
      <nav className="w-full border-b shrink-0" style={{ backgroundColor: '#fefefe' }}>
        <div className="container mx-auto px-6 py-3 flex items-center justify-between">
          <a href="/" className="text-lg font-bold text-gray-900" data-testid="link-home">
            I&M System
          </a>
          <Button
            variant="ghost"
            onClick={() => window.history.back()}
            data-testid="button-back"
            className="text-gray-600"
          >
            Back
          </Button>
        </div>
      </nav>

      <main className="flex-1 flex items-center justify-center" style={{ backgroundColor: '#fefefe' }}>
        <div className="flex flex-col md:flex-row items-center gap-12 max-w-4xl mx-auto px-6">
          <div className="hidden md:flex flex-1 justify-center">
            <img
              src={luckyCharacter}
              alt="Lucky character"
              className="w-full max-w-xs"
              data-testid="img-auth-illustration"
            />
          </div>

          <div className="flex-1 w-full max-w-md">
            <Card className="border-gray-200 shadow-lg">
              <CardHeader className="text-center">
                <CardTitle className="text-2xl text-gray-900" data-testid="text-auth-title">
                  {isLogin ? "Welcome Back" : "Create Account"}
                </CardTitle>
                <p className="text-sm text-gray-500">
                  {isLogin
                    ? "Sign in to access your dashboard"
                    : "Register to get started"}
                </p>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="username" className="text-gray-700">Username</Label>
                    <Input
                      id="username"
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="Enter your username"
                      required
                      minLength={3}
                      data-testid="input-username"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="password" className="text-gray-700">Password</Label>
                    <Input
                      id="password"
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      required
                      minLength={6}
                      data-testid="input-password"
                    />
                  </div>

                  {!isLogin && (
                    <>
                      <div className="space-y-2">
                        <Label htmlFor="firstName" className="text-gray-700">First Name (optional)</Label>
                        <Input
                          id="firstName"
                          type="text"
                          value={firstName}
                          onChange={(e) => setFirstName(e.target.value)}
                          placeholder="Enter your first name"
                          data-testid="input-first-name"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="lastName" className="text-gray-700">Last Name (optional)</Label>
                        <Input
                          id="lastName"
                          type="text"
                          value={lastName}
                          onChange={(e) => setLastName(e.target.value)}
                          placeholder="Enter your last name"
                          data-testid="input-last-name"
                        />
                      </div>
                    </>
                  )}

                  <Button
                    type="submit"
                    className="w-full bg-[#a8c686] hover:bg-[#95b574] text-white"
                    disabled={authMutation.isPending}
                    data-testid="button-auth-submit"
                  >
                    {authMutation.isPending
                      ? "Please wait..."
                      : isLogin
                        ? "Sign In"
                        : "Create Account"}
                  </Button>
                </form>

                <div className="mt-4 text-center">
                  <button
                    type="button"
                    onClick={() => {
                      setIsLogin(!isLogin);
                      setUsername("");
                      setPassword("");
                      setFirstName("");
                      setLastName("");
                    }}
                    className="text-sm text-[#a8c686] hover:text-[#95b574] underline"
                    data-testid="button-toggle-auth-mode"
                  >
                    {isLogin
                      ? "Don't have an account? Register"
                      : "Already have an account? Sign In"}
                  </button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      <footer className="border-t py-4 shrink-0" style={{ backgroundColor: '#fefefe' }}>
        <div className="container mx-auto px-6 text-center text-sm text-gray-500">
          <p>Designed and built by Zasha. All rights reserved &copy; 2026</p>
        </div>
      </footer>
    </div>
  );
}
