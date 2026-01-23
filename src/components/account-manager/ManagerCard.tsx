import React from 'react';
import Image from 'next/image';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

interface ManagerCardProps {
  manager: {
    name: string;
    email: string;
    phone?: string;
    photoUrl?: string;
  } | null;
  isLoading: boolean;
  onChatClick: () => void;
  onTicketClick: () => void;
  onCallClick: () => void;
}

export function ManagerCard({
  manager,
  isLoading,
  onChatClick,
  onTicketClick,
  onCallClick
}: ManagerCardProps) {
  if (isLoading) {
    return (
      <Card className="w-full shadow-md">
        <CardContent className="p-6 animate-pulse">
          <div className="flex items-center space-x-4">
            <div className="rounded-full bg-gray-200 h-16 w-16"></div>
            <div className="space-y-2 flex-1">
              <div className="h-4 bg-gray-200 rounded w-1/2"></div>
              <div className="h-3 bg-gray-200 rounded w-3/4"></div>
              <div className="h-3 bg-gray-200 rounded w-1/4"></div>
            </div>
          </div>
          <div className="mt-4 space-y-2">
            <div className="h-8 bg-gray-200 rounded"></div>
            <div className="h-8 bg-gray-200 rounded"></div>
            <div className="h-8 bg-gray-200 rounded"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!manager) {
    return (
      <Card className="w-full shadow-md">
        <CardContent className="p-6">
          <div className="text-center py-6">
            <h3 className="text-lg font-medium">No Account Manager Assigned</h3>
            <p className="text-sm text-gray-500 mt-2">
              You don't have a dedicated account manager assigned yet.
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full shadow-md">
      <CardContent className="p-6">
        <div className="flex items-center space-x-4">
          <Avatar className="h-16 w-16">
            <AvatarImage src={manager.photoUrl || ''} alt={manager.name} />
            <AvatarFallback className="text-lg">
              {manager.name.split(' ').map(n => n[0]).join('')}
            </AvatarFallback>
          </Avatar>
          <div>
            <h3 className="text-lg font-medium">{manager.name}</h3>
            <p className="text-sm text-gray-500">{manager.email}</p>
            {manager.phone && (
              <p className="text-sm text-gray-500">{manager.phone}</p>
            )}
          </div>
        </div>

        <div className="mt-6 space-y-3">
          <Button 
            onClick={onChatClick} 
            className="w-full justify-start" 
            variant="outline"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
            </svg>
            Chat with {manager.name.split(' ')[0]}
          </Button>
          
          <Button 
            onClick={onTicketClick} 
            className="w-full justify-start" 
            variant="outline"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
            Create Support Ticket
          </Button>
          
          <Button 
            onClick={onCallClick} 
            className="w-full justify-start" 
            variant="outline"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
            </svg>
            Request a Call
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}