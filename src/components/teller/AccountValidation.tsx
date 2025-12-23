import { useState } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { CheckCircle, XCircle, User, CreditCard, DollarSign, Lock } from "lucide-react";
import { Customer } from "./types";

interface AccountValidationProps {
  onAccountValidated: (customer: Customer) => void;
  customer: Customer | null;
  disabled?: boolean;
}

// Mock customer database
const mockCustomers: Record<string, Customer> = {
  "123456789": {
    accountNumber: "123456789",
    name: "John Smith",
    balance: 2500.00,
    accountType: "checking",
    status: "active"
  },
  "987654321": {
    accountNumber: "987654321",
    name: "Sarah Johnson",
    balance: 5750.50,
    accountType: "savings",
    status: "active"
  },
  "555666777": {
    accountNumber: "555666777",
    name: "Michael Brown",
    balance: 150.25,
    accountType: "checking",
    status: "frozen"
  }
};

export function AccountValidation({ onAccountValidated, customer, disabled = false }: AccountValidationProps) {
  const [accountNumber, setAccountNumber] = useState("");
  const [isValidating, setIsValidating] = useState(false);
  const [error, setError] = useState("");

  const handleValidation = async () => {
    if (!accountNumber.trim()) {
      setError("Please enter an account number");
      return;
    }

    setIsValidating(true);
    setError("");

    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 1000));

    const foundCustomer = mockCustomers[accountNumber];
    
    if (foundCustomer) {
      if (foundCustomer.status === "frozen") {
        setError("Account is frozen. Please contact customer service.");
      } else {
        onAccountValidated(foundCustomer);
      }
    } else {
      setError("Account not found. Please verify the account number.");
    }

    setIsValidating(false);
  };

  const handleReset = () => {
    setAccountNumber("");
    setError("");
    onAccountValidated(null as any);
  };

  return (
    <Card className={`w-full ${disabled ? 'opacity-60' : ''}`}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          {disabled ? <Lock className="h-5 w-5 text-slate-400" /> : <User className="h-5 w-5" />}
          Account Validation
        </CardTitle>
        <CardDescription>
          {disabled 
            ? "Till must be open to validate customer accounts"
            : "Enter customer account number to begin transaction"
          }
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {!customer ? (
          <>
            <div className="flex gap-2">
              <Input
                placeholder="Enter account number (e.g., 123456789)"
                value={accountNumber}
                onChange={(e) => setAccountNumber(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && !disabled && handleValidation()}
                disabled={isValidating || disabled}
                className="flex-1"
              />
              <Button 
                onClick={handleValidation}
                disabled={isValidating || !accountNumber.trim() || disabled}
                className="min-w-[100px]"
              >
                {isValidating ? "Validating..." : "Validate"}
              </Button>
            </div>

            {error && (
              <Alert variant="destructive">
                <XCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {disabled && (
              <Alert>
                <Lock className="h-4 w-4" />
                <AlertDescription>
                  Account validation is disabled. Please open your till first.
                </AlertDescription>
              </Alert>
            )}

            {!disabled && (
              <div className="text-sm text-muted-foreground">
                <p className="font-medium mb-1">Test Account Numbers:</p>
                <ul className="space-y-1">
                  <li>• 123456789 (John Smith - Active)</li>
                  <li>• 987654321 (Sarah Johnson - Active)</li>
                  <li>• 555666777 (Michael Brown - Frozen)</li>
                </ul>
              </div>
            )}
          </>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            <Alert className="border-green-200 bg-green-50">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <AlertDescription className="text-green-800">
                Account validated successfully
              </AlertDescription>
            </Alert>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-slate-50 rounded-lg">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4 text-slate-600" />
                  <span className="text-sm font-medium text-slate-600">Customer Name</span>
                </div>
                <p className="font-semibold text-slate-900">{customer.name}</p>
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <CreditCard className="h-4 w-4 text-slate-600" />
                  <span className="text-sm font-medium text-slate-600">Account Number</span>
                </div>
                <p className="font-mono text-slate-900">{customer.accountNumber}</p>
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <DollarSign className="h-4 w-4 text-slate-600" />
                  <span className="text-sm font-medium text-slate-600">Current Balance</span>
                </div>
                <p className="font-semibold text-green-600">
                  ${customer.balance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </p>
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-slate-600">Account Type</span>
                </div>
                <Badge variant={customer.accountType === 'checking' ? 'default' : 'secondary'}>
                  {customer.accountType.charAt(0).toUpperCase() + customer.accountType.slice(1)}
                </Badge>
              </div>
            </div>

            <Button variant="outline" onClick={handleReset} className="w-full" disabled={disabled}>
              Validate Different Account
            </Button>
          </motion.div>
        )}
      </CardContent>
    </Card>
  );
}