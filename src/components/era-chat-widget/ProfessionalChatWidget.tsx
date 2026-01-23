'use client';

import React, { useState, useRef, useEffect } from 'react';
import {
  Send, Volume2, VolumeX, FileText, Minimize2, Maximize2, X, MessageSquare,
  Users, AlertCircle, CheckCircle, Clock, Zap, Copy, ThumbsUp, ThumbsDown,
  MoreHorizontal, Sparkles, Brain, Bot
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { ChatMessage } from '@/services/eraAIManager';

interface ChatWidgetProps {
  user: {
    id: string;
    name: string;
    email: string;
    preferences?: {
      language: 'en' | 'hi' | 'mixed';
      notification_frequency: 'real-time' | 'hourly' | 'daily';
      automation_level: 'basic' | 'advanced' | 'expert';
    };
  };
}

interface QuickAction {
  id: string;
  label: string;
  icon: React.ReactNode;
  action: string;
}

export default function ProfessionalChatWidget({ user }: ChatWidgetProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [isInitializing, setIsInitializing] = useState(true);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Initial dummy loading simulation
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsInitializing(false);
    }, 2000);
    return () => clearTimeout(timer);
  }, []);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const quickActions: QuickAction[] = [
    { id: 'analytics', label: 'Show Analytics', icon: <Zap className="w-4 h-4" />, action: 'Show me my analytics overview' },
    { id: 'content', label: 'Content Ideas', icon: <Brain className="w-4 h-4" />, action: 'Give me content ideas for this week' },
    { id: 'trends', label: 'Trending Topics', icon: <Sparkles className="w-4 h-4" />, action: 'What are the trending topics in my niche?' }
  ];

  // Removed userContext - we'll pass data via API

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (isOpen && unreadCount > 0) {
      setUnreadCount(0);
    }
  }, [isOpen]);

  useEffect(() => {
    if (messages.length === 0) {
      const welcomeMessage: ChatMessage = {
        id: 'welcome',
        role: 'assistant',
        content: `Hi ${user.name}! I'm ERA, your dedicated AI account manager. I'm here to help you with analytics, content planning, policy questions, and everything else related to your creator journey. How can I assist you today?`,
        timestamp: new Date(),
        type: 'text'
      };
      setMessages([welcomeMessage]);
      setSuggestions(['Show my analytics', 'Plan content strategy', 'Check account health', 'Get recommendations']);
    }
  }, [user.name]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendMessage = async (message?: string) => {
    const messageText = message || inputValue.trim();
    if (!messageText || isLoading) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: messageText,
      timestamp: new Date(),
      type: 'text'
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);
    setIsTyping(true);

    try {
      // Call API route instead of direct service call
      const token = localStorage.getItem('creator_jwt');
      const response = await fetch('/api/ai-chat-widget/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          message: messageText,
          userId: user.id,
          userName: user.name,
          userEmail: user.email,
          preferences: user.preferences || {
            language: 'en',
            notification_frequency: 'real-time',
            automation_level: 'basic'
          }
        })
      });

      if (!response.ok) {
        throw new Error('Failed to get AI response');
      }

      const data = await response.json();
      
      setTimeout(() => {
        const assistantMessage: ChatMessage = {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: data.response,
          timestamp: new Date(),
          type: 'text'
        };

        setMessages(prev => [...prev, assistantMessage]);
        setSuggestions(data.suggestions || []);
        setIsTyping(false);
        
        if (!isOpen) {
          setUnreadCount(prev => prev + 1);
        }
      }, 1000); // Simulate typing delay

    } catch (error) {
      console.error('Error sending message:', error);
      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: 'I apologize, but I encountered an error. Please try again or contact support if the issue persists.',
        timestamp: new Date(),
        type: 'text'
      };
      setMessages(prev => [...prev, errorMessage]);
      setIsTyping(false);
    } finally {
      setIsLoading(false);
    }
  };

  const handleVoiceToggle = async () => {
    if (isListening) {
      // Stop recording
      if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
        mediaRecorderRef.current.stop();
      }
      setIsListening(false);
    } else {
      // Start recording
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const mediaRecorder = new MediaRecorder(stream);
        mediaRecorderRef.current = mediaRecorder;
        audioChunksRef.current = [];

        mediaRecorder.ondataavailable = (event) => {
          audioChunksRef.current.push(event.data);
        };

        mediaRecorder.onstop = async () => {
          const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
          
          // Process voice command via API
          setIsLoading(true);
          try {
            const formData = new FormData();
            formData.append('audio', audioBlob, 'voice.wav');
            formData.append('userId', user.id);
            formData.append('userName', user.name);
            formData.append('userEmail', user.email);
            
            const token = localStorage.getItem('creator_jwt');
            const response = await fetch('/api/ai-chat-widget/voice', {
              method: 'POST',
              headers: {
                'Authorization': `Bearer ${token}`
              },
              body: formData
            });

            if (!response.ok) {
              throw new Error('Failed to process voice command');
            }

            const result = await response.json();
            
            const userMessage: ChatMessage = {
              id: Date.now().toString(),
              role: 'user',
              content: result.transcript,
              timestamp: new Date(),
              type: 'voice'
            };

            const assistantMessage: ChatMessage = {
              id: (Date.now() + 1).toString(),
              role: 'assistant',
              content: result.response,
              timestamp: new Date(),
              type: 'text'
            };

            setMessages(prev => [...prev, userMessage, assistantMessage]);
            setSuggestions(result.suggestions || []);
          } catch (error) {
            console.error('Error processing voice command:', error);
          } finally {
            setIsLoading(false);
          }

          // Clean up
          stream.getTracks().forEach(track => track.stop());
        };

        mediaRecorder.start();
        setIsListening(true);
      } catch (error) {
        console.error('Error accessing microphone:', error);
        alert('Unable to access microphone. Please check your permissions.');
      }
    }
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsLoading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('userId', user.id);
      formData.append('userName', user.name);
      formData.append('userEmail', user.email);
      
      const token = localStorage.getItem('creator_jwt');
      const response = await fetch('/api/ai-chat-widget/file-analysis', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });

      if (!response.ok) {
        throw new Error('Failed to analyze file');
      }

      const analysis = await response.json();
      
      const userMessage: ChatMessage = {
        id: Date.now().toString(),
        role: 'user',
        content: `Uploaded file: ${file.name}`,
        timestamp: new Date(),
        type: 'file',
        metadata: { fileName: file.name, fileType: file.type }
      };

      const assistantMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: `${analysis.analysis}\n\nKey insights:\n${analysis.insights.map((insight: string) => `• ${insight}`).join('\n')}\n\nRecommendations:\n${analysis.recommendations.map((rec: string) => `• ${rec}`).join('\n')}`,
        timestamp: new Date(),
        type: 'text'
      };

      setMessages(prev => [...prev, userMessage, assistantMessage]);
    } catch (error) {
      console.error('Error analyzing file:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickAction = (action: QuickAction) => {
    handleSendMessage(action.action);
  };

  const handleEditMessage = (message: ChatMessage) => {
    // Only allow editing user messages
    if (message.role !== 'user') return;
    
    // Set the input value to the message content for editing
    setInputValue(message.content);
    
    // Remove the message from the chat
    setMessages(prev => prev.filter(m => m.id !== message.id));
  };

  const handleFeedback = (message: ChatMessage) => {
    // Only allow feedback for assistant messages
    if (message.role !== 'assistant') return;
    
    // Add feedback to the message
    const updatedMessages = messages.map(m => {
      if (m.id === message.id) {
        return {
          ...m,
          feedback: true
        };
      }
      return m;
    });
    
    setMessages(updatedMessages);
    
    // Send feedback to the server
    // Send feedback via API (optional - can be implemented later)
    // For now, just log it
    console.log('Feedback sent for message:', message.id);
    
    // Show confirmation
    alert('Thank you for your feedback!');
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: false 
    });
  };

  if (!isOpen) {
    return (
      <TooltipProvider>
        <div className="fixed bottom-6 right-6 z-50">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                onClick={() => setIsOpen(true)}
                className="w-16 h-16 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-xl transition-all duration-300 hover:scale-110 relative border-2 border-white/20"
              >
                <Bot className="w-8 h-8" />
                {unreadCount > 0 && (
                  <>
                    <Badge className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-destructive text-destructive-foreground text-xs font-bold flex items-center justify-center animate-bounce">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </Badge>
                    <div className="absolute inset-0 rounded-full bg-primary/30 animate-ping" />
                  </>
                )}
              </Button>
            </TooltipTrigger>
            <TooltipContent side="left">
              <p>Chat with ERA - Your AI Account Manager</p>
            </TooltipContent>
          </Tooltip>
        </div>
      </TooltipProvider>
    );
  }

  return (
    <>
      {/* Backdrop */}
      {isOpen && !isMinimized && (
        <div 
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 transition-opacity duration-300"
          onClick={() => setIsOpen(false)}
        />
      )}
      
      {/* Chat Window */}
      <div className={`fixed z-50 transition-all duration-500 ease-in-out ${
        isMinimized 
          ? 'bottom-6 right-6 w-16 h-16 rounded-full' 
          : 'top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[90vw] md:w-[1000px] lg:w-[1400px] h-[120vh] md:h-[1200px] max-w-[95vw] max-h-[95vh]'
      }`}>
        <div className={`bg-card border border-border ${isMinimized ? 'rounded-full' : 'rounded-3xl'} shadow-[0_8px_40px_rgba(0,0,0,0.25)] flex flex-col h-full overflow-hidden`}>
          {/* Header */}
          <div className={`flex items-center justify-between ${isMinimized ? 'p-3' : 'p-4'} ${!isMinimized && 'border-b border-border'} bg-gradient-to-r from-primary/10 to-card rounded-t-3xl shadow-md`}>
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center shadow-lg">
                <Bot className="w-7 h-7 text-primary-foreground" />
              </div>
              <div>
                <h3 className="font-extrabold text-xl text-card-foreground">ERA Assistant</h3>
                <div className="flex items-center space-x-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-green-500 animate-pulse" />
                  <span className="text-sm text-muted-foreground font-sm">Online</span>
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsMinimized(!isMinimized)}
                className="w-10 h-10 p-0 rounded-full hover:bg-primary/10"
              >
                {isMinimized ? <Maximize2 className="w-5 h-5" /> : <Minimize2 className="w-5 h-5" />}
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsOpen(false)}
                className="w-10 h-10 p-0 rounded-full hover:bg-destructive/10"
              >
                <X className="w-5 h-5" />
              </Button>
            </div>
          </div>

          {!isMinimized && (
            <>
              {/* Messages */}
              <ScrollArea className="flex-1 pb-5 pt-4 px-2 overflow-y-auto">
                <div className="space-y-5">
                  {isInitializing ? (
                     <div className="space-y-4 p-4">
                       {[1, 2, 3].map((i) => (
                         <div key={i} className={`flex ${i % 2 === 0 ? 'justify-end' : 'justify-start'}`}>
                           <div className={`flex items-start space-x-3 max-w-[75%] ${i % 2 === 0 ? 'flex-row-reverse space-x-reverse' : ''}`}>
                             <div className="w-10 h-10 rounded-full bg-muted/50 animate-pulse" />
                             <div className="h-12 w-48 bg-muted/50 rounded-xl animate-pulse" />
                           </div>
                         </div>
                       ))}
                     </div>
                  ) : (
                    <>
                      {messages.map((message) => (
                        <div
                          key={message.id}
                          className={`flex mb-1 ${message.role === 'user' ? 'justify-end' : 'justify-start'} group relative`}
                        >
                          <div className={`flex items-start space-x-3 max-w-[75%] ${
                            message.role === 'user' ? 'flex-row-reverse space-x-reverse' : ''
                          }`}>
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 shadow-sm ${
                              message.role === 'user' 
                                ? ' text-primary-foreground' 
                                : 'bg-secondary text-secondary-foreground'
                            }`}>
                              {message.role === 'user' 
                                ? <Users className="w-5 h-2" />
                                : <Bot className="w-5 h-2" />}
                            </div>
                            <div className={`rounded-xl px-2 py-1 shadow-md relative ${
                              message.role === 'user'
                                ? 'bg-green-200 text-white'
                                : 'bg-green border border-gray-800 text-black-800'
                            }`}>
                              <p className="text-base whitespace-pre-wrap leading-relaxed">{message.content}</p>
                              <div className="flex items-center justify-between mt-1 text-sm opacity-70">
                                <span>{formatTime(message.timestamp)}</span>
                                {message.type === 'voice' && (
                                  <Volume2 className="w-4 h-4" />
                                )}
                                {message.type === 'file' && (
                                  <FileText className="w-4 h-4" />
                                )}
                              </div>
                              
                              {/* Message Actions on Hover */}
                              <div className="absolute -top-3 right-2 opacity-0 group-hover:opacity-100 transition-opacity flex space-x-1 bg-card shadow-md rounded-md p-1">
                                <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => handleEditMessage(message)}>
                                  <MoreHorizontal className="h-3.5 w-3.5" />
                                </Button>
                                <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => navigator.clipboard.writeText(message.content)}>
                                  <Copy className="h-2 w-2.5" />
                                </Button>
                                <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => handleFeedback(message)}>
                                  <ThumbsUp className="h-3.5 w-3.5" />
                                </Button>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </>
                  )}
                  
                  {isTyping && (
                    <div className="flex justify-start">
                      <div className="flex items-start space-x-3">
                        <div className="w-10 h-10 rounded-full bg-secondary text-secondary-foreground flex items-center justify-center shadow-sm">
                          <Bot className="w-5 h-5" />
                        </div>
                        <div className="bg-secondary/70 text-secondary-foreground rounded-2xl p-3 shadow-md max-w-[250px]">
                          <div className="flex space-x-1 justify-center items-center h-6">
                            <div className="w-3 h-3 rounded-full bg-green-500 animate-bounce" />
                            <div className="w-3 h-3 rounded-full bg-green-500 animate-bounce" style={{animationDelay: '0.2s'}} />
                            <div className="w-3 h-3 rounded-full bg-green-500 animate-bounce" style={{animationDelay: '0.4s'}} />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>
              </ScrollArea>

              {/* Suggestions */}
              {suggestions.length > 0 && (
                <div className="px-3 py-2 border-t border-border bg-card">
                  <div className="flex flex-wrap gap-2 justify-around">
                    {suggestions.map((suggestion, index) => (
                      <Button
                        key={index}
                        variant="outline"
                        size="sm"
                        onClick={() => handleSendMessage(suggestion)}
                        className="text-sm h-8 rounded-full px-4 bg-muted/50 hover:bg-muted/80 shadow-sm transition-colors"
                      >
                        {suggestion}
                      </Button>
                    ))}
                  </div>
                </div>
              )}

              {/* Input */}
              <div className="p-4 border-t border-border bg-card">
                <div className="flex items-center space-x-2 bg-background rounded-full border border-gray-300 shadow-inner p-2 h-14">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => fileInputRef.current?.click()}
                    className="w-10 h-10 p-0 rounded-full text-muted-foreground hover:bg-primary/10 transition-colors"
                    disabled={isLoading}
                  >
                    <FileText className="w-5 h-5" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={handleVoiceToggle}
                    className={`w-10 h-10 p-0 rounded-full text-muted-foreground hover:bg-primary/10 transition-colors ${isListening ? 'bg-destructive/10 text-destructive animate-pulse' : ''}`}
                    disabled={isLoading}
                  >
                    {isListening ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
                  </Button>
                  <Input
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                    placeholder="Ask ERA anything..."
                    disabled={isLoading}
                    className="flex-1 border-0 bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0 text-sm h-15 px-4 placeholder-gray-400"
                  />
                  <Button
                    onClick={() => handleSendMessage()}
                    disabled={isLoading || !inputValue.trim()}
                    size="icon"
                    className="w-10 h-10 p-2 rounded-full bg-blue-600 hover:bg-blue-700 text-white shadow-lg transition-transform hover:scale-105"
                  >
                    {isLoading ? (
                      <div className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <Send className="w-5 h-5 text-white" />
                    )}
                  </Button>
                </div>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                onChange={handleFileUpload}
                className="hidden"
                accept=".pdf,.doc,.docx,.txt,.jpg,.jpeg,.png,.gif"
              />
            </>
          )}
        </div>
      </div>
    </>
  );
}