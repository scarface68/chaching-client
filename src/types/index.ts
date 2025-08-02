export interface User {
  id: string;
  name: string;
  email: string;
}

export interface Group {
  id: string;
  name: string;
  members: User[];
  createdAt: Date;
  inviteCode: string;
}

export interface Transaction {
  id: string;
  title: string;
  amount: number;
  payer: User;
  participants: { user: User; amount: number }[];
  groupId: string;
  createdAt: Date;
  splitSummary: string;
}

export interface AuthContextType {
  currentUser: User | null;
  login: (email: string, password: string) => Promise<void>;
  signup: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
}

export interface AppContextType {
  groups: Group[];
  transactions: Transaction[];
  selectedGroupId: string | null;
  setSelectedGroup: (groupId: string) => void;
  addTransaction: (transaction: Omit<Transaction, 'id' | 'createdAt' | 'splitSummary'>) => void;
  updateTransaction: (transaction: Transaction) => void;
  deleteTransaction: (transactionId: string) => void;
  createGroup: (name: string) => { id: string; inviteLink: string };
  joinGroup: (inviteCode: string) => Promise<{ success: boolean; groupName?: string; error?: string }>;
}