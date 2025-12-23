export interface Customer {
  accountNumber: string;
  name: string;
  balance: number;
  accountType: 'checking' | 'savings';
  status: 'active' | 'inactive' | 'frozen';
}

export interface Transaction {
  id: string;
  type: 'deposit' | 'withdrawal';
  amount: number;
  denominations?: Record<number, number>;
  timestamp: Date;
  description?: string;
}

export interface TillBalance {
  total: number;
  denominations: Record<number, number>;
}

export interface DenominationInput {
  denomination: number;
  count: number;
}

// Till Management Types
export type TillStatus = 
  | 'FUNDED'           // Till has been funded but not opened
  | 'OPENING_REQUESTED' // Teller has requested to open till
  | 'OPEN'             // Till is open and active
  | 'PAUSED'           // Till is temporarily paused
  | 'UNDER_REVIEW'     // Till is under manager review (variance issue)
  | 'CLOSED';          // Till is closed

export interface TillSession {
  id: string;
  tellerId: string;
  tellerName: string;
  status: TillStatus;
  fundedAmount: number;
  openingBalance: number;
  currentBalance: number;
  expectedBalance: number;
  openedAt?: Date;
  pausedAt?: Date;
  resumedAt?: Date;
  closedAt?: Date;
  terminalLocation: string;
  pauseReason?: string;
  variance?: number;
  reviewNotes?: string;
  denominations: Record<number, number>;
}

export interface TillOpeningRequest {
  fundedAmount: number;
  denominations: Record<number, number>;
  terminalLocation: string;
  totalCounted: number;
}

export interface TillClosingData {
  expectedBalance: number;
  countedBalance: number;
  denominations: Record<number, number>;
  variance: number;
  transactionSummary: {
    totalTransactions: number;
    totalDeposits: number;
    totalWithdrawals: number;
    depositAmount: number;
    withdrawalAmount: number;
  };
}