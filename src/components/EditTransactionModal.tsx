import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Modal } from './ui/Modal';
import { Input } from './ui/Input';
import { Button } from './ui/Button';
import { User, Transaction } from '../types';

interface EditTransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  transaction: Transaction | null;
}

export const EditTransactionModal: React.FC<EditTransactionModalProps> = ({
  isOpen,
  onClose,
  transaction,
}) => {
  const { groups, selectedGroupId, updateTransaction } = useApp();
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [payerId, setPayerId] = useState('');
  const [selectedParticipants, setSelectedParticipants] = useState<string[]>([]);
  const [splitAmounts, setSplitAmounts] = useState<{ [userId: string]: string }>({});

  const selectedGroup = groups.find(g => g.id === selectedGroupId);
  const groupMembers = selectedGroup?.members || [];
  const payer = groupMembers.find(m => m.id === payerId);

  useEffect(() => {
    if (isOpen && transaction) {
      // Populate form with existing transaction data
      setTitle(transaction.title);
      setAmount(transaction.amount.toString());
      setPayerId(transaction.payer.id);
      
      const participantIds = transaction.participants.map(p => p.user.id);
      setSelectedParticipants(participantIds);
      
      const amounts: { [userId: string]: string } = {};
      transaction.participants.forEach(p => {
        amounts[p.user.id] = p.amount.toString();
      });
      setSplitAmounts(amounts);
    }
  }, [isOpen, transaction]);

  useEffect(() => {
    // Auto-calculate equal split when participants change (only if amounts are empty)
    if (selectedParticipants.length > 0 && amount && Object.keys(splitAmounts).length === 0) {
      const amountNum = parseFloat(amount);
      if (!isNaN(amountNum)) {
        const splitAmount = (amountNum / selectedParticipants.length).toFixed(2);
        const newSplitAmounts: { [userId: string]: string } = {};
        selectedParticipants.forEach(participantId => {
          newSplitAmounts[participantId] = splitAmount;
        });
        setSplitAmounts(newSplitAmounts);
      }
    }
  }, [selectedParticipants, amount]);

  const handleParticipantToggle = (userId: string) => {
    setSelectedParticipants(prev => {
      if (prev.includes(userId)) {
        return prev.filter(id => id !== userId);
      } else {
        return [...prev, userId];
      }
    });
  };

  const handleSplitAmountChange = (userId: string, value: string) => {
    setSplitAmounts(prev => ({
      ...prev,
      [userId]: value,
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!payer || !selectedGroupId || !transaction) return;

    const participants = selectedParticipants.map(participantId => {
      const user = groupMembers.find(m => m.id === participantId);
      const splitAmount = parseFloat(splitAmounts[participantId] || '0');
      return {
        user: user!,
        amount: splitAmount,
      };
    });

    const updatedTransaction: Transaction = {
      ...transaction,
      title,
      amount: parseFloat(amount),
      payer,
      participants,
    };

    updateTransaction(updatedTransaction);
    onClose();
  };

  const totalSplitAmount = Object.values(splitAmounts).reduce((sum, val) => sum + parseFloat(val || '0'), 0);
  const isBalanced = Math.abs(totalSplitAmount - parseFloat(amount || '0')) < 0.01;

  if (!transaction) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Edit Transaction" size="lg">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            label="Title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            placeholder="Dinner, Gas, Hotel..."
          />

          <Input
            label="Amount (₹)"
            type="number"
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
            placeholder="0.00"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Who Paid?
          </label>
          <select
            value={payerId}
            onChange={(e) => setPayerId(e.target.value)}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Select payer</option>
            {groupMembers.map(member => (
              <option key={member.id} value={member.id}>
                {member.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">
            Participants
          </label>
          <div className="space-y-2">
            {groupMembers.map(member => (
              <label key={member.id} className="flex items-center space-x-3">
                <input
                  type="checkbox"
                  checked={selectedParticipants.includes(member.id)}
                  onChange={() => handleParticipantToggle(member.id)}
                  className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <span className="text-sm text-gray-700">{member.name}</span>
              </label>
            ))}
          </div>
        </div>

        {selectedParticipants.length > 0 && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Split Amounts
            </label>
            <div className="space-y-3">
              {selectedParticipants.map(participantId => {
                const participant = groupMembers.find(m => m.id === participantId);
                return (
                  <div key={participantId} className="flex items-center space-x-3">
                    <span className="w-24 text-sm text-gray-700">{participant?.name}</span>
                    <Input
                      type="number"
                      step="0.01"
                      value={splitAmounts[participantId] || ''}
                      onChange={(e) => handleSplitAmountChange(participantId, e.target.value)}
                      className="flex-1"
                      placeholder="0.00"
                    />
                  </div>
                );
              })}
            </div>
            
            <div className="mt-3 p-3 bg-gray-50 rounded-lg">
              <div className="flex justify-between text-sm">
                <span>Total Amount:</span>
                <span className="font-medium">₹{amount || '0'}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Split Total:</span>
                <span className={`font-medium ${isBalanced ? 'text-green-600' : 'text-red-600'}`}>
                  ₹{totalSplitAmount.toFixed(2)}
                </span>
              </div>
              {!isBalanced && (
                <p className="text-xs text-red-600 mt-1">
                  Split amounts don't match the total amount
                </p>
              )}
            </div>
          </div>
        )}

        <div className="flex justify-end space-x-3 pt-4 border-t">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button 
            type="submit" 
            disabled={!isBalanced || selectedParticipants.length === 0}
          >
            Update Transaction
          </Button>
        </div>
      </form>
    </Modal>
  );
};