import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Card } from '../components/ui/Card';
import { FloatingActionButton } from '../components/FloatingActionButton';
import { AddTransactionModal } from '../components/AddTransactionModal';
import { EditTransactionModal } from '../components/EditTransactionModal';
import { DeleteTransactionModal } from '../components/DeleteTransactionModal';
import { CreateGroupModal } from '../components/CreateGroupModal';
import { Plus, Users, Calendar, IndianRupee, TrendingUp, ArrowRight, CheckCircle, UserPlus, Edit3, Trash2, MoreHorizontal } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Transaction } from '../types';

export const Dashboard: React.FC = () => {
  const { groups, transactions, selectedGroupId, setSelectedGroup, addTransaction, updateTransaction, deleteTransaction, createGroup } = useApp();
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isCreateGroupModalOpen, setIsCreateGroupModalOpen] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
  const [showTransactionActions, setShowTransactionActions] = useState<string | null>(null);

  const selectedGroup = groups.find(g => g.id === selectedGroupId);
  const groupTransactions = transactions.filter(t => t.groupId === selectedGroupId);

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(date);
  };

  // Calculate balances for the selected group
  const calculateBalances = () => {
    if (!selectedGroup) return [];

    const balances: { [userId: string]: number } = {};
    
    // Initialize balances for all group members
    selectedGroup.members.forEach(member => {
      balances[member.id] = 0;
    });

    // Calculate net balances from all transactions
    groupTransactions.forEach(transaction => {
      // Payer gets credited for the full amount
      balances[transaction.payer.id] += transaction.amount;
      
      // Each participant gets debited for their share
      transaction.participants.forEach(participant => {
        balances[participant.user.id] -= participant.amount;
      });
    });

    // Convert to array and filter out zero balances
    return Object.entries(balances)
      .map(([userId, balance]) => ({
        user: selectedGroup.members.find(m => m.id === userId)!,
        balance: Math.round(balance * 100) / 100, // Round to 2 decimal places
      }))
      .filter(item => Math.abs(item.balance) > 0.01)
      .sort((a, b) => b.balance - a.balance);
  };

  // Calculate simplified settlements (who should pay whom)
  const calculateSettlements = () => {
    const balances = calculateBalances();
    const settlements: Array<{
      from: string;
      to: string;
      fromUser: any;
      toUser: any;
      amount: number;
    }> = [];

    const creditors = balances.filter(b => b.balance > 0);
    const debtors = balances.filter(b => b.balance < 0);

    // Simple settlement algorithm
    creditors.forEach(creditor => {
      let remainingCredit = creditor.balance;
      
      debtors.forEach(debtor => {
        if (remainingCredit > 0.01 && debtor.balance < -0.01) {
          const settlementAmount = Math.min(remainingCredit, Math.abs(debtor.balance));
          
          settlements.push({
            from: debtor.user.name,
            to: creditor.user.name,
            fromUser: debtor.user,
            toUser: creditor.user,
            amount: Math.round(settlementAmount * 100) / 100,
          });
          
          remainingCredit -= settlementAmount;
          debtor.balance += settlementAmount;
        }
      });
    });

    return settlements;
  };

  const handleSettlement = (settlement: any) => {
    if (!selectedGroupId) return;

    // Create a settlement transaction
    const settlementTransaction = {
      title: `Settlement: ${settlement.from} → ${settlement.to}`,
      amount: settlement.amount,
      payer: settlement.fromUser,
      participants: [
        { user: settlement.toUser, amount: settlement.amount }
      ],
      groupId: selectedGroupId,
    };

    addTransaction(settlementTransaction);
  };

  const handleCreateGroup = (name: string) => {
    return createGroup(name);
  };

  const handleEditTransaction = (transaction: Transaction) => {
    setSelectedTransaction(transaction);
    setIsEditModalOpen(true);
    setShowTransactionActions(null);
  };

  const handleDeleteTransaction = (transaction: Transaction) => {
    setSelectedTransaction(transaction);
    setIsDeleteModalOpen(true);
    setShowTransactionActions(null);
  };

  const handleConfirmDelete = (transactionId: string) => {
    deleteTransaction(transactionId);
  };

  const toggleTransactionActions = (transactionId: string) => {
    setShowTransactionActions(showTransactionActions === transactionId ? null : transactionId);
  };

  const balances = calculateBalances();
  const settlements = calculateSettlements();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar - Groups */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900 flex items-center">
                <Users className="w-5 h-5 mr-2 text-blue-600" />
                Groups
              </h2>
              <Button
                size="sm"
                variant="outline"
                icon={UserPlus}
                onClick={() => setIsCreateGroupModalOpen(true)}
                className="text-xs px-2 py-1"
              >
                Create
              </Button>
            </div>
            <div className="space-y-2">
              {groups.map(group => (
                <button
                  key={group.id}
                  onClick={() => setSelectedGroup(group.id)}
                  className={`
                    w-full text-left p-3 rounded-lg transition-all duration-200
                    ${selectedGroupId === group.id
                      ? 'bg-blue-50 border-2 border-blue-200 text-blue-700'
                      : 'hover:bg-gray-50 border-2 border-transparent'
                    }
                  `}
                >
                  <div className="font-medium">{group.name}</div>
                  <div className="text-sm text-gray-500 mt-1">
                    {group.members.length} members
                  </div>
                </button>
              ))}
              
              {groups.length === 0 && (
                <div className="text-center py-8">
                  <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                    <Users className="w-6 h-6 text-gray-400" />
                  </div>
                  <p className="text-gray-500 text-sm mb-3">No groups yet</p>
                  <Button
                    size="sm"
                    onClick={() => setIsCreateGroupModalOpen(true)}
                    className="text-xs"
                  >
                    Create your first group
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="lg:col-span-3">
          {selectedGroup ? (
            <>
              {/* Group Header */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h1 className="text-2xl font-bold text-gray-900">{selectedGroup.name}</h1>
                    <p className="text-gray-600 mt-1">
                      {selectedGroup.members.length} members • Created {formatDate(selectedGroup.createdAt)}
                    </p>
                  </div>
                  <div className="flex -space-x-2">
                    {selectedGroup.members.slice(0, 4).map(member => (
                      <div
                        key={member.id}
                        className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-medium text-sm border-2 border-white"
                        title={member.name}
                      >
                        {member.name.charAt(0).toUpperCase()}
                      </div>
                    ))}
                    {selectedGroup.members.length > 4 && (
                      <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center text-gray-600 font-medium text-sm border-2 border-white">
                        +{selectedGroup.members.length - 4}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Balances Section */}
              {groupTransactions.length > 0 && (
                <div className="mb-6">
                  <h2 className="text-xl font-semibold text-gray-900 flex items-center mb-4">
                    <TrendingUp className="w-5 h-5 mr-2 text-green-600" />
                    Group Balances
                  </h2>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Net Balances */}
                    <Card className="p-6">
                      <h3 className="font-semibold text-gray-900 mb-4">Net Balances</h3>
                      {balances.length > 0 ? (
                        <div className="space-y-3">
                          {balances.map(({ user, balance }) => (
                            <div key={user.id} className="flex items-center justify-between">
                              <div className="flex items-center space-x-3">
                                <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-medium text-xs">
                                  {user.name.charAt(0).toUpperCase()}
                                </div>
                                <span className="font-medium text-gray-900">{user.name}</span>
                              </div>
                              <span className={`font-semibold ${
                                balance > 0 
                                  ? 'text-green-600' 
                                  : 'text-red-600'
                              }`}>
                                {balance > 0 ? '+' : ''}₹{balance}
                              </span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-center py-4">
                          <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                            <CheckCircle className="w-6 h-6 text-green-600" />
                          </div>
                          <p className="text-green-600 font-medium">All settled up!</p>
                          <p className="text-gray-500 text-sm mt-1">Everyone's balances are even</p>
                        </div>
                      )}
                    </Card>

                    {/* Suggested Settlements */}
                    <Card className="p-6">
                      <h3 className="font-semibold text-gray-900 mb-4">Suggested Settlements</h3>
                      {settlements.length > 0 ? (
                        <div className="space-y-3">
                          {settlements.map((settlement, index) => (
                            <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                              <div className="flex items-center space-x-2 text-sm flex-1">
                                <span className="font-medium text-gray-900">{settlement.from}</span>
                                <ArrowRight className="w-4 h-4 text-gray-400" />
                                <span className="font-medium text-gray-900">{settlement.to}</span>
                                <span className="font-semibold text-blue-600 ml-2">₹{settlement.amount}</span>
                              </div>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleSettlement(settlement)}
                                className="ml-3 text-xs px-3 py-1 bg-green-50 border-green-200 text-green-700 hover:bg-green-100 hover:border-green-300"
                              >
                                Settle
                              </Button>
                            </div>
                          ))}
                          <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
                            <p className="text-xs text-blue-700">
                              💡 <strong>Tip:</strong> Click "Settle" to record when a payment is made. This will create a settlement transaction and update the balances.
                            </p>
                          </div>
                        </div>
                      ) : (
                        <div className="text-center py-4">
                          <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                            <CheckCircle className="w-6 h-6 text-blue-600" />
                          </div>
                          <p className="text-blue-600 font-medium">No settlements needed!</p>
                          <p className="text-gray-500 text-sm mt-1">All debts are already settled</p>
                        </div>
                      )}
                    </Card>
                  </div>
                </div>
              )}

              {/* Transactions */}
              <div className="space-y-4">
                <h2 className="text-xl font-semibold text-gray-900 flex items-center">
                  <IndianRupee className="w-5 h-5 mr-2 text-green-600" />
                  Transactions
                </h2>

                {groupTransactions.length > 0 ? (
                  <div className="space-y-3">
                    {groupTransactions.map(transaction => (
                      <Card key={transaction.id} hover className="p-6 relative">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center space-x-3">
                              <h3 className="font-semibold text-gray-900">{transaction.title}</h3>
                              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                transaction.title.startsWith('Settlement:') 
                                  ? 'bg-green-100 text-green-800' 
                                  : 'bg-blue-100 text-blue-800'
                              }`}>
                                ₹{transaction.amount}
                              </span>
                              {transaction.title.startsWith('Settlement:') && (
                                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                                  Settlement
                                </span>
                              )}
                            </div>
                            <p className="text-sm text-gray-600 mt-1">
                              {transaction.payer.name} paid ₹{transaction.amount}
                            </p>
                            <p className="text-sm text-gray-500 mt-2">
                              Split: {transaction.splitSummary}
                            </p>
                          </div>
                          <div className="flex items-center space-x-3">
                            <div className="text-right">
                              <div className="flex items-center text-sm text-gray-500">
                                <Calendar className="w-4 h-4 mr-1" />
                                {formatDate(transaction.createdAt)}
                              </div>
                            </div>
                            
                            {/* Transaction Actions */}
                            <div className="relative">
                              <button
                                onClick={() => toggleTransactionActions(transaction.id)}
                                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                              >
                                <MoreHorizontal className="w-4 h-4 text-gray-500" />
                              </button>
                              
                              {showTransactionActions === transaction.id && (
                                <div className="absolute right-0 top-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-10 min-w-[120px]">
                                  <button
                                    onClick={() => handleEditTransaction(transaction)}
                                    className="w-full flex items-center space-x-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-t-lg"
                                  >
                                    <Edit3 className="w-4 h-4" />
                                    <span>Edit</span>
                                  </button>
                                  <button
                                    onClick={() => handleDeleteTransaction(transaction)}
                                    className="w-full flex items-center space-x-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-b-lg"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                    <span>Delete</span>
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <Card className="p-12 text-center">
                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <IndianRupee className="w-8 h-8 text-gray-400" />
                    </div>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No transactions yet</h3>
                    <p className="text-gray-600 mb-6">
                      Start splitting expenses by adding your first transaction
                    </p>
                  </Card>
                )}
              </div>
            </>
          ) : (
            <Card className="p-12 text-center">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                {groups.length === 0 ? 'Create your first group' : 'Select a group'}
              </h3>
              <p className="text-gray-600 mb-6">
                {groups.length === 0 
                  ? 'Get started by creating a group to split expenses with friends, family, or colleagues.'
                  : 'Choose a group from the sidebar to view transactions'
                }
              </p>
              {groups.length === 0 && (
                <Button onClick={() => setIsCreateGroupModalOpen(true)} icon={UserPlus}>
                  Create Group
                </Button>
              )}
            </Card>
          )}
        </div>
      </div>

      {/* Click outside to close transaction actions */}
      {showTransactionActions && (
        <div 
          className="fixed inset-0 z-5" 
          onClick={() => setShowTransactionActions(null)}
        />
      )}

      {selectedGroup && (
        <FloatingActionButton
          icon={Plus}
          onClick={() => setIsAddModalOpen(true)}
        />
      )}

      <AddTransactionModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
      />

      <EditTransactionModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        transaction={selectedTransaction}
      />

      <DeleteTransactionModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        transaction={selectedTransaction}
        onConfirmDelete={handleConfirmDelete}
      />

      <CreateGroupModal
        isOpen={isCreateGroupModalOpen}
        onClose={() => setIsCreateGroupModalOpen(false)}
        onCreateGroup={handleCreateGroup}
      />
    </div>
  );
};