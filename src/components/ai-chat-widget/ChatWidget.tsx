"use client";
import React, { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  MessageSquare, 
  X, 
  Send, 
  Bot, 
  Minimize2, 
  Maximize2,
  Paperclip,
  Mic,
  Settings,
  Star,
  TrendingUp,
  BarChart3,
  Calendar,
  Shield,
  Globe,
  Zap
} from "lucide-react";
import { cn } from "@/lib/utils";

interface Message {
  id: string;
  type: 'user' | 'bot';
  content: string;
  timestamp: Date;
  metadata?: {
    intent?: string;
    confidence?: number;
    actions?: string[];
    attachments?: string[];
  };
}

interface ChatWidgetProps {
  isOpen: boolean;
  onToggle: () => void;
  user: any;
}

const TypingIndicator = () => (
  <div className="flex items-center space-x-2 p-3">
    <div className="w-8 h-8 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center">
      <Bot className="w-4 h-4 text-white" />
    </div>
    <div className="bg-gray-700 rounded-2xl px-3 py-2">
      <div className="flex items-center space-x-1">
        <span className="h-1.5 w-1.5 bg-green-400 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
        <span className="h-1.5 w-1.5 bg-green-400 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
        <span className="h-1.5 w-1.5 bg-green-400 rounded-full animate-bounce"></span>
      </div>
    </div>
  </div>
);

const QuickActions = ({ onActionClick }) => (
  <div className="p-3 border-t border-gray-700">
    <div className="grid grid-cols-2 gap-2">
      <Button 
        variant="outline" 
        size="sm" 
        onClick={() => onActionClick("analytics")}
        className="text-xs border-gray-600 text-gray-300 hover:bg-gray-700"
      >
        <BarChart3 className="w-3 h-3 mr-1" />
        Analytics
      </Button>
      <Button 
        variant="outline" 
        size="sm" 
        onClick={() => onActionClick("trends")}
        className="text-xs border-gray-600 text-gray-300 hover:bg-gray-700"
      >
        <TrendingUp className="w-3 h-3 mr-1" />
        Trends
      </Button>
      <Button 
        variant="outline" 
        size="sm" 
        onClick={() => onActionClick("calendar")}
        className="text-xs border-gray-600 text-gray-300 hover:bg-gray-700"
      >
        <Calendar className="w-3 h-3 mr-1" />
        Schedule
      </Button>
      <Button 
        variant="outline" 
        size="sm" 
        onClick={() => onActionClick("protection")}
        className="text-xs border-gray-600 text-gray-300 hover:bg-gray-700"
      >
        <Shield className="w-3 h-3 mr-1" />
        Protection
      </Button>
    </div>
  </div>
);

