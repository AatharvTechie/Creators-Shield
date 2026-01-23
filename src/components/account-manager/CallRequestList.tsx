import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';

interface CallRequest {
  _id: string;
  reason: string;
  preferredTime: string;
  status: 'pending' | 'scheduled' | 'completed' | 'cancelled';
  createdAt: string;
  scheduledTime?: string;
}

interface CallRequestListProps {
  callRequests: CallRequest[];
  isLoading: boolean;
  onCreateCallRequest: () => void;
}

export function CallRequestList({
  callRequests,
  isLoading,
  onCreateCallRequest
}: CallRequestListProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-500';
      case 'scheduled':
        return 'bg-blue-500';
      case 'completed':
        return 'bg-green-500';
      case 'cancelled':
        return 'bg-gray-500';
      default:
        return 'bg-gray-500';
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString();
  };

  const formatTime = (dateString?: string) => {
    if (!dateString) return 'Not scheduled';
    const date = new Date(dateString);
    return date.toLocaleString();
  };

  const formatPreferredTime = (time: string) => {
    switch (time) {
      case 'morning':
        return 'Morning (9AM - 12PM)';
      case 'afternoon':
        return 'Afternoon (12PM - 5PM)';
      case 'evening':
        return 'Evening (5PM - 8PM)';
      default:
        return time;
    }
  };

  return (
    <Card className="w-full">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle>Call Requests</CardTitle>
        <Button onClick={onCreateCallRequest} size="sm">
          Request Call
        </Button>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="animate-pulse p-4 border rounded-lg">
                <div className="flex justify-between items-start">
                  <div className="space-y-2 flex-1">
                    <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                    <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                  </div>
                  <div className="h-6 w-16 bg-gray-200 rounded-full"></div>
                </div>
              </div>
            ))}
          </div>
        ) : callRequests.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-500 mb-4">You don't have any call requests yet.</p>
            <Button onClick={onCreateCallRequest} variant="outline">
              Request Your First Call
            </Button>
          </div>
        ) : (
          <ScrollArea className="h-[400px] pr-4">
            <div className="space-y-4">
              {callRequests.map((request) => (
                <div 
                  key={request._id} 
                  className="p-4 border rounded-lg"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="flex items-center space-x-2">
                        <h4 className="font-medium">Call Request</h4>
                        <Badge className={getStatusColor(request.status)}>
                          {request.status}
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-500 mt-1 line-clamp-2">{request.reason}</p>
                      <div className="text-xs text-gray-400 mt-2 space-y-1">
                        <p>Requested: {formatDate(request.createdAt)}</p>
                        <p>Preferred Time: {formatPreferredTime(request.preferredTime)}</p>
                        {request.status === 'scheduled' && request.scheduledTime && (
                          <p className="font-medium text-blue-600">
                            Scheduled for: {formatTime(request.scheduledTime)}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        )}
      </CardContent>
    </Card>
  );
}