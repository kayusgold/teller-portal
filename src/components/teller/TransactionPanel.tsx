import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import { TrendingUp, TrendingDown, Calculator, AlertTriangle } from "lucide-react";
import { Customer, Transaction, TillBalance, DenominationInput } from "./types";

interface TransactionPanelProps {
  customer: Customer;
  tillBalance: TillBalance;
  onTransactionCreated: (transaction: Transaction) => void;
}

const DENOMINATIONS = [100, 50, 20, 10, 5, 1];

export function TransactionPanel({ customer, tillBalance, onTransactionCreated }: TransactionPanelProps) {
  const [activeTab, setActiveTab] = useState<'deposit' | 'withdrawal'>('deposit');
  const [denominations, setDenominations] = useState<Record<number, number>>({});
  const [withdrawalAmount, setWithdrawalAmount] = useState("");
  const [suggestedDenominations, setSuggestedDenominations] = useState<Record<number, number>>({});
  const [error, setError] = useState("");

  const totalAmount = Object.entries(denominations).reduce(
    (sum, [denom, count]) => sum + (parseInt(denom) * count), 0
  );

  const handleDenominationChange = (denomination: number, value: string) => {
    const count = parseInt(value) || 0;
    setDenominations(prev => ({
      ...prev,
      [denomination]: count
    }));
    setError("");
  };

  const suggestWithdrawalDenominations = (amount: number) => {
    const suggested: Record<number, number> = {};
    let remaining = amount;

    // Greedy algorithm to suggest denominations
    for (const denom of DENOMINATIONS) {
      const available = tillBalance.denominations[denom] || 0;
      const needed = Math.floor(remaining / denom);
      const canGive = Math.min(needed, available);
      
      if (canGive > 0) {
        suggested[denom] = canGive;
        remaining -= canGive * denom;
      }
    }

    return { suggested, remaining };
  };

  useEffect(() => {
    if (activeTab === 'withdrawal' && withdrawalAmount) {
      const amount = parseFloat(withdrawalAmount);
      if (!isNaN(amount) && amount > 0) {
        const { suggested, remaining } = suggestWithdrawalDenominations(amount);
        setSuggestedDenominations(suggested);
        setDenominations(suggested);
        
        if (remaining > 0) {
          setError(`Cannot dispense exact amount. $${remaining} remaining after available denominations.`);
        } else {
          setError("");
        }
      }
    }
  }, [withdrawalAmount, activeTab, tillBalance]);

  const handleCreateTransaction = () => {
    setError("");

    if (activeTab === 'deposit') {
      if (totalAmount <= 0) {
        setError("Please enter denomination amounts for deposit");
        return;
      }
    } else {
      const amount = parseFloat(withdrawalAmount);
      if (!amount || amount <= 0) {
        setError("Please enter a valid withdrawal amount");
        return;
      }
      
      if (amount > customer.balance) {
        setError("Insufficient funds in customer account");
        return;
      }

      if (totalAmount !== amount) {
        setError("Denomination total must match withdrawal amount");
        return;
      }

      // Check if till has enough denominations
      for (const [denom, count] of Object.entries(denominations)) {
        const available = tillBalance.denominations[parseInt(denom)] || 0;
        if (count > available) {
          setError(`Insufficient ${denom} bills in till. Available: ${available}, Needed: ${count}`);
          return;
        }
      }
    }

    const transaction: Transaction = {
      id: `txn_${Date.now()}`,
      type: activeTab,
      amount: activeTab === 'deposit' ? totalAmount : parseFloat(withdrawalAmount),
      denominations: { ...denominations },
      timestamp: new Date(),
      description: `${activeTab === 'deposit' ? 'Deposit' : 'Withdrawal'} for ${customer.name}`
    };

    onTransactionCreated(transaction);
  };

  const resetForm = () => {
    setDenominations({});
    setWithdrawalAmount("");
    setSuggestedDenominations({});
    setError("");
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calculator className="h-5 w-5" />
          Transaction Panel
        </CardTitle>
        <CardDescription>
          Process deposits and withdrawals for {customer.name}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs value={activeTab} onValueChange={(value) => {
          setActiveTab(value as 'deposit' | 'withdrawal');
          resetForm();
        }}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="deposit" className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              Deposit
            </TabsTrigger>
            <TabsTrigger value="withdrawal" className="flex items-center gap-2">
              <TrendingDown className="h-4 w-4" />
              Withdrawal
            </TabsTrigger>
          </TabsList>

          <TabsContent value="deposit" className="space-y-4 mt-6">
            <div className="space-y-4">
              <h4 className="font-medium">Enter Cash Denominations</h4>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {DENOMINATIONS.map((denom) => (
                  <div key={denom} className="space-y-2">
                    <Label htmlFor={`deposit-${denom}`}>
                      ${denom} Bills
                    </Label>
                    <Input
                      id={`deposit-${denom}`}
                      type="number"
                      min="0"
                      placeholder="0"
                      value={denominations[denom] || ''}
                      onChange={(e) => handleDenominationChange(denom, e.target.value)}
                    />
                  </div>
                ))}
              </div>

              <Separator />

              <div className="flex justify-between items-center p-4 bg-green-50 rounded-lg">
                <span className="font-medium text-green-800">Total Deposit Amount:</span>
                <span className="text-2xl font-bold text-green-600">
                  ${totalAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </span>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="withdrawal" className="space-y-4 mt-6">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="withdrawal-amount">Withdrawal Amount</Label>
                <Input
                  id="withdrawal-amount"
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="0.00"
                  value={withdrawalAmount}
                  onChange={(e) => setWithdrawalAmount(e.target.value)}
                />
              </div>

              {withdrawalAmount && parseFloat(withdrawalAmount) > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-4"
                >
                  <h4 className="font-medium">Suggested Denominations</h4>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {DENOMINATIONS.map((denom) => (
                      <div key={denom} className="space-y-2">
                        <Label htmlFor={`withdrawal-${denom}`}>
                          ${denom} Bills
                          <span className="text-xs text-muted-foreground ml-1">
                            (Available: {tillBalance.denominations[denom] || 0})
                          </span>
                        </Label>
                        <Input
                          id={`withdrawal-${denom}`}
                          type="number"
                          min="0"
                          max={tillBalance.denominations[denom] || 0}
                          value={denominations[denom] || ''}
                          onChange={(e) => handleDenominationChange(denom, e.target.value)}
                        />
                      </div>
                    ))}
                  </div>

                  <Separator />

                  <div className="flex justify-between items-center p-4 bg-blue-50 rounded-lg">
                    <span className="font-medium text-blue-800">Denomination Total:</span>
                    <span className="text-2xl font-bold text-blue-600">
                      ${totalAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                </motion.div>
              )}
            </div>
          </TabsContent>
        </Tabs>

        {error && (
          <Alert variant="destructive" className="mt-4">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <div className="flex gap-2 mt-6">
          <Button
            onClick={handleCreateTransaction}
            disabled={
              (activeTab === 'deposit' && totalAmount <= 0) ||
              (activeTab === 'withdrawal' && (!withdrawalAmount || totalAmount <= 0))
            }
            className="flex-1"
          >
            Preview {activeTab === 'deposit' ? 'Deposit' : 'Withdrawal'}
          </Button>
          <Button variant="outline" onClick={resetForm}>
            Reset
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}