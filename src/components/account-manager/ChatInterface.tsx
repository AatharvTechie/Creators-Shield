import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';

interface Message {
  _id: string;
  sender: string;
  receiver: string;
  message: string;
  timestamp: string;
  read: boolean;
}

interface ChatInterfaceProps {
  messages: Message[];
  isLoading: boolean;
  userId: string;
  managerName: string;
  managerPhotoUrl?: string;
  onSendMessage: (message: string) => Promise<void>;
}

export function ChatInterface({
  messages,
  isLoading,
  userId,
  managerName,
  managerPhotoUrl,
  onSendMessage
}: ChatInterfaceProps) {
  const [newMessage, setNewMessage] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (newMessage.trim()) {
      await onSendMessage(newMessage);
      setNewMessage('');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSend();
    }
  };

  return (
    <Card className="w-full h-[600px] flex flex-col">
      <CardHeader className="pb-3">
        <CardTitle>Chat with {managerName}</CardTitle>
      </CardHeader>
      
      <ScrollArea className="flex-1 px-4">
        {isLoading ? (
          <div className="flex flex-col space-y-4 py-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="animate-pulse flex flex-col space-y-2">
                <div className={`flex items-start ${i % 2 === 0 ? 'self-end' : ''}`}>
                  {i % 2 !== 0 && (
                    <div className="rounded-full bg-gray-200 h-8 w-8 mr-2"></div>
                  )}
                  <div className={`rounded-lg p-3 ${i % 2 === 0 ? 'bg-gray-200' : 'bg-gray-100'} max-w-[80%]`}>
                    <div className="h-3 bg-gray-300 rounded w-24 mb-2"></div>
                    <div className="h-2 bg-gray-300 rounded w-full"></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : messages.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <p className="text-gray-500 text-center">
              No messages yet. Start the conversation with your account manager.
            </p>
          </div>
        ) : (
          <div className="flex flex-col space-y-4 py-4">
            {messages.map((msg) => {
              const isUser = msg.sender === userId;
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
                    <p>{msg.message}</p>
                    <p className={`text-xs mt-1 ${isUser ? 'text-blue-100' : 'text-gray-500'}`}>
                      {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>
        )}
      </ScrollArea>
      
      <CardFooter className="pt-3">
        <div className="flex w-full space-x-2">
          <Input
            placeholder="Type your message..."
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            disabled={isLoading}
            className="flex-1"
          />
          <Button onClick={handleSend} disabled={isLoading || !newMessage.trim()}>
            Send
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
}