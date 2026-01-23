"use client";
import React, { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  MessageSquare, 
  X, 
  Send, 
  Bot, 
  BarChart3,
  TrendingUp,
  Calendar,
  Shield,
  CheckCircle,
  Clock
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
    suggestions?: string[];
    responseTime?: number;
    testMode?: boolean;
  };
}

export default function TestChatWidget({ className }: { className?: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen && messages.length === 0) {
      // Welcome message
      const welcomeMessage: Message = {
        id: '1',
        type: 'bot',
        content: `Hello! 👋

I'm ERA, your AI Account Manager Test Interface. This is a test version to check functionality.

I can help you with:
📊 Analytics & Performance Insights
💰 Revenue & Earnings Analysis  
🎯 Content Strategy & Planning
🛡️ Copyright Protection
⚙️ Account Management

Try asking me something!`,
        timestamp: new Date(),
        metadata: {
          intent: 'welcome',
          actions: ['Test Analytics', 'Test Earnings', 'Test Strategy'],
          testMode: true
        }
      };
      setMessages([welcomeMessage]);
    }
  }, [isOpen]);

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
    const currentInput = input;
    setInput("");
    setIsTyping(true);
    setIsLoading(true);

    try {
      const response = await fetch('/api/ai-chat-widget/test-chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ 
          message: currentInput,
          context: {
            userName: 'Test User',
            userPlan: 'premium'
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
        content: "I'm experiencing some technical difficulties in test mode. Please check the console for errors and try again.",
        timestamp: new Date(),
        metadata: {
          intent: 'error',
          actions: ['Try Again', 'Check Console'],
          suggestions: ['Test with: "Show me analytics"'],
          testMode: true
        }
      };
      setMessages(prev => [...prev, errorMessage]);
      console.error('Test Chat Error:', error);
    } finally {
      setIsTyping(false);
      setIsLoading(false);
    }
  };

  const handleQuickTest = (testQuery: string) => {
    setInput(testQuery);
    // Auto-send after setting input
    setTimeout(() => handleSendMessage(), 100);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const TypingIndicator = () => (
    <div className="flex items-center space-x-2 p-3">
      <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center">
        <Bot className="w-4 h-4 text-white" />
      </div>
      <div className="bg-gray-100 rounded-lg px-3 py-2 border">
        <div className="flex items-center space-x-1">
          <span className="h-1.5 w-1.5 bg-blue-500 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
          <span className="h-1.5 w-1.5 bg-blue-500 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
          <span className="h-1.5 w-1.5 bg-blue-500 rounded-full animate-bounce"></span>
        </div>
      </div>
    </div>
  );

  const MessageBubble = ({ message, isUser }: { message: Message; isUser: boolean }) => (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-3`}>
      <div className={`max-w-[85%] ${isUser ? 'order-2' : 'order-1'}`}>
        {!isUser && (
          <div className="flex items-center mb-1">
            <div className="w-6 h-6 rounded-full bg-blue-600 flex items-center justify-center mr-2">
              <Bot className="w-3 h-3 text-white" />
            </div>
            <span className="text-xs font-medium text-gray-600">
              ERA Assistant {message.metadata?.testMode ? '(Test Mode)' : ''}
            </span>
          </div>
        )}
        <div className={`rounded-lg px-3 py-2 ${
          isUser 
            ? 'bg-blue-600 text-white ml-auto' 
            : 'bg-gray-100 text-gray-800 border border-gray-200'
        }`}>
          <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.content}</p>
          {message.metadata?.actions && message.metadata.actions.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-2">
              {message.metadata.actions.slice(0, 3).map((action, index) => (
                <Badge key={index} variant="secondary" className="text-xs px-2 py-0.5 bg-blue-100 text-blue-700 hover:bg-blue-200">
                  {action}
                </Badge>
              ))}
            </div>
          )}
        </div>
        <div className="flex items-center justify-between text-xs text-gray-500 mt-1 px-1">
          <span>{message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
          {message.metadata?.responseTime && (
            <span className="flex items-center">
              <Clock className="w-3 h-3 mr-1" />
              {message.metadata.responseTime}ms
            </span>
          )}
          {message.metadata?.testMode && (
            <span className="bg-yellow-100 text-yellow-800 px-1 rounded text-xs">TEST</span>
          )}
        </div>
      </div>
    </div>
  );

  // If chat is closed, show test button
  if (!isOpen) {
    return (
      <div className={cn("inline-flex", className)}>
        <Button
          onClick={() => setIsOpen(true)}
          className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg shadow-lg"
        >
          <MessageSquare className="w-4 h-4 mr-2" />
          Test ERA AI
        </Button>
      </div>
    );
  }

  return (
    <Card className={cn(
      "w-96 bg-white border border-gray-200 shadow-2xl",
      "h-[600px]",
      className
    )}>
      {/* Header */}
      <CardHeader className="flex flex-row items-center justify-between p-4 border-b bg-gradient-to-r from-orange-50 to-yellow-50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-orange-500 flex items-center justify-center">
            <Bot className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-gray-900">ERA AI Test</h3>
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 bg-orange-400 rounded-full animate-pulse"></div>
              <span className="text-xs text-gray-600">Test Mode Active</span>
            </div>
          </div>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setIsOpen(false)}
          className="h-8 w-8 text-gray-500 hover:text-gray-700 hover:bg-gray-100"
        >
          <X className="w-4 h-4" />
        </Button>
      </CardHeader>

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

      {/* Quick Test Actions */}
      <div className="p-3 border-t bg-orange-50">
        <div className="grid grid-cols-2 gap-2 mb-3">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => handleQuickTest("Show me my analytics")}
            className="text-xs h-8 bg-white border-orange-300 hover:bg-orange-50"
          >
            <BarChart3 className="w-3 h-3 mr-1 text-orange-600" />
            Test Analytics
          </Button>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => handleQuickTest("What are my earnings?")}
            className="text-xs h-8 bg-white border-orange-300 hover:bg-orange-50"
          >
            <TrendingUp className="w-3 h-3 mr-1 text-green-600" />
            Test Earnings
          </Button>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => handleQuickTest("Help with copyright protection")}
            className="text-xs h-8 bg-white border-orange-300 hover:bg-orange-50"
          >
            <Shield className="w-3 h-3 mr-1 text-blue-600" />
            Test Copyright
          </Button>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => handleQuickTest("Generate content calendar")}
            className="text-xs h-8 bg-white border-orange-300 hover:bg-orange-50"
          >
            <Calendar className="w-3 h-3 mr-1 text-purple-600" />
            Test Strategy
          </Button>
        </div>
      </div>

      {/* Input */}
      <div className="p-4 border-t">
        <div className="flex items-center gap-2 bg-gray-50 rounded-lg p-2 border border-gray-200 focus-within:border-orange-300 focus-within:ring-1 focus-within:ring-orange-300">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Test ERA AI functionality..."
            className="flex-1 bg-transparent border-0 focus:ring-0 text-gray-900 placeholder:text-gray-500"
            disabled={isLoading}
          />
          <Button
            onClick={handleSendMessage}
            disabled={!input.trim() || isLoading}
            size="icon"
            className="h-8 w-8 bg-orange-500 hover:bg-orange-600 text-white"
          >
            {isLoading ? (
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
            ) : (
              <Send className="w-4 h-4" />
            )}
          </Button>
        </div>
        <div className="flex items-center justify-between mt-2 text-xs text-gray-500">
          <span>Press Enter to send test query</span>
          <div className="flex items-center gap-1">
            <CheckCircle className="w-3 h-3 text-orange-500" />
            <span>Test Mode</span>
          </div>
        </div>
      </div>
    </Card>
  );
}
