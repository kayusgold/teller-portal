import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/components/ui/use-toast";
import { 
  Wallet, 
  ChevronDown, 
  ChevronUp, 
  DollarSign, 
  Play, 
  Pause, 
  Square, 
  Clock, 
  AlertTriangle,
  CheckCircle,
  XCircle,
  Eye,
  Phone
} from "lucide-react";
import { TillBalance, TillSession, TillStatus, TillOpeningRequest, TillClosingData } from "./types";

interface TillManagementProps {
  tillBalance: TillBalance;
  onTillStatusChange?: (status: TillStatus) => void;
}

export function TillManagement({ tillBalance, onTillStatusChange }: TillManagementProps) {
  const [isExpanded, setIsExpanded] = useState(true);
  const [showOpenDialog, setShowOpenDialog] = useState(false);
  const [showPauseDialog, setShowPauseDialog] = useState(false);
  const [showCloseDialog, setShowCloseDialog] = useState(false);
  const [showOTPDialog, setShowOTPDialog] = useState(false);
  const [showCountDialog, setShowCountDialog] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [pauseReason, setPauseReason] = useState("");
  const [closingStep, setClosingStep] = useState<'preview' | 'count'>('preview');
  const { toast } = useToast();

  // Mock till session - in real app this would come from backend
  const [tillSession, setTillSession] = useState<TillSession>({
    id: "till-001",
    tellerId: "teller-123",
    tellerName: "John Doe",
    status: 'FUNDED',
    fundedAmount: 5000,
    openingBalance: 0,
    currentBalance: tillBalance.total,
    expectedBalance: tillBalance.total,
    terminalLocation: "Building A - Window 3",
    denominations: tillBalance.denominations
  });

  const [openingRequest, setOpeningRequest] = useState<TillOpeningRequest>({
    fundedAmount: 5000,
    denominations: { 100: 20, 50: 30, 20: 50, 10: 40, 5: 60, 1: 100 },
    terminalLocation: "Building A - Window 3",
    totalCounted: 0
  });

  const [closingData, setClosingData] = useState<TillClosingData>({
    expectedBalance: tillBalance.total,
    countedBalance: 0,
    denominations: { 100: 0, 50: 0, 20: 0, 10: 0, 5: 0, 1: 0 },
    variance: 0,
    transactionSummary: {
      totalTransactions: 20,
      totalDeposits: 12,
      totalWithdrawals: 8,
      depositAmount: 8450,
      withdrawalAmount: 8202.50
    }
  });

  const formatCurrency = (amount: number) => {
    return amount.toLocaleString('en-US', { 
      style: 'currency', 
      currency: 'USD',
      minimumFractionDigits: 2 
    });
  };

  const calculateTotal = (denominations: Record<number, number>) => {
    return Object.entries(denominations).reduce((total, [denom, count]) => {
      return total + (parseInt(denom) * count);
    }, 0);
  };

  const updateOpeningDenomination = (denomination: number, count: number) => {
    const newDenominations = { ...openingRequest.denominations, [denomination]: count };
    const totalCounted = calculateTotal(newDenominations);
    setOpeningRequest({
      ...openingRequest,
      denominations: newDenominations,
      totalCounted
    });
  };

  const updateClosingDenomination = (denomination: number, count: number) => {
    const newDenominations = { ...closingData.denominations, [denomination]: count };
    const countedBalance = calculateTotal(newDenominations);
    const variance = countedBalance - closingData.expectedBalance;
    setClosingData({
      ...closingData,
      denominations: newDenominations,
      countedBalance,
      variance
    });
  };

  const handleOpenTill = () => {
    if (Math.abs(openingRequest.totalCounted - openingRequest.fundedAmount) > 0.01) {
      toast({
        title: "Count Mismatch",
        description: "Counted amount must match funded amount exactly.",
        variant: "destructive"
      });
      return;
    }

    setTillSession({
      ...tillSession,
      status: 'OPENING_REQUESTED',
      openingBalance: openingRequest.totalCounted
    });
    setShowOpenDialog(false);
    
    // Simulate manager approval after 3 seconds
    setTimeout(() => {
      setTillSession(prev => ({
        ...prev,
        status: 'OPEN',
        openedAt: new Date()
      }));
      toast({
        title: "Till Opened",
        description: "Your till has been approved and is now open for transactions.",
      });
      onTillStatusChange?.('OPEN');
    }, 3000);

    toast({
      title: "Request Submitted",
      description: "Your till opening request has been sent for manager approval.",
    });
  };

  const handlePauseTill = () => {
    setTillSession({
      ...tillSession,
      status: 'PAUSED',
      pausedAt: new Date(),
      pauseReason
    });
    setShowPauseDialog(false);
    setPauseReason("");
    onTillStatusChange?.('PAUSED');
    
    toast({
      title: "Till Paused",
      description: "Your till has been paused. No transactions are allowed.",
    });
  };

  const handleResumeTill = () => {
    if (otpCode !== "123456") {
      toast({
        title: "Invalid OTP",
        description: "Please enter the correct 6-digit OTP code.",
        variant: "destructive"
      });
      return;
    }

    setTillSession({
      ...tillSession,
      status: 'OPEN',
      resumedAt: new Date()
    });
    setShowOTPDialog(false);
    setOtpCode("");
    onTillStatusChange?.('OPEN');
    
    toast({
      title: "Till Resumed",
      description: "Your till has been resumed and is now active.",
    });
  };

  const handleCloseTill = () => {
    const varianceThreshold = 5.00;
    
    if (Math.abs(closingData.variance) > varianceThreshold) {
      setTillSession({
        ...tillSession,
        status: 'UNDER_REVIEW',
        variance: closingData.variance
      });
      onTillStatusChange?.('UNDER_REVIEW');
      
      toast({
        title: "Till Under Review",
        description: `Variance of ${formatCurrency(Math.abs(closingData.variance))} exceeds threshold. Manager review required.`,
        variant: "destructive"
      });
    } else {
      setTillSession({
        ...tillSession,
        status: 'CLOSED',
        closedAt: new Date(),
        variance: closingData.variance
      });
      onTillStatusChange?.('CLOSED');
      
      toast({
        title: "Till Closed Successfully",
        description: `Till closed with variance of ${formatCurrency(Math.abs(closingData.variance))}.`,
      });
    }
    
    setShowCloseDialog(false);
    setClosingStep('preview');
  };

  const getStatusBadge = (status: TillStatus) => {
    const statusConfig = {
      FUNDED: { label: "Ready to Open", variant: "secondary" as const, icon: Wallet },
      OPENING_REQUESTED: { label: "Pending Approval", variant: "default" as const, icon: Clock },
      OPEN: { label: "OPEN", variant: "default" as const, icon: CheckCircle },
      PAUSED: { label: "PAUSED", variant: "secondary" as const, icon: Pause },
      UNDER_REVIEW: { label: "UNDER REVIEW", variant: "destructive" as const, icon: AlertTriangle },
      CLOSED: { label: "CLOSED", variant: "outline" as const, icon: XCircle }
    };

    const config = statusConfig[status];
    const Icon = config.icon;

    return (
      <Badge variant={config.variant} className="flex items-center gap-1">
        <Icon className="h-3 w-3" />
        {config.label}
      </Badge>
    );
  };

  const getSessionDuration = () => {
    if (!tillSession.openedAt) return "Not opened";
    const now = tillSession.pausedAt || tillSession.closedAt || new Date();
    const duration = Math.floor((now.getTime() - tillSession.openedAt.getTime()) / (1000 * 60));
    const hours = Math.floor(duration / 60);
    const minutes = duration % 60;
    return `${hours}h ${minutes}m`;
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Wallet className="h-5 w-5" />
            Till Management
          </div>
          {getStatusBadge(tillSession.status)}
        </CardTitle>
        <CardDescription>
          Teller: {tillSession.tellerName} • {tillSession.terminalLocation}
        </CardDescription>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {/* Till Status Information */}
        <div className="p-4 bg-slate-50 rounded-lg space-y-3">
          <div className="flex justify-between items-center">
            <span className="font-medium">Till Status</span>
            {getStatusBadge(tillSession.status)}
          </div>
          
          {tillSession.status === 'OPEN' && (
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-slate-600">Opened:</span>
                <p className="font-medium">{tillSession.openedAt?.toLocaleTimeString()}</p>
              </div>
              <div>
                <span className="text-slate-600">Duration:</span>
                <p className="font-medium">{getSessionDuration()}</p>
              </div>
              <div>
                <span className="text-slate-600">Opening Balance:</span>
                <p className="font-medium">{formatCurrency(tillSession.openingBalance)}</p>
              </div>
              <div>
                <span className="text-slate-600">Current Balance:</span>
                <p className="font-medium">{formatCurrency(tillSession.currentBalance)}</p>
              </div>
            </div>
          )}

          {tillSession.status === 'PAUSED' && (
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-slate-600">Paused at:</span>
                <span className="font-medium">{tillSession.pausedAt?.toLocaleTimeString()}</span>
              </div>
              {tillSession.pauseReason && (
                <div className="text-sm">
                  <span className="text-slate-600">Reason:</span>
                  <p className="font-medium">{tillSession.pauseReason}</p>
                </div>
              )}
            </div>
          )}

          {tillSession.status === 'UNDER_REVIEW' && (
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-amber-600">
                <AlertTriangle className="h-4 w-4" />
                <span className="font-medium">Manager review required</span>
              </div>
              <div className="text-sm">
                <span className="text-slate-600">Variance:</span>
                <span className="font-medium text-red-600 ml-2">
                  {formatCurrency(Math.abs(tillSession.variance || 0))}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="space-y-3">
          {tillSession.status === 'FUNDED' && (
            <Button onClick={() => setShowOpenDialog(true)} className="w-full">
              Open Till Request
            </Button>
          )}

          {tillSession.status === 'OPENING_REQUESTED' && (
            <div className="space-y-2">
              <Button variant="outline" className="w-full" disabled>
                <Clock className="h-4 w-4 mr-2" />
                Pending Manager Approval
              </Button>
              <Button variant="ghost" size="sm" className="w-full">
                Cancel Request
              </Button>
            </div>
          )}

          {tillSession.status === 'OPEN' && (
            <div className="grid grid-cols-2 gap-3">
              <Button 
                variant="outline" 
                onClick={() => setShowPauseDialog(true)}
                className="flex items-center gap-2"
              >
                <Pause className="h-4 w-4" />
                Pause Till
              </Button>
              <Button 
                variant="destructive" 
                onClick={() => setShowCloseDialog(true)}
                className="flex items-center gap-2"
              >
                <Square className="h-4 w-4" />
                Close Till
              </Button>
            </div>
          )}

          {tillSession.status === 'PAUSED' && (
            <Button onClick={() => setShowOTPDialog(true)} className="w-full">
              <Play className="h-4 w-4 mr-2" />
              Resume Till (Requires OTP)
            </Button>
          )}

          {tillSession.status === 'UNDER_REVIEW' && (
            <div className="space-y-2">
              <Button variant="outline" className="w-full">
                <Eye className="h-4 w-4 mr-2" />
                View Variance Report
              </Button>
              <Button variant="ghost" size="sm" className="w-full">
                <Phone className="h-4 w-4 mr-2" />
                Contact Manager
              </Button>
            </div>
          )}

          {tillSession.status === 'CLOSED' && (
            <Button variant="outline" className="w-full">
              View Till Report
            </Button>
          )}
        </div>

        {/* Current Balance Display */}
        {(tillSession.status === 'OPEN' || tillSession.status === 'PAUSED') && (
          <>
            <Separator />
            <motion.div
              key={tillBalance.total}
              initial={{ scale: 1 }}
              animate={{ scale: [1, 1.05, 1] }}
              transition={{ duration: 0.3 }}
              className="p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg border border-green-200"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <DollarSign className="h-5 w-5 text-green-600" />
                  <span className="font-medium text-green-800">Current Balance</span>
                </div>
                <span className="text-2xl font-bold text-green-600">
                  {formatCurrency(tillBalance.total)}
                </span>
              </div>
            </motion.div>

            {/* Denomination Breakdown */}
            <Collapsible open={isExpanded} onOpenChange={setIsExpanded}>
              <CollapsibleTrigger asChild>
                <Button variant="ghost" className="w-full justify-between p-0 h-auto">
                  <span className="font-medium">Denomination Breakdown</span>
                  {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                </Button>
              </CollapsibleTrigger>
              
              <CollapsibleContent className="space-y-3 mt-3">
                <AnimatePresence>
                  {Object.entries(tillBalance.denominations)
                    .sort(([a], [b]) => parseInt(b) - parseInt(a))
                    .map(([denomination, count]) => {
                      const denom = parseInt(denomination);
                      const value = denom * count;
                      
                      return (
                        <motion.div
                          key={denomination}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: 10 }}
                          className="flex items-center justify-between p-3 bg-slate-50 rounded-lg"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-8 bg-green-600 rounded flex items-center justify-center">
                              <span className="text-white text-xs font-bold">
                                ${denom}
                              </span>
                            </div>
                            <div>
                              <p className="font-medium text-slate-900">
                                {count} bills
                              </p>
                              <p className="text-sm text-slate-600">
                                {formatCurrency(value)}
                              </p>
                            </div>
                          </div>
                          
                          <Badge 
                            variant={count < 10 ? "destructive" : count < 20 ? "secondary" : "default"}
                          >
                            {count < 10 ? "Low" : count < 20 ? "Medium" : "Good"}
                          </Badge>
                        </motion.div>
                      );
                    })}
                </AnimatePresence>
              </CollapsibleContent>
            </Collapsible>
          </>
        )}
      </CardContent>

      {/* Till Opening Dialog */}
      <Dialog open={showOpenDialog} onOpenChange={setShowOpenDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Open Till Request</DialogTitle>
            <DialogDescription>
              Verify your opening balance by counting all denominations
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="p-3 bg-blue-50 rounded-lg">
              <div className="flex justify-between items-center">
                <span className="font-medium">Funded Amount:</span>
                <span className="text-lg font-bold">{formatCurrency(openingRequest.fundedAmount)}</span>
              </div>
            </div>

            <div className="space-y-3">
              <Label className="text-base font-medium">Opening Balance Verification:</Label>
              {Object.entries(openingRequest.denominations).map(([denom, count]) => (
                <div key={denom} className="flex items-center gap-4 p-3 border rounded-lg">
                  <div className="w-16">
                    <Label>${denom} bills:</Label>
                  </div>
                  <Input
                    type="number"
                    value={count}
                    onChange={(e) => updateOpeningDenomination(parseInt(denom), parseInt(e.target.value) || 0)}
                    className="w-20"
                    min="0"
                  />
                  <span className="text-sm text-slate-600">×</span>
                  <span className="w-12 text-sm">${denom}</span>
                  <span className="text-sm">=</span>
                  <span className="font-medium min-w-20">
                    {formatCurrency(parseInt(denom) * count)}
                  </span>
                </div>
              ))}
            </div>

            <div className="p-3 bg-slate-50 rounded-lg">
              <div className="flex justify-between items-center">
                <span className="font-medium">Total Counted:</span>
                <span className={`text-lg font-bold ${
                  Math.abs(openingRequest.totalCounted - openingRequest.fundedAmount) < 0.01 
                    ? 'text-green-600' 
                    : 'text-red-600'
                }`}>
                  {formatCurrency(openingRequest.totalCounted)}
                  {Math.abs(openingRequest.totalCounted - openingRequest.fundedAmount) < 0.01 && (
                    <CheckCircle className="inline h-4 w-4 ml-2" />
                  )}
                </span>
              </div>
              {Math.abs(openingRequest.totalCounted - openingRequest.fundedAmount) > 0.01 && (
                <p className="text-sm text-red-600 mt-1">
                  Must match funded amount exactly
                </p>
              )}
            </div>

            <div>
              <Label htmlFor="terminal">Terminal Location</Label>
              <Select value={openingRequest.terminalLocation}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Building A - Window 1">Building A - Window 1</SelectItem>
                  <SelectItem value="Building A - Window 2">Building A - Window 2</SelectItem>
                  <SelectItem value="Building A - Window 3">Building A - Window 3</SelectItem>
                  <SelectItem value="Building B - Window 1">Building B - Window 1</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowOpenDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleOpenTill}>
              Submit Request
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Pause Till Dialog */}
      <AlertDialog open={showPauseDialog} onOpenChange={setShowPauseDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Pause Till?</AlertDialogTitle>
            <AlertDialogDescription>
              You are about to pause your till. All transactions will be blocked.
            </AlertDialogDescription>
          </AlertDialogHeader>
          
          <div className="space-y-2">
            <Label htmlFor="reason">Reason (optional):</Label>
            <Textarea
              id="reason"
              value={pauseReason}
              onChange={(e) => setPauseReason(e.target.value)}
              placeholder="Lunch break"
              className="resize-none"
            />
          </div>

          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handlePauseTill}>
              Pause Till
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* OTP Dialog for Resume */}
      <Dialog open={showOTPDialog} onOpenChange={setShowOTPDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Resume Till - Security Verification</DialogTitle>
            <DialogDescription>
              Enter your 6-digit OTP code to resume till operations
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <Label htmlFor="otp">Enter your 6-digit OTP code:</Label>
              <Input
                id="otp"
                type="text"
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value)}
                placeholder="123456"
                maxLength={6}
                className="text-center text-lg tracking-widest"
              />
            </div>
            <p className="text-sm text-slate-600 flex items-center gap-2">
              📱 Check your Google Authenticator app
            </p>
            <Button variant="ghost" size="sm">
              Resend OTP
            </Button>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowOTPDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleResumeTill}>
              Verify & Resume
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Close Till Dialog */}
      <Dialog open={showCloseDialog} onOpenChange={setShowCloseDialog}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>
              Close Till - {closingStep === 'preview' ? 'Review Report' : 'Cash Count'}
            </DialogTitle>
            <DialogDescription>
              {closingStep === 'preview' 
                ? 'Review your till summary before proceeding to cash count'
                : 'Count your physical cash to verify closing balance'
              }
            </DialogDescription>
          </DialogHeader>
          
          {closingStep === 'preview' ? (
            <div className="space-y-4">
              <div className="p-4 bg-slate-50 rounded-lg">
                <h3 className="font-semibold mb-3">Till Summary for {new Date().toLocaleDateString()}</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-slate-600">Opening Balance:</span>
                    <p className="font-medium">{formatCurrency(tillSession.openingBalance)}</p>
                  </div>
                  <div>
                    <span className="text-slate-600">Expected Balance:</span>
                    <p className="font-medium">{formatCurrency(closingData.expectedBalance)}</p>
                  </div>
                  <div>
                    <span className="text-slate-600">Total Credits:</span>
                    <p className="font-medium text-green-600">+{formatCurrency(closingData.transactionSummary.depositAmount)}</p>
                  </div>
                  <div>
                    <span className="text-slate-600">Total Debits:</span>
                    <p className="font-medium text-red-600">-{formatCurrency(closingData.transactionSummary.withdrawalAmount)}</p>
                  </div>
                </div>
                
                <Separator className="my-3" />
                
                <div className="space-y-2">
                  <h4 className="font-medium">Transaction Summary:</h4>
                  <div className="grid grid-cols-3 gap-4 text-sm">
                    <div>
                      <span className="text-slate-600">Deposits:</span>
                      <p className="font-medium">{closingData.transactionSummary.totalDeposits} ({formatCurrency(closingData.transactionSummary.depositAmount)})</p>
                    </div>
                    <div>
                      <span className="text-slate-600">Withdrawals:</span>
                      <p className="font-medium">{closingData.transactionSummary.totalWithdrawals} ({formatCurrency(closingData.transactionSummary.withdrawalAmount)})</p>
                    </div>
                    <div>
                      <span className="text-slate-600">Total Transactions:</span>
                      <p className="font-medium">{closingData.transactionSummary.totalTransactions}</p>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="flex gap-2">
                <Button variant="outline" size="sm">Download PDF Report</Button>
                <Button variant="outline" size="sm">Print Report</Button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="p-3 bg-blue-50 rounded-lg">
                <div className="flex justify-between items-center">
                  <span className="font-medium">Expected Balance:</span>
                  <span className="text-lg font-bold">{formatCurrency(closingData.expectedBalance)}</span>
                </div>
              </div>

              <div className="space-y-3">
                <Label className="text-base font-medium">Count your physical cash:</Label>
                {Object.entries(closingData.denominations).map(([denom, count]) => (
                  <div key={denom} className="flex items-center gap-4 p-3 border rounded-lg">
                    <div className="w-16">
                      <Label>${denom} bills:</Label>
                    </div>
                    <Input
                      type="number"
                      value={count}
                      onChange={(e) => updateClosingDenomination(parseInt(denom), parseInt(e.target.value) || 0)}
                      className="w-20"
                      min="0"
                    />
                    <span className="text-sm text-slate-600">×</span>
                    <span className="w-12 text-sm">${denom}</span>
                    <span className="text-sm">=</span>
                    <span className="font-medium min-w-20">
                      {formatCurrency(parseInt(denom) * count)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="p-3 bg-slate-50 rounded-lg">
                <div className="flex justify-between items-center">
                  <span className="font-medium">Total Counted:</span>
                  <span className="text-lg font-bold">{formatCurrency(closingData.countedBalance)}</span>
                </div>
                <div className="flex justify-between items-center mt-2">
                  <span className="font-medium">Variance:</span>
                  <span className={`font-bold ${
                    Math.abs(closingData.variance) <= 5 ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {closingData.variance >= 0 ? '+' : ''}{formatCurrency(closingData.variance)}
                    {Math.abs(closingData.variance) <= 5 ? (
                      <span className="text-sm ml-2">✓ (Within threshold)</span>
                    ) : (
                      <span className="text-sm ml-2">❌ (Exceeds $5.00 threshold)</span>
                    )}
                  </span>
                </div>
              </div>

              {Math.abs(closingData.variance) > 5 && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                  <div className="flex items-center gap-2 text-red-600 mb-2">
                    <AlertTriangle className="h-4 w-4" />
                    <span className="font-medium">Variance Detected</span>
                  </div>
                  <p className="text-sm text-red-600">
                    Your till cannot be closed automatically. Manager review is required.
                  </p>
                  <p className="text-sm text-red-600 mt-1">
                    Please recount your cash or notify your manager.
                  </p>
                </div>
              )}
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => {
              if (closingStep === 'count') {
                setClosingStep('preview');
              } else {
                setShowCloseDialog(false);
              }
            }}>
              {closingStep === 'count' ? 'Back' : 'Cancel'}
            </Button>
            <Button onClick={() => {
              if (closingStep === 'preview') {
                setClosingStep('count');
              } else {
                handleCloseTill();
              }
            }}>
              {closingStep === 'preview' ? 'Proceed to Cash Count' : 
               Math.abs(closingData.variance) > 5 ? 'Submit for Review' : 'Submit & Close Till'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}