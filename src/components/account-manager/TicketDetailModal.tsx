import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

interface TicketMessage {
  _id: string;
  sender: {
    _id: string;
    name: string;
    photoUrl?: string;
  };
  message: string;
  timestamp: string;
}

interface Ticket {
  _id: string;
  subject: string;
  description: string;
  status: 'open' | 'in-progress' | 'resolved' | 'closed';
  createdAt: string;
  updatedAt: string;
  messages: TicketMessage[];
}

interface TicketDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  ticket: Ticket | null;
  isLoading: boolean;
  userId: string;
  managerName: string;
  managerPhotoUrl?: string;
  onSendMessage: (ticketId: string, message: string) => Promise<void>;
  onUpdateStatus?: (ticketId: string, status: string) => Promise<void>;
}

export function TicketDetailModal({
  isOpen,
  onClose,
  ticket,
  isLoading,
  userId,
  managerName,
  managerPhotoUrl,
  onSendMessage,
  onUpdateStatus
}: TicketDetailModalProps) {
  const [newMessage, setNewMessage] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open':
        return 'bg-yellow-500';
      case 'in-progress':
        return 'bg-blue-500';
      case 'resolved':
        return 'bg-green-500';
      case 'closed':
        return 'bg-gray-500';
      default:
        return 'bg-gray-500';
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString();
  };

  const handleSendMessage = async () => {
    if (!ticket || !newMessage.trim()) return;
    
    setIsSending(true);
    try {
      await onSendMessage(ticket._id, newMessage);
      setNewMessage('');
    } catch (error) {
      console.error('Failed to send message:', error);
    } finally {
      setIsSending(false);
    }
  };

  const handleUpdateStatus = async (status: string) => {
    if (!ticket || !onUpdateStatus) return;
    
    setIsUpdating(true);
    try {
      await onUpdateStatus(ticket._id, status);
    } catch (error) {
      console.error('Failed to update status:', error);
    } finally {
      setIsUpdating(false);
    }
  };

  if (!ticket && !isLoading) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[700px] max-h-[90vh] flex flex-col">
        {isLoading ? (
          <div className="animate-pulse space-y-4 p-4">
            <div className="h-6 bg-gray-200 rounded w-3/4"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2"></div>
            <div className="h-24 bg-gray-100 rounded w-full"></div>
          </div>
        ) : ticket ? (
          <>
            <DialogHeader className="pb-2">
              <div className="flex justify-between items-center">
                <DialogTitle>{ticket.subject}</DialogTitle>
                <Badge className={getStatusColor(ticket.status)}>
                  {ticket.status.replace('-', ' ')}
                </Badge>
              </div>
              <div className="text-sm text-gray-500 mt-2">
                Created: {formatDate(ticket.createdAt)}
                {ticket.updatedAt !== ticket.createdAt && 
                  ` • Updated: ${formatDate(ticket.updatedAt)}`}
              </div>
            </DialogHeader>
            
            <div className="border-t border-b py-3 my-2">
              <h4 className="font-medium mb-2">Description</h4>
              <p className="text-sm">{ticket.description}</p>
            </div>
            
            <div className="flex-1 overflow-hidden flex flex-col">
              <h4 className="font-medium mb-2">Messages</h4>
              
              <ScrollArea className="flex-1 pr-4 max-h-[300px]">
                {ticket.messages.length === 0 ? (
                  <p className="text-sm text-gray-500 text-center py-4">
                    No messages yet. Start the conversation below.
                  </p>
                ) : (
                  <div className="space-y-4">
                    {ticket.messages.map((msg) => {
                      const isUser = msg.sender._id === userId;
                      return (
                        <div key={msg._id} className={`flex items-start ${isUser ? 'justify-end' : ''}`}>
                          {!isUser && (
                            <Avatar className="h-8 w-8 mr-2">
                              <AvatarImage src={managerPhotoUrl || ''} alt={managerName} />
                              <AvatarFallback>
                                {managerName.split(' ').map(n => n[0]).join('')}
                              </AvatarFallback>
                            </Avatar>
                          )}
                          <div className={`rounded-lg p-3 ${isUser ? 'bg-blue-500 text-white' : 'bg-gray-100'} max-w-[80%]`}>
                            <p className="text-sm">{msg.message}</p>
                            <p className={`text-xs mt-1 ${isUser ? 'text-blue-100' : 'text-gray-500'}`}>
                              {formatDate(msg.timestamp)}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </ScrollArea>
              
              <div className="mt-4 space-y-2">
                <Textarea
                  placeholder="Type your message..."
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  rows={3}
                  disabled={isSending}
                />
                <div className="flex justify-between">
                  {onUpdateStatus && ticket.status !== 'closed' && (
                    <div className="space-x-2">
                      {ticket.status === 'open' && (
                        <Button 
                          size="sm" 
                          variant="outline" 
                          onClick={() => handleUpdateStatus('in-progress')}
                          disabled={isUpdating}
                        >
                          Mark In Progress
                        </Button>
                      )}
                      {(ticket.status === 'open' || ticket.status === 'in-progress') && (
                        <Button 
                          size="sm" 
                          variant="outline" 
                          onClick={() => handleUpdateStatus('resolved')}
                          disabled={isUpdating}
                        >
                          Mark Resolved
                        </Button>
                      )}
                      {(ticket.status === 'open' || ticket.status === 'in-progress' || ticket.status === 'resolved') && (
                        <Button 
                          size="sm" 
                          variant="outline" 
                          onClick={() => handleUpdateStatus('closed')}
                          disabled={isUpdating}
                        >
                          Close Ticket
                        </Button>
                      )}
                    </div>
                  )}
                  <Button 
                    onClick={handleSendMessage} 
                    disabled={isSending || !newMessage.trim()}
                  >
                    {isSending ? 'Sending...' : 'Send'}
                  </Button>
                </div>
              </div>
            </div>
          </>
        ) : null}
        
        <DialogFooter className="mt-4">
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}