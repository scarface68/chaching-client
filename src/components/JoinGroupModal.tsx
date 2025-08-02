import React, { useState, useEffect } from 'react';
import { Modal } from './ui/Modal';
import { Button } from './ui/Button';
import { Users, UserPlus, AlertCircle } from 'lucide-react';

interface JoinGroupModalProps {
  isOpen: boolean;
  onClose: () => void;
  groupId: string | null;
  onJoinGroup: (groupId: string) => Promise<{ success: boolean; groupName?: string; error?: string }>;
}

export const JoinGroupModal: React.FC<JoinGroupModalProps> = ({
  isOpen,
  onClose,
  groupId,
  onJoinGroup,
}) => {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ success: boolean; groupName?: string; error?: string } | null>(null);

  useEffect(() => {
    if (isOpen && groupId) {
      handleJoinGroup();
    }
  }, [isOpen, groupId]);

  const handleJoinGroup = async () => {
    if (!groupId) return;
    
    setLoading(true);
    setResult(null);
    
    try {
      const joinResult = await onJoinGroup(groupId);
      setResult(joinResult);
    } catch (error) {
      setResult({ success: false, error: 'Failed to join group' });
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setResult(null);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Join Group" size="md">
      <div className="space-y-6">
        {loading && (
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
            </div>
            <p className="text-gray-600">Joining group...</p>
          </div>
        )}

        {result && result.success && (
          <div className="text-center py-4">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <UserPlus className="w-8 h-8 text-green-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Successfully Joined!</h3>
            <p className="text-gray-600 mb-6">
              You've been added to <strong>{result.groupName}</strong>. You can now start splitting expenses with the group.
            </p>
            <Button onClick={handleClose}>
              Continue
            </Button>
          </div>
        )}

        {result && !result.success && (
          <div className="text-center py-4">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertCircle className="w-8 h-8 text-red-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Unable to Join Group</h3>
            <p className="text-gray-600 mb-6">
              {result.error || 'The group link may be invalid or the group may no longer exist.'}
            </p>
            <Button onClick={handleClose}>
              Close
            </Button>
          </div>
        )}
      </div>
    </Modal>
  );
};