const MessageBubble = ({ message, isUser }) => (
  <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-4`}>
    <div className={`max-w-[80%] ${isUser ? 'order-2' : 'order-1'}`}>
      {!isUser && (
        <div className="w-8 h-8 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center mb-1">
          <Bot className="w-4 h-4 text-white" />
        </div>
      )}
      <div className={`rounded-2xl px-4 py-2 ${
        isUser 
          ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white' 
          : 'bg-gray-700 text-gray-100 border border-gray-600'
      }`}>
        <p className="text-sm">{message.content}</p>
        {message.metadata?.actions && (
          <div className="flex flex-wrap gap-1 mt-2">
            {message.metadata.actions.map((action, index) => (
              <Badge key={index} variant="secondary" className="text-xs">
                {action}
              </Badge>
            ))}
          </div>
        )}
      </div>
      <div className="text-xs text-gray-500 mt-1 px-2">
        {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
      </div>
    </div>
  </div>
);

export default function ChatWidget({ isOpen, onToggle, user }: ChatWidgetProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen && messages.length === 0) {
      // Welcome message
      const welcomeMessage: Message = {
        id: '1',
        type: 'bot',
        content: `Hi ${user?.name?.split(' ')[0]}! 👋 I'm ERA, your AI Account Manager. I can help you with analytics, content strategy, copyright protection, and much more. What would you like to know?`,
        timestamp: new Date(),
        metadata: {
          intent: 'welcome',
          actions: ['Analytics', 'Content Tips', 'Protection Status']
        }
      };
      setMessages([welcomeMessage]);
    }
  }, [isOpen, user]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleSendMessage = async () => {
    if (!input.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      content: input,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput("");
    setIsTyping(true);
    setIsLoading(true);

    try {
      const response = await fetch('/api/ai-chat-widget/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('creator_jwt')}`
        },
        body: JSON.stringify({ 
          message: input,
          context: {
            userId: user?.id,
            userName: user?.name,
            userPlan: user?.plan,
            previousMessages: messages.slice(-5) // Last 5 messages for context
          }
        })
      });

      if (response.ok) {
        const data = await response.json();
        const botMessage: Message = {
          id: (Date.now() + 1).toString(),
          type: 'bot',
          content: data.response,
          timestamp: new Date(),
          metadata: data.metadata
        };
        setMessages(prev => [...prev, botMessage]);
      } else {
        throw new Error('Failed to get response');
      }
    } catch (error) {
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: 'bot',
        content: "I'm experiencing some technical difficulties. Please try again in a moment.",
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsTyping(false);
      setIsLoading(false);
    }
  };

  const handleQuickAction = (action: string) => {
    const actionMessages = {
      analytics: "Show me my latest analytics and performance insights",
      trends: "What are the current trending topics in my niche?",
      calendar: "Help me plan my content calendar for this week",
      protection: "Check my copyright protection status"
    };
    
    setInput(actionMessages[action] || action);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  if (!isOpen) return null;

  return (
    <Card className={cn(
      "fixed bottom-20 right-6 w-96 h-[600px] bg-gray-800/95 backdrop-blur-sm border border-gray-700 shadow-2xl transition-all duration-300 z-50",
      isMinimized && "h-16"
    )}>
      {/* Header */}
      <CardHeader className="flex flex-row items-center justify-between p-4 border-b border-gray-700 bg-gradient-to-r from-blue-600/20 to-purple-600/20">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center">
            <Bot className="w-5 h-5 text-white" />
          </div>
          <div>
            <CardTitle className="text-sm text-white">ERA - AI Manager</CardTitle>
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
              <span className="text-xs text-gray-300">Online</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsMinimized(!isMinimized)}
            className="h-8 w-8 text-gray-400 hover:text-white hover:bg-gray-700"
          >
            {isMinimized ? <Maximize2 className="w-4 h-4" /> : <Minimize2 className="w-4 h-4" />}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={onToggle}
            className="h-8 w-8 text-gray-400 hover:text-white hover:bg-gray-700"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
      </CardHeader>

      {!isMinimized && (
        <>
          {/* Messages */}
          <CardContent className="p-0 flex-1">
            <ScrollArea className="h-[400px] p-4">
              {messages.map((message) => (
                <MessageBubble
                  key={message.id}
                  message={message}
                  isUser={message.type === 'user'}
                />
              ))}
              {isTyping && <TypingIndicator />}
              <div ref={messagesEndRef} />
            </ScrollArea>
          </CardContent>

          {/* Quick Actions */}
          <QuickActions onActionClick={handleQuickAction} />

          {/* Input */}
          <div className="p-4 border-t border-gray-700">
            <div className="flex items-center gap-2 bg-gray-700/50 rounded-2xl p-2 border border-gray-600">
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Ask ERA anything..."
                className="flex-1 bg-transparent border-0 focus:ring-0 text-white placeholder:text-gray-400"
                disabled={isLoading}
              />
              <div className="flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-gray-400 hover:text-white hover:bg-gray-600"
                >
                  <Paperclip className="w-4 h-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-gray-400 hover:text-white hover:bg-gray-600"
                >
                  <Mic className="w-4 h-4" />
                </Button>
                <Button
                  onClick={handleSendMessage}
                  disabled={!input.trim() || isLoading}
                  size="icon"
                  className="h-8 w-8 bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600"
                >
                  {isLoading ? (
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                </Button>
              </div>
            </div>
          </div>
        </>
      )}
    </Card>
  );
}