import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Toaster } from "@/components/ui/toaster";
import { useToast } from "@/components/ui/use-toast";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AccountValidation } from "./AccountValidation";
import { TransactionPanel } from "./TransactionPanel";
import { TillManagement } from "./TillManagement";
import { TransactionPreview } from "./TransactionPreview";
import { TransactionHistory } from "./TransactionHistory";
import { Customer, Transaction, TillBalance, TillStatus } from "./types";
import { Calculator, Clock, Wallet, AlertTriangle } from "lucide-react";

export default function TellerInterface() {
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [currentTransaction, setCurrentTransaction] = useState<Transaction | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [activeTab, setActiveTab] = useState("transactions");
  const [tillStatus, setTillStatus] = useState<TillStatus>('FUNDED');
  const { toast } = useToast();
  
  const [tillBalance, setTillBalance] = useState<TillBalance>({
    total: 5000,
    denominations: {
      100: 20,
      50: 30,
      20: 50,
      10: 40,
      5: 60,
      1: 100,
    }
  });

  const handleAccountValidated = (validatedCustomer: Customer) => {
    if (tillStatus !== 'OPEN') {
      toast({
        title: "Till Not Open",
        description: "You must open your till before processing transactions.",
        variant: "destructive"
      });
      return;
    }
    setCustomer(validatedCustomer);
  };

  const handleTransactionCreated = (transaction: Transaction) => {
    if (tillStatus !== 'OPEN') {
      toast({
        title: "Till Not Open",
        description: "Transactions are not allowed when till is not open.",
        variant: "destructive"
      });
      return;
    }
    setCurrentTransaction(transaction);
    setShowPreview(true);
  };

  const handleTransactionConfirmed = (transaction: Transaction) => {
    // Update till balance based on transaction
    const newTillBalance = { ...tillBalance };
    
    if (transaction.type === 'deposit') {
      newTillBalance.total += transaction.amount;
      // Add deposited denominations to till
      Object.entries(transaction.denominations || {}).forEach(([denom, count]) => {
        const denomination = parseInt(denom);
        newTillBalance.denominations[denomination] = 
          (newTillBalance.denominations[denomination] || 0) + count;
      });
    } else {
      newTillBalance.total -= transaction.amount;
      // Remove withdrawn denominations from till
      Object.entries(transaction.denominations || {}).forEach(([denom, count]) => {
        const denomination = parseInt(denom);
        newTillBalance.denominations[denomination] = 
          Math.max(0, (newTillBalance.denominations[denomination] || 0) - count);
      });
    }
    
    setTillBalance(newTillBalance);
    setShowPreview(false);
    setCurrentTransaction(null);
    
    // Reset for next transaction but keep customer
    setTimeout(() => {
      setCustomer(null);
    }, 2000);
  };

  const handleTillStatusChange = (newStatus: TillStatus) => {
    setTillStatus(newStatus);
    
    // Clear customer if till is no longer open
    if (newStatus !== 'OPEN' && customer) {
      setCustomer(null);
      setShowPreview(false);
      setCurrentTransaction(null);
    }
  };

  const handleGenerateEOD = () => {
    if (tillStatus === 'OPEN') {
      toast({
        title: "Cannot Generate EOD",
        description: "Please close your till before generating End of Day report.",
        variant: "destructive"
      });
      return;
    }
    
    toast({
      title: "EOD Report Generated",
      description: "End of Day report has been generated and saved to the system.",
    });
  };

  const isTransactionAllowed = tillStatus === 'OPEN';

  return (
    <div className="p-6 bg-slate-50 min-h-screen">
      <div className="max-w-7xl mx-auto">
        {/* Till Status Alert */}
        {!isTransactionAllowed && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6"
          >
            <Alert className="border-amber-200 bg-amber-50">
              <AlertTriangle className="h-4 w-4 text-amber-600" />
              <AlertDescription className="text-amber-800">
                {tillStatus === 'FUNDED' && "Your till is ready to open. Please open your till to begin processing transactions."}
                {tillStatus === 'OPENING_REQUESTED' && "Your till opening request is pending manager approval."}
                {tillStatus === 'PAUSED' && "Your till is paused. Resume your till to continue processing transactions."}
                {tillStatus === 'UNDER_REVIEW' && "Your till is under manager review. Contact your manager for assistance."}
                {tillStatus === 'CLOSED' && "Your till is closed. No transactions can be processed."}
              </AlertDescription>
            </Alert>
          </motion.div>
        )}

        {/* Main Content Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-3 max-w-md">
            <TabsTrigger value="transactions" className="flex items-center gap-2">
              <Calculator className="h-4 w-4" />
              Process Transactions
            </TabsTrigger>
            <TabsTrigger value="history" className="flex items-center gap-2">
              <Clock className="h-4 w-4" />
              Transaction History
            </TabsTrigger>
            <TabsTrigger value="till" className="flex items-center gap-2">
              <Wallet className="h-4 w-4" />
              Till Management
            </TabsTrigger>
          </TabsList>

          <TabsContent value="transactions" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Left Column - Account & Transaction */}
              <div className="lg:col-span-2 space-y-6">
                {/* Account Validation */}
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 }}
                >
                  <AccountValidation
                    onAccountValidated={handleAccountValidated}
                    customer={customer}
                    disabled={!isTransactionAllowed}
                  />
                </motion.div>

                {/* Transaction Panel */}
                <AnimatePresence>
                  {customer && isTransactionAllowed && (
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      transition={{ delay: 0.2 }}
                    >
                      <TransactionPanel
                        customer={customer}
                        tillBalance={tillBalance}
                        onTransactionCreated={handleTransactionCreated}
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Right Column - Till Management */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 }}
              >
                <TillManagement 
                  tillBalance={tillBalance} 
                  onTillStatusChange={handleTillStatusChange}
                />
              </motion.div>
            </div>
          </TabsContent>

          <TabsContent value="history" className="space-y-6">
            <TransactionHistory 
              transactions={[]}
              onGenerateEOD={handleGenerateEOD}
              tillStatus={tillStatus}
            />
          </TabsContent>

          <TabsContent value="till" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <TillManagement 
                tillBalance={tillBalance} 
                onTillStatusChange={handleTillStatusChange}
              />
              <Card className="p-6">
                <h3 className="text-lg font-semibold mb-4">Till Operations</h3>
                <div className="space-y-4">
                  <p className="text-sm text-slate-600">
                    Additional till management features and operations.
                  </p>
                  <div className="grid grid-cols-2 gap-3">
                    <button 
                      className="p-3 text-left border rounded-lg hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
                      disabled={tillStatus !== 'OPEN'}
                    >
                      <p className="font-medium text-sm">Till Reconciliation</p>
                      <p className="text-xs text-slate-600">Balance verification</p>
                    </button>
                    <button 
                      className="p-3 text-left border rounded-lg hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
                      disabled={tillStatus !== 'OPEN'}
                    >
                      <p className="font-medium text-sm">Cash Order</p>
                      <p className="text-xs text-slate-600">Request cash delivery</p>
                    </button>
                    <button 
                      className="p-3 text-left border rounded-lg hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
                      disabled={tillStatus !== 'OPEN'}
                    >
                      <p className="font-medium text-sm">Vault Transfer</p>
                      <p className="text-xs text-slate-600">Move cash to/from vault</p>
                    </button>
                    <button className="p-3 text-left border rounded-lg hover:bg-slate-50">
                      <p className="font-medium text-sm">Till Audit</p>
                      <p className="text-xs text-slate-600">Generate audit report</p>
                    </button>
                  </div>
                </div>
              </Card>
            </div>
          </TabsContent>
        </Tabs>

        {/* Transaction Preview Modal */}
        <TransactionPreview
          transaction={currentTransaction}
          customer={customer}
          isOpen={showPreview}
          onClose={() => setShowPreview(false)}
          onConfirm={handleTransactionConfirmed}
        />

        <Toaster />
      </div>
    </div>
  );
}