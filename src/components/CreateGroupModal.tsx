import React, { useState } from 'react';
import { Modal } from './ui/Modal';
import { Input } from './ui/Input';
import { Button } from './ui/Button';
import { Copy, Check, Users, Link as LinkIcon } from 'lucide-react';

interface CreateGroupModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreateGroup: (name: string) => { id: string; inviteLink: string };
}

export const CreateGroupModal: React.FC<CreateGroupModalProps> = ({
  isOpen,
  onClose,
  onCreateGroup,
}) => {
  const [groupName, setGroupName] = useState('');
  const [createdGroup, setCreatedGroup] = useState<{ id: string; inviteLink: string } | null>(null);
  const [copied, setCopied] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!groupName.trim()) return;

    const newGroup = onCreateGroup(groupName.trim());
    setCreatedGroup(newGroup);
    setGroupName('');
  };

  const handleCopyLink = async () => {
    if (!createdGroup) return;
    
    try {
      await navigator.clipboard.writeText(createdGroup.inviteLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      // Fallback for browsers that don't support clipboard API
      const textArea = document.createElement('textarea');
      textArea.value = createdGroup.inviteLink;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleClose = () => {
    setCreatedGroup(null);
    setGroupName('');
    setCopied(false);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Create New Group" size="md">
      {!createdGroup ? (
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="text-center mb-6">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Users className="w-8 h-8 text-blue-600" />
            </div>
            <p className="text-gray-600">
              Create a new group to start splitting expenses with friends, family, or colleagues.
            </p>
          </div>

          <Input
            label="Group Name"
            type="text"
            value={groupName}
            onChange={(e) => setGroupName(e.target.value)}
            required
            placeholder="Weekend Trip, Roommates, Office Lunch..."
            helperText="Choose a descriptive name that everyone will recognize"
          />

          <div className="flex justify-end space-x-3 pt-4 border-t">
            <Button type="button" variant="outline" onClick={handleClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={!groupName.trim()}>
              Create Group
            </Button>
          </div>
        </form>
      ) : (
        <div className="space-y-6">
          <div className="text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Check className="w-8 h-8 text-green-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Group Created Successfully!</h3>
            <p className="text-gray-600">
              Your group has been created. Share the invite link below with others to let them join.
            </p>
          </div>

          <div className="bg-gray-50 rounded-lg p-4">
            <div className="flex items-center space-x-2 mb-3">
              <LinkIcon className="w-5 h-5 text-gray-500" />
              <span className="font-medium text-gray-900">Invite Link</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="flex-1 bg-white border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-700 font-mono break-all">
                {createdGroup.inviteLink}
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={handleCopyLink}
                icon={copied ? Check : Copy}
                className={copied ? 'text-green-600 border-green-300 bg-green-50' : ''}
              >
                {copied ? 'Copied!' : 'Copy'}
              </Button>
            </div>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h4 className="font-medium text-blue-900 mb-2">How to invite members:</h4>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• Share the invite link with people you want to add to the group</li>
              <li>• They need to be logged in to join the group</li>
              <li>• Once they click the link, they'll automatically be added to the group</li>
              <li>• You can share this link anytime - it doesn't expire</li>
            </ul>
          </div>

          <div className="flex justify-end">
            <Button onClick={handleClose}>
              Done
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
};