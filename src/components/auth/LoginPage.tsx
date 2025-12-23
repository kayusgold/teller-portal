import { useState } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Checkbox } from "@/components/ui/checkbox";
import { Building2, Lock, User, AlertCircle } from "lucide-react";

interface LoginPageProps {
  onLogin: (user: any) => void;
}

export default function LoginPage({ onLogin }: LoginPageProps) {
  const [credentials, setCredentials] = useState({
    employeeId: "",
    password: "",
    rememberMe: false
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  // Mock user database
  const mockUsers = {
    "T001": { 
      id: "T001", 
      name: "Sarah Johnson", 
      role: "Senior Teller", 
      branch: "Downtown Branch",
      password: "password123"
    },
    "T002": { 
      id: "T002", 
      name: "Michael Chen", 
      role: "Teller", 
      branch: "Downtown Branch",
      password: "password123"
    },
    "M001": { 
      id: "M001", 
      name: "Jennifer Davis", 
      role: "Branch Manager", 
      branch: "Downtown Branch",
      password: "manager123"
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));

    const user = mockUsers[credentials.employeeId as keyof typeof mockUsers];
    
    if (user && user.password === credentials.password) {
      onLogin(user);
    } else {
      setError("Invalid employee ID or password. Please try again.");
    }
    
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-slate-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-md"
      >
        {/* Bank Logo & Header */}
        <div className="text-center mb-8">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring" }}
            className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-4"
          >
            <Building2 className="h-8 w-8 text-white" />
          </motion.div>
          <h1 className="text-2xl font-bold text-slate-900">SecureBank</h1>
          <p className="text-slate-600">Teller Management System</p>
        </div>

        <Card className="shadow-xl border-0">
          <CardHeader className="space-y-1">
            <CardTitle className="text-xl text-center">Employee Login</CardTitle>
            <CardDescription className="text-center">
              Enter your credentials to access the banking system
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="employeeId">Employee ID</Label>
                <div className="relative">
                  <User className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                  <Input
                    id="employeeId"
                    placeholder="Enter your employee ID"
                    value={credentials.employeeId}
                    onChange={(e) => setCredentials(prev => ({ ...prev, employeeId: e.target.value }))}
                    className="pl-10"
                    disabled={isLoading}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                  <Input
                    id="password"
                    type="password"
                    placeholder="Enter your password"
                    value={credentials.password}
                    onChange={(e) => setCredentials(prev => ({ ...prev, password: e.target.value }))}
                    className="pl-10"
                    disabled={isLoading}
                  />
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="rememberMe"
                  checked={credentials.rememberMe}
                  onCheckedChange={(checked) => 
                    setCredentials(prev => ({ ...prev, rememberMe: checked as boolean }))
                  }
                />
                <Label htmlFor="rememberMe" className="text-sm">
                  Remember me on this device
                </Label>
              </div>

              {error && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <Button 
                type="submit" 
                className="w-full" 
                disabled={isLoading || !credentials.employeeId || !credentials.password}
              >
                {isLoading ? "Signing in..." : "Sign In"}
              </Button>
            </form>

            <div className="mt-6 pt-4 border-t border-slate-200">
              <div className="text-sm text-slate-600 space-y-1">
                <p className="font-medium">Test Credentials:</p>
                <p>• Teller: T001 / password123</p>
                <p>• Teller: T002 / password123</p>
                <p>• Manager: M001 / manager123</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="mt-6 text-center text-xs text-slate-500">
          <p>© 2024 SecureBank. All rights reserved.</p>
          <p>For technical support, contact IT Help Desk</p>
        </div>
      </motion.div>
    </div>
  );
}