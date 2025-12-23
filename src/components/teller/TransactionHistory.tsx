import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { 
  Clock, 
  FileText, 
  Download, 
  TrendingUp, 
  TrendingDown, 
  DollarSign,
  Calendar,
  User,
  CreditCard,
  CheckCircle,
  XCircle,
  Filter,
  RefreshCw
} from "lucide-react";
import { Transaction, TillStatus } from "./types";

interface TransactionHistoryProps {
  transactions: Transaction[];
  onGenerateEOD: () => void;
  tillStatus?: TillStatus;
}

// Mock transaction data
const mockTransactions: (Transaction & { customerName: string; status: 'completed' | 'pending' | 'failed' })[] = [
  {
    id: "txn_1703123456001",
    type: "deposit",
    amount: 500.00,
    timestamp: new Date(Date.now() - 1000 * 60 * 15), // 15 minutes ago
    customerName: "John Smith",
    status: "completed",
    denominations: { 100: 3, 50: 4 }
  },
  {
    id: "txn_1703123456002",
    type: "withdrawal",
    amount: 200.00,
    timestamp: new Date(Date.now() - 1000 * 60 * 45), // 45 minutes ago
    customerName: "Sarah Johnson",
    status: "completed",
    denominations: { 100: 2 }
  },
  {
    id: "txn_1703123456003",
    type: "deposit",
    amount: 1250.75,
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2), // 2 hours ago
    customerName: "Michael Brown",
    status: "completed",
    denominations: { 100: 10, 50: 4, 20: 2, 1: 3 }
  },
  {
    id: "txn_1703123456004",
    type: "withdrawal",
    amount: 800.00,
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 3), // 3 hours ago
    customerName: "Emily Davis",
    status: "completed",
    denominations: { 100: 8 }
  },
  {
    id: "txn_1703123456005",
    type: "deposit",
    amount: 75.50,
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 4), // 4 hours ago
    customerName: "Robert Wilson",
    status: "failed",
    denominations: { 50: 1, 20: 1, 5: 1 }
  }
];

export function TransactionHistory({ transactions = mockTransactions, onGenerateEOD, tillStatus = 'OPEN' }: TransactionHistoryProps) {
  const [showEODDialog, setShowEODDialog] = useState(false);
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);
  const [activeTab, setActiveTab] = useState("today");

  const formatCurrency = (amount: number) => {
    return amount.toLocaleString('en-US', { 
      style: 'currency', 
      currency: 'USD',
      minimumFractionDigits: 2 
    });
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: true 
    });
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'pending': return <Clock className="h-4 w-4 text-yellow-600" />;
      case 'failed': return <XCircle className="h-4 w-4 text-red-600" />;
      default: return null;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'failed': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getTodayStats = () => {
    const today = new Date();
    const todayTransactions = transactions.filter(t => 
      t.timestamp.toDateString() === today.toDateString() && t.status === 'completed'
    );
    
    const deposits = todayTransactions.filter(t => t.type === 'deposit');
    const withdrawals = todayTransactions.filter(t => t.type === 'withdrawal');
    
    return {
      totalTransactions: todayTransactions.length,
      totalDeposits: deposits.reduce((sum, t) => sum + t.amount, 0),
      totalWithdrawals: withdrawals.reduce((sum, t) => sum + t.amount, 0),
      depositCount: deposits.length,
      withdrawalCount: withdrawals.length
    };
  };

  const handleGenerateEOD = async () => {
    if (tillStatus === 'OPEN') {
      return; // This should be handled by parent component
    }
    
    setIsGeneratingReport(true);
    
    // Simulate report generation
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    setIsGeneratingReport(false);
    setShowEODDialog(false);
    onGenerateEOD();
  };

  const stats = getTodayStats();
  const canGenerateEOD = tillStatus !== 'OPEN';

  return (
    <div className="space-y-6">
      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">Today's Transactions</p>
                <p className="text-2xl font-bold text-slate-900">{stats.totalTransactions}</p>
              </div>
              <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                <FileText className="h-5 w-5 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">Total Deposits</p>
                <p className="text-2xl font-bold text-green-600">{formatCurrency(stats.totalDeposits)}</p>
                <p className="text-xs text-slate-500">{stats.depositCount} transactions</p>
              </div>
              <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                <TrendingUp className="h-5 w-5 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">Total Withdrawals</p>
                <p className="text-2xl font-bold text-blue-600">{formatCurrency(stats.totalWithdrawals)}</p>
                <p className="text-xs text-slate-500">{stats.withdrawalCount} transactions</p>
              </div>
              <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                <TrendingDown className="h-5 w-5 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">Net Position</p>
                <p className={`text-2xl font-bold ${
                  stats.totalDeposits - stats.totalWithdrawals >= 0 ? 'text-green-600' : 'text-red-600'
                }`}>
                  {formatCurrency(stats.totalDeposits - stats.totalWithdrawals)}
                </p>
              </div>
              <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                <DollarSign className="h-5 w-5 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Transaction History */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5" />
                Transaction History
              </CardTitle>
              <CardDescription>
                Recent transactions and daily activity
              </CardDescription>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm">
                <Filter className="h-4 w-4 mr-2" />
                Filter
              </Button>
              <Button variant="outline" size="sm">
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh
              </Button>
              <Button 
                onClick={() => setShowEODDialog(true)} 
                className="bg-blue-600 hover:bg-blue-700"
                disabled={!canGenerateEOD}
                title={!canGenerateEOD ? "Close your till before generating EOD report" : ""}
              >
                <FileText className="h-4 w-4 mr-2" />
                Generate EOD Report
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="today">Today</TabsTrigger>
              <TabsTrigger value="recent">Recent</TabsTrigger>
              <TabsTrigger value="all">All Transactions</TabsTrigger>
            </TabsList>

            <TabsContent value="today" className="mt-4">
              <ScrollArea className="h-96">
                <div className="space-y-3">
                  {transactions
                    .filter(t => t.timestamp.toDateString() === new Date().toDateString())
                    .map((transaction) => (
                      <motion.div
                        key={transaction.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex items-center justify-between p-4 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors"
                      >
                        <div className="flex items-center gap-4">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                            transaction.type === 'deposit' ? 'bg-green-100' : 'bg-blue-100'
                          }`}>
                            {transaction.type === 'deposit' ? 
                              <TrendingUp className="h-5 w-5 text-green-600" /> :
                              <TrendingDown className="h-5 w-5 text-blue-600" />
                            }
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <p className="font-medium text-slate-900">
                                {transaction.customerName}
                              </p>
                              <Badge className={getStatusColor(transaction.status)}>
                                {transaction.status}
                              </Badge>
                            </div>
                            <div className="flex items-center gap-4 text-sm text-slate-600">
                              <span className="flex items-center gap-1">
                                <Clock className="h-3 w-3" />
                                {formatTime(transaction.timestamp)}
                              </span>
                              <span className="flex items-center gap-1">
                                <CreditCard className="h-3 w-3" />
                                {transaction.id.slice(-6)}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className={`font-semibold ${
                            transaction.type === 'deposit' ? 'text-green-600' : 'text-blue-600'
                          }`}>
                            {transaction.type === 'deposit' ? '+' : '-'}{formatCurrency(transaction.amount)}
                          </p>
                          <div className="flex items-center gap-1 text-sm text-slate-500">
                            {getStatusIcon(transaction.status)}
                            <span className="capitalize">{transaction.type}</span>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                </div>
              </ScrollArea>
            </TabsContent>

            <TabsContent value="recent" className="mt-4">
              <ScrollArea className="h-96">
                <div className="space-y-3">
                  {transactions.slice(0, 10).map((transaction) => (
                    <motion.div
                      key={transaction.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex items-center justify-between p-4 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors"
                    >
                      <div className="flex items-center gap-4">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                          transaction.type === 'deposit' ? 'bg-green-100' : 'bg-blue-100'
                        }`}>
                          {transaction.type === 'deposit' ? 
                            <TrendingUp className="h-5 w-5 text-green-600" /> :
                            <TrendingDown className="h-5 w-5 text-blue-600" />
                          }
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="font-medium text-slate-900">
                              {transaction.customerName}
                            </p>
                            <Badge className={getStatusColor(transaction.status)}>
                              {transaction.status}
                            </Badge>
                          </div>
                          <div className="flex items-center gap-4 text-sm text-slate-600">
                            <span className="flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              {transaction.timestamp.toLocaleDateString()}
                            </span>
                            <span className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {formatTime(transaction.timestamp)}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className={`font-semibold ${
                          transaction.type === 'deposit' ? 'text-green-600' : 'text-blue-600'
                        }`}>
                          {transaction.type === 'deposit' ? '+' : '-'}{formatCurrency(transaction.amount)}
                        </p>
                        <div className="flex items-center gap-1 text-sm text-slate-500">
                          {getStatusIcon(transaction.status)}
                          <span className="capitalize">{transaction.type}</span>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </ScrollArea>
            </TabsContent>

            <TabsContent value="all" className="mt-4">
              <ScrollArea className="h-96">
                <div className="space-y-3">
                  {transactions.map((transaction) => (
                    <motion.div
                      key={transaction.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex items-center justify-between p-4 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors"
                    >
                      <div className="flex items-center gap-4">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                          transaction.type === 'deposit' ? 'bg-green-100' : 'bg-blue-100'
                        }`}>
                          {transaction.type === 'deposit' ? 
                            <TrendingUp className="h-5 w-5 text-green-600" /> :
                            <TrendingDown className="h-5 w-5 text-blue-600" />
                          }
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="font-medium text-slate-900">
                              {transaction.customerName}
                            </p>
                            <Badge className={getStatusColor(transaction.status)}>
                              {transaction.status}
                            </Badge>
                          </div>
                          <div className="flex items-center gap-4 text-sm text-slate-600">
                            <span className="flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              {transaction.timestamp.toLocaleDateString()}
                            </span>
                            <span className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {formatTime(transaction.timestamp)}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className={`font-semibold ${
                          transaction.type === 'deposit' ? 'text-green-600' : 'text-blue-600'
                        }`}>
                          {transaction.type === 'deposit' ? '+' : '-'}{formatCurrency(transaction.amount)}
                        </p>
                        <div className="flex items-center gap-1 text-sm text-slate-500">
                          {getStatusIcon(transaction.status)}
                          <span className="capitalize">{transaction.type}</span>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </ScrollArea>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* EOD Report Dialog */}
      <Dialog open={showEODDialog} onOpenChange={setShowEODDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Generate End of Day Report
            </DialogTitle>
            <DialogDescription>
              Generate a comprehensive report of today's teller activities and transactions.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="p-4 bg-slate-50 rounded-lg space-y-3">
              <h4 className="font-medium">Report will include:</h4>
              <ul className="text-sm text-slate-600 space-y-1">
                <li>• Transaction summary and totals</li>
                <li>• Till balance reconciliation</li>
                <li>• Denomination breakdown</li>
                <li>• Exception reports</li>
                <li>• Regulatory compliance data</li>
              </ul>
            </div>

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="font-medium">Report Date:</p>
                <p className="text-slate-600">{new Date().toLocaleDateString()}</p>
              </div>
              <div>
                <p className="font-medium">Teller ID:</p>
                <p className="text-slate-600">Current User</p>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowEODDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleGenerateEOD} disabled={isGeneratingReport}>
              {isGeneratingReport ? (
                <>
                  <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Download className="h-4 w-4 mr-2" />
                  Generate Report
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}