import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2, Shield } from "lucide-react";
import pharmacyBg from "@assets/stock_images/bright_modern_pharma_c05a13ed.jpg";
import blissLogo from "@assets/blisshealth-logo.png";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const { login, isLoginPending, loginError } = useAuth();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    login({ username, password });
  };

  return (
    <div className="relative flex items-center justify-center min-h-screen overflow-hidden">
      {/* Background Image with Subtle Overlay */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ 
          backgroundImage: `url(${pharmacyBg})`,
        }}
      >
        {/* Subtle gradient overlay for better text readability while keeping image bright */}
        <div className="absolute inset-0 bg-gradient-to-br from-white/30 via-white/20 to-white/30 dark:from-black/40 dark:via-black/30 dark:to-black/40"></div>
      </div>

      {/* Content */}
      <div className="relative z-10 w-full max-w-md px-4">
        {/* Logo */}
        <div className="flex justify-center mb-8">
          <img 
            src={blissLogo} 
            alt="BLISS Health" 
            className="h-16 w-auto drop-shadow-2xl"
          />
        </div>

        {/* Login Card with Glass Morphism Effect */}
        <Card className="border-white/20 bg-white/95 dark:bg-black/80 backdrop-blur-xl shadow-2xl">
          <CardHeader className="space-y-1 pb-6">
            <div className="flex items-center gap-2 justify-center mb-2">
              <Shield className="h-6 w-6 text-primary" />
              <CardTitle className="text-2xl font-bold text-center">
                PharmDispense
              </CardTitle>
            </div>
            <CardDescription className="text-center">
              Pharmaceutical Vaccine Dispensing System
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="username">Username</Label>
                <Input
                  id="username"
                  data-testid="input-username"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                  disabled={isLoginPending}
                  className="bg-white/50 dark:bg-black/50"
                  placeholder="Enter your username"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  data-testid="input-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  disabled={isLoginPending}
                  className="bg-white/50 dark:bg-black/50"
                  placeholder="Enter your password"
                />
              </div>
              {loginError && (
                <Alert variant="destructive" data-testid="alert-login-error">
                  <AlertDescription>
                    {loginError instanceof Error ? loginError.message : "Login failed"}
                  </AlertDescription>
                </Alert>
              )}
              <Button
                type="submit"
                className="w-full"
                disabled={isLoginPending}
                data-testid="button-login"
              >
                {isLoginPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Signing in...
                  </>
                ) : (
                  "Sign In"
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Footer Text */}
        <p className="text-center mt-6 text-sm text-gray-700 dark:text-white/90 drop-shadow-md font-medium">
          Secure pharmaceutical management for healthcare professionals
        </p>
      </div>
    </div>
  );
}
