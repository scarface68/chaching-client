import React from 'react';
import { Modal } from './ui/Modal';
import { Button } from './ui/Button';
import { AlertTriangle, Trash2 } from 'lucide-react';
import { Transaction } from '../types';

interface DeleteTransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  transaction: Transaction | null;
  onConfirmDelete: (transactionId: string) => void;
}

export const DeleteTransactionModal: React.FC<DeleteTransactionModalProps> = ({
  isOpen,
  onClose,
  transaction,
  onConfirmDelete,
}) => {
  const handleDelete = () => {
    if (transaction) {
      onConfirmDelete(transaction.id);
      onClose();
    }
  };

  if (!transaction) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Delete Transaction" size="md">
      <div className="space-y-6">
        <div className="text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertTriangle className="w-8 h-8 text-red-600" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Delete Transaction?</h3>
          <p className="text-gray-600 mb-4">
            Are you sure you want to delete this transaction? This action cannot be undone.
          </p>
        </div>

        <div className="bg-gray-50 rounded-lg p-4">
          <div className="flex items-start space-x-3">
            <Trash2 className="w-5 h-5 text-gray-500 mt-0.5" />
            <div className="flex-1">
              <h4 className="font-medium text-gray-900">{transaction.title}</h4>
              <p className="text-sm text-gray-600 mt-1">
                {transaction.payer.name} paid ₹{transaction.amount}
              </p>
              <p className="text-sm text-gray-500 mt-1">
                Split: {transaction.splitSummary}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
          <div className="flex items-start space-x-2">
            <AlertTriangle className="w-5 h-5 text-amber-600 mt-0.5 flex-shrink-0" />
            <div>
              <h4 className="font-medium text-amber-800">Important</h4>
              <p className="text-sm text-amber-700 mt-1">
                Deleting this transaction will affect group balances and may impact settlement calculations.
              </p>
            </div>
          </div>
        </div>

        <div className="flex justify-end space-x-3 pt-4 border-t">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button 
            onClick={handleDelete}
            className="bg-red-600 hover:bg-red-700 text-white focus:ring-red-500"
          >
            Delete Transaction
          </Button>
        </div>
      </div>
    </Modal>
  );
};