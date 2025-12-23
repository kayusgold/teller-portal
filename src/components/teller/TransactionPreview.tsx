import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { CheckCircle, XCircle, Clock, User, CreditCard, DollarSign, Receipt } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { Customer, Transaction } from "./types";

interface TransactionPreviewProps {
  transaction: Transaction | null;
  customer: Customer | null;
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (transaction: Transaction) => void;
}

export function TransactionPreview({ 
  transaction, 
  customer, 
  isOpen, 
  onClose, 
  onConfirm 
}: TransactionPreviewProps) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const { toast } = useToast();

  const handleConfirm = async () => {
    if (!transaction) return;

    setIsProcessing(true);

    // Simulate processing delay
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Simulate random success/failure (90% success rate)
    const success = Math.random() > 0.1;

    if (success) {
      setIsSuccess(true);
      
      // Show success animation for 2 seconds
      setTimeout(() => {
        onConfirm(transaction);
        setIsProcessing(false);
        setIsSuccess(false);
        
        toast({
          title: "Transaction Successful",
          description: `${transaction.type === 'deposit' ? 'Deposit' : 'Withdrawal'} of $${transaction.amount.toLocaleString()} completed successfully.`,
        });
      }, 2000);
    } else {
      setIsProcessing(false);
      toast({
        title: "Transaction Failed",
        description: "Transaction could not be processed. Please try again.",
        variant: "destructive",
      });
    }
  };

  const formatCurrency = (amount: number) => {
    return amount.toLocaleString('en-US', { 
      style: 'currency', 
      currency: 'USD',
      minimumFractionDigits: 2 
    });
  };

  const getDenominationBreakdown = () => {
    if (!transaction?.denominations) return [];
    
    return Object.entries(transaction.denominations)
      .filter(([_, count]) => count > 0)
      .sort(([a], [b]) => parseInt(b) - parseInt(a))
      .map(([denom, count]) => ({
        denomination: parseInt(denom),
        count,
        value: parseInt(denom) * count
      }));
  };

  if (!transaction || !customer) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Receipt className="h-5 w-5" />
            Transaction Preview
          </DialogTitle>
          <DialogDescription>
            Review transaction details before processing
          </DialogDescription>
        </DialogHeader>

        <AnimatePresence mode="wait">
          {isProcessing ? (
            <motion.div
              key="processing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="py-8 text-center space-y-4"
            >
              {!isSuccess ? (
                <>
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full mx-auto"
                  />
                  <div>
                    <h3 className="font-semibold text-lg">Processing Transaction</h3>
                    <p className="text-muted-foreground">Please wait while we process your request...</p>
                  </div>
                </>
              ) : (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", duration: 0.6 }}
                  className="space-y-4"
                >
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.2, type: "spring" }}
                    className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto"
                  >
                    <CheckCircle className="h-8 w-8 text-green-600" />
                  </motion.div>
                  <div>
                    <h3 className="font-semibold text-lg text-green-600">Transaction Successful!</h3>
                    <p className="text-muted-foreground">
                      {transaction.type === 'deposit' ? 'Deposit' : 'Withdrawal'} completed successfully
                    </p>
                  </div>
                </motion.div>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="preview"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4"
            >
              {/* Customer Info */}
              <div className="p-4 bg-slate-50 rounded-lg space-y-2">
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4 text-slate-600" />
                  <span className="font-medium">{customer.name}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-slate-600">
                  <CreditCard className="h-4 w-4" />
                  <span>Account: {customer.accountNumber}</span>
                </div>
              </div>

              {/* Transaction Details */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-medium">Transaction Type:</span>
                  <Badge variant={transaction.type === 'deposit' ? 'default' : 'secondary'}>
                    {transaction.type.charAt(0).toUpperCase() + transaction.type.slice(1)}
                  </Badge>
                </div>

                <div className="flex items-center justify-between">
                  <span className="font-medium">Amount:</span>
                  <span className={`text-lg font-bold ${
                    transaction.type === 'deposit' ? 'text-green-600' : 'text-blue-600'
                  }`}>
                    {formatCurrency(transaction.amount)}
                  </span>
                </div>

                <div className="flex items-center justify-between text-sm text-slate-600">
                  <span>Date & Time:</span>
                  <span>{transaction.timestamp.toLocaleString()}</span>
                </div>
              </div>

              <Separator />

              {/* Denomination Breakdown */}
              <div className="space-y-3">
                <h4 className="font-medium">Denomination Breakdown</h4>
                <div className="space-y-2">
                  {getDenominationBreakdown().map(({ denomination, count, value }) => (
                    <div key={denomination} className="flex items-center justify-between text-sm">
                      <span>${denomination} × {count}</span>
                      <span className="font-medium">{formatCurrency(value)}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* New Balance Preview */}
              <Alert>
                <DollarSign className="h-4 w-4" />
                <AlertDescription>
                  New account balance will be: {formatCurrency(
                    transaction.type === 'deposit' 
                      ? customer.balance + transaction.amount
                      : customer.balance - transaction.amount
                  )}
                </AlertDescription>
              </Alert>
            </motion.div>
          )}
        </AnimatePresence>

        {!isProcessing && (
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button onClick={handleConfirm}>
              Confirm Transaction
            </Button>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
}