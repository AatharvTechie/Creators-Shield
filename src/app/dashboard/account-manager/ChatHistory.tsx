"use client";
import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  Search, 
  Calendar, 
  MessageSquare, 
  Bot, 
  User, 
  Clock,
  Filter,
  Download,
  Trash2
} from "lucide-react";
import { format } from "date-fns";

interface ChatSession {
  _id: string;
  startTime: string;
  endTime?: string;
  messageCount: number;
  lastMessage: string;
  resolved: boolean;
  tags: string[];
}

export default function ChatHistory() {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedSession, setSelectedSession] = useState<string | null>(null);
  const [sessionMessages, setSessionMessages] = useState<any[]>([]);
  const [loadingMessages, setLoadingMessages] = useState(false);

  useEffect(() => {
    fetchChatHistory();
  }, []);

  const fetchChatHistory = async () => {
    try {
      const token = localStorage.getItem("creator_jwt");
      const response = await fetch("/api/account-manager/chat-history", {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setSessions(data.sessions);
      }
    } catch (error) {
      console.error("Failed to fetch chat history:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchSessionMessages = async (sessionId: string) => {
    setLoadingMessages(true);
    try {
      const token = localStorage.getItem("creator_jwt");
      const response = await fetch(`/api/account-manager/chat-history/${sessionId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setSessionMessages(data.messages);
        setSelectedSession(sessionId);
      }
    } catch (error) {
      console.error("Failed to fetch session messages:", error);
    } finally {
      setLoadingMessages(false);
    }
  };

  const deleteSession = async (sessionId: string) => {
    try {
      const token = localStorage.getItem("creator_jwt");
      const response = await fetch(`/api/account-manager/chat-history/${sessionId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.ok) {
        setSessions(sessions.filter(s => s._id !== sessionId));
        if (selectedSession === sessionId) {
          setSelectedSession(null);
          setSessionMessages([]);
        }
      }
    } catch (error) {
      console.error("Failed to delete session:", error);
    }
  };

  const exportSession = async (sessionId: string) => {
    try {
      const token = localStorage.getItem("creator_jwt");
      const response = await fetch(`/api/account-manager/chat-history/${sessionId}/export`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `chat-session-${sessionId}.json`;
        a.click();
        window.URL.revokeObjectURL(url);
      }
    } catch (error) {
      console.error("Failed to export session:", error);
    }
  };

  const filteredSessions = sessions.filter(session =>
    session.lastMessage.toLowerCase().includes(searchTerm.toLowerCase()) ||
    session.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  if (loading) {
    return (
      <div className="p-8 space-y-4">
        {[1, 2, 3].map(i => (
          <div key={i} className="animate-pulse">
            <div className="h-20 bg-gray-200 rounded-lg"></div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="flex h-[600px]">
      {/* Sessions List */}
      <div className="w-1/3 border-r border-gray-200 p-4">
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Search conversations..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Button variant="outline" size="icon">
              <Filter className="w-4 h-4" />
            </Button>
          </div>

          <ScrollArea className="h-[500px]">
            <div className="space-y-2">
              {filteredSessions.map((session) => (
                <Card 
                  key={session._id}
                  className={`cursor-pointer transition-all hover:shadow-md ${
                    selectedSession === session._id ? 'ring-2 ring-blue-500 bg-blue-50' : ''
                  }`}
                  onClick={() => fetchSessionMessages(session._id)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <MessageSquare className="w-4 h-4 text-blue-500" />
                        <span className="text-sm font-medium">
                          {format(new Date(session.startTime), 'MMM dd, yyyy')}
                        </span>
                      </div>
                      <Badge variant={session.resolved ? "default" : "secondary"}>
                        {session.resolved ? "Resolved" : "Active"}
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-600 line-clamp-2 mb-2">
                      {session.lastMessage}
                    </p>
                    <div className="flex items-center justify-between text-xs text-gray-500">
                      <span>{session.messageCount} messages</span>
                      <span>{format(new Date(session.startTime), 'HH:mm')}</span>
                    </div>
                    {session.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {session.tags.slice(0, 2).map((tag, index) => (
                          <Badge key={index} variant="outline" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                        {session.tags.length > 2 && (
                          <Badge variant="outline" className="text-xs">
                            +{session.tags.length - 2}
                          </Badge>
                        )}
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </ScrollArea>
        </div>
      </div>

      {/* Messages View */}
      <div className="flex-1 p-4">
        {selectedSession ? (
          <div className="h-full flex flex-col">
            <div className="flex items-center justify-between mb-4 pb-4 border-b">
              <h3 className="text-lg font-semibold">Conversation Details</h3>
              <div className="flex gap-2">
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => exportSession(selectedSession)}
                >
                  <Download className="w-4 h-4 mr-2" />
                  Export
                </Button>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => deleteSession(selectedSession)}
                  className="text-red-600 hover:text-red-700"
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete
                </Button>
              </div>
            </div>

            <ScrollArea className="flex-1">
              {loadingMessages ? (
                <div className="space-y-4">
                  {[1, 2, 3].map(i => (
                    <div key={i} className="animate-pulse flex gap-3">
                      <div className="w-8 h-8 bg-gray-200 rounded-full"></div>
                      <div className="flex-1">
                        <div className="h-4 bg-gray-200 rounded w-1/4 mb-2"></div>
                        <div className="h-16 bg-gray-200 rounded"></div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-4">
                  {sessionMessages.map((message) => (
                    <div key={message._id} className="flex gap-3">
                      <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center">
                        {message.messageType === 'creator' ? (
                          <User className="w-4 h-4 text-blue-500" />
                        ) : (
                          <Bot className="w-4 h-4 text-green-500" />
                        )}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-sm font-medium">
                            {message.messageType === 'creator' ? 'You' : 'AI Assistant'}
                          </span>
                          <span className="text-xs text-gray-500">
                            {format(new Date(message.timestamp), 'HH:mm')}
                          </span>
                        </div>
                        <div className="bg-gray-50 rounded-lg p-3">
                          <p className="text-sm">{message.message}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </ScrollArea>
          </div>
        ) : (
          <div className="h-full flex items-center justify-center">
            <div className="text-center">
              <MessageSquare className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-600 mb-2">Select a Conversation</h3>
              <p className="text-gray-500">Choose a chat session from the left to view its messages</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}