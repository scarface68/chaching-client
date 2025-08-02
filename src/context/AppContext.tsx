import React, { createContext, useContext, useState, useEffect } from 'react';
import { AppContextType, Group, Transaction, User } from '../types';
import { useAuth } from './AuthContext';

const AppContext = createContext<AppContextType | undefined>(undefined);

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};

// Mock data
const mockUsers: User[] = [
  { id: '1', name: 'John Doe', email: 'john@example.com' },
  { id: '2', name: 'Jane Smith', email: 'jane@example.com' },
  { id: '3', name: 'Mike Johnson', email: 'mike@example.com' },
  { id: '4', name: 'Sarah Wilson', email: 'sarah@example.com' },
];

const mockGroups: Group[] = [
  {
    id: '1',
    name: 'Weekend Trip',
    members: [mockUsers[0], mockUsers[1], mockUsers[2]],
    createdAt: new Date('2024-01-15'),
    inviteCode: 'weekend-trip-abc123',
  },
  {
    id: '2',
    name: 'Roommates',
    members: [mockUsers[0], mockUsers[3]],
    createdAt: new Date('2024-01-10'),
    inviteCode: 'roommates-def456',
  },
  {
    id: '3',
    name: 'Office Lunch',
    members: mockUsers,
    createdAt: new Date('2024-01-20'),
    inviteCode: 'office-lunch-ghi789',
  },
];

const generateSplitSummary = (participants: { user: User; amount: number }[]): string => {
  return participants.map(p => `${p.user.name}: ₹${p.amount}`).join(', ');
};

const generateInviteCode = (groupName: string): string => {
  const sanitizedName = groupName.toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-').slice(0, 20);
  const randomSuffix = Math.random().toString(36).substring(2, 8);
  return `${sanitizedName}-${randomSuffix}`;
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentUser } = useAuth();
  const [groups, setGroups] = useState<Group[]>(mockGroups);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(mockGroups[0]?.id || null);

  useEffect(() => {
    // Initialize with mock transactions
    const mockTransactions: Transaction[] = [
      {
        id: '1',
        title: 'Hotel Booking',
        amount: 6000,
        payer: mockUsers[0],
        participants: [
          { user: mockUsers[0], amount: 2000 },
          { user: mockUsers[1], amount: 2000 },
          { user: mockUsers[2], amount: 2000 },
        ],
        groupId: '1',
        createdAt: new Date('2024-01-16'),
        splitSummary: '',
      },
      {
        id: '2',
        title: 'Gas & Tolls',
        amount: 1500,
        payer: mockUsers[1],
        participants: [
          { user: mockUsers[0], amount: 500 },
          { user: mockUsers[1], amount: 500 },
          { user: mockUsers[2], amount: 500 },
        ],
        groupId: '1',
        createdAt: new Date('2024-01-17'),
        splitSummary: '',
      },
      {
        id: '3',
        title: 'Electricity Bill',
        amount: 2400,
        payer: mockUsers[0],
        participants: [
          { user: mockUsers[0], amount: 1200 },
          { user: mockUsers[3], amount: 1200 },
        ],
        groupId: '2',
        createdAt: new Date('2024-01-12'),
        splitSummary: '',
      },
    ];

    const transactionsWithSummary = mockTransactions.map(t => ({
      ...t,
      splitSummary: generateSplitSummary(t.participants),
    }));

    setTransactions(transactionsWithSummary);
  }, []);

  const setSelectedGroup = (groupId: string) => {
    setSelectedGroupId(groupId);
  };

  const addTransaction = (transactionData: Omit<Transaction, 'id' | 'createdAt' | 'splitSummary'>) => {
    const newTransaction: Transaction = {
      ...transactionData,
      id: Date.now().toString(),
      createdAt: new Date(),
      splitSummary: generateSplitSummary(transactionData.participants),
    };

    setTransactions(prev => [newTransaction, ...prev]);
  };

  const updateTransaction = (updatedTransaction: Transaction) => {
    const transactionWithSummary = {
      ...updatedTransaction,
      splitSummary: generateSplitSummary(updatedTransaction.participants),
    };

    setTransactions(prev => 
      prev.map(t => t.id === updatedTransaction.id ? transactionWithSummary : t)
    );
  };

  const deleteTransaction = (transactionId: string) => {
    setTransactions(prev => prev.filter(t => t.id !== transactionId));
  };

  const createGroup = (name: string): { id: string; inviteLink: string } => {
    if (!currentUser) throw new Error('User must be logged in to create a group');

    const groupId = Date.now().toString();
    const inviteCode = generateInviteCode(name);
    const inviteLink = `${window.location.origin}/join/${inviteCode}`;

    const newGroup: Group = {
      id: groupId,
      name,
      members: [currentUser],
      createdAt: new Date(),
      inviteCode,
    };

    setGroups(prev => [newGroup, ...prev]);
    setSelectedGroupId(groupId);

    return { id: groupId, inviteLink };
  };

  const joinGroup = async (inviteCode: string): Promise<{ success: boolean; groupName?: string; error?: string }> => {
    if (!currentUser) {
      return { success: false, error: 'You must be logged in to join a group' };
    }

    // Find group by invite code
    const group = groups.find(g => g.inviteCode === inviteCode);
    
    if (!group) {
      return { success: false, error: 'Invalid invite link or group not found' };
    }

    // Check if user is already a member
    if (group.members.some(member => member.id === currentUser.id)) {
      setSelectedGroupId(group.id);
      return { success: true, groupName: group.name };
    }

    // Add user to group
    setGroups(prev => prev.map(g => 
      g.id === group.id 
        ? { ...g, members: [...g.members, currentUser] }
        : g
    ));

    setSelectedGroupId(group.id);
    return { success: true, groupName: group.name };
  };

  const value = {
    groups,
    transactions,
    selectedGroupId,
    setSelectedGroup,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    createGroup,
    joinGroup,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};