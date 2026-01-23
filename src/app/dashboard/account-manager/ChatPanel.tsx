
"use client";
import React, { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Send, Bot, Mic, Paperclip, Smile, CornerDownLeft, Sparkles, TrendingUp, Shield, BarChart3, DollarSign, Settings, Calendar, Star, Download, RefreshCw } from "lucide-react";
import { ChatBubble } from "@/components/ui/ChatBubble";
import { useDashboardData } from "@/app/dashboard/dashboard-context";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

// Enhanced ERA AI Components
const ERATypingIndicator = () => (
  <div className="flex items-center space-x-4 p-6 animate-fade-in">
    <div className="relative">
      <div className="w-14 h-14 rounded-full bg-gradient-to-br from-blue-500 via-purple-500 to-green-500 flex items-center justify-center shadow-xl animate-pulse border-2 border-white/20">
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center">
          <span className="text-white font-bold text-sm">ERA</span>
        </div>
      </div>
      <div className="absolute -top-1 -right-1 w-5 h-5 bg-green-500 rounded-full border-2 border-white animate-ping shadow-lg"></div>
      <div className="absolute -bottom-1 -left-1 w-4 h-4 bg-blue-500 rounded-full border border-white animate-pulse shadow-md"></div>
    </div>
    <div className="bg-gradient-to-r from-gray-800/95 to-gray-700/95 rounded-2xl px-6 py-4 border border-blue-500/30 backdrop-blur-sm shadow-xl max-w-xs">
      <div className="flex items-center space-x-2 mb-2">
        <Sparkles className="w-4 h-4 text-blue-400 animate-pulse" />
        <span className="text-sm text-blue-300 font-medium">ERA is analyzing...</span>
      </div>
      <div className="flex items-center space-x-2">
        <span className="text-xs text-gray-400">Processing your request</span>
        <div className="flex space-x-1">
          <span className="h-2 w-2 bg-gradient-to-r from-blue-400 to-purple-400 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
          <span className="h-2 w-2 bg-gradient-to-r from-purple-400 to-green-400 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
          <span className="h-2 w-2 bg-gradient-to-r from-green-400 to-blue-400 rounded-full animate-bounce"></span>
        </div>
      </div>
    </div>
  </div>
);

// Enhanced Chat Bubble for ERA responses
const ERAChatBubble = ({ message, timestamp, actions = [], suggestions = [], analytics = null }) => {
  const [showActions, setShowActions] = useState(false);
  
  return (
    <div className="flex items-start space-x-4 p-4">
      <div className="relative flex-shrink-0">
        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg border-2 border-white/10">
          <span className="text-white font-bold text-sm">ERA</span>
        </div>
        <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full border border-white shadow-sm"></div>
      </div>
      
      <div className="flex-1 space-y-3">
        <div className="bg-gradient-to-r from-gray-800/90 to-gray-700/90 border border-gray-600/50 rounded-2xl p-4 shadow-lg backdrop-blur-sm">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center space-x-2">
              <Badge variant="outline" className="text-xs bg-blue-500/20 text-blue-300 border-blue-500/30">
                <Sparkles className="w-3 h-3 mr-1" />
                ERA Assistant
              </Badge>
              <span className="text-xs text-gray-400">{timestamp}</span>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowActions(!showActions)}
              className="h-6 px-2 text-xs text-gray-400 hover:text-white"
            >
              Actions
            </Button>
          </div>
          
          <div className="text-white text-sm leading-relaxed whitespace-pre-line">
            {message}
          </div>
          
          {analytics && (
            <div className="mt-4 p-3 bg-blue-500/10 border border-blue-500/20 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-sm font-medium text-blue-300 flex items-center">
                  <BarChart3 className="w-4 h-4 mr-2" />
                  Quick Analytics
                </h4>
              </div>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="bg-gray-800/50 p-2 rounded">
                  <div className="text-gray-400">Views</div>
                  <div className="text-white font-medium">{analytics.views?.toLocaleString()}</div>
                </div>
                <div className="bg-gray-800/50 p-2 rounded">
                  <div className="text-gray-400">Engagement</div>
                  <div className="text-white font-medium">{analytics.engagement}%</div>
                </div>
              </div>
            </div>
          )}
          
          {showActions && actions.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {actions.map((action, index) => (
                <Button
                  key={index}
                  variant="outline"
                  size="sm"
                  className="text-xs h-7 px-3 bg-gray-700/50 border-gray-600 text-gray-300 hover:bg-gray-600 hover:text-white"
                >
                  {action}
                </Button>
              ))}
            </div>
          )}
          
          {suggestions.length > 0 && (
            <div className="mt-3 pt-3 border-t border-gray-600/30">
              <div className="text-xs text-gray-400 mb-2">💡 Suggestions:</div>
              <div className="space-y-1">
                {suggestions.slice(0, 2).map((suggestion, index) => (
                  <div key={index} className="text-xs text-gray-300 flex items-center">
                    <span className="w-1 h-1 bg-blue-400 rounded-full mr-2"></span>
                    {suggestion}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Smart Prompt Suggestions
const SmartPrompts = ({ onPromptClick, userContext = {} }) => {
  const prompts = [
    {
      icon: BarChart3,
      text: "Show me advanced analytics",
      category: "Analytics",
      color: "from-blue-500 to-cyan-500"
    },
    {
      icon: TrendingUp,
      text: "What's trending in my niche?",
      category: "Trends", 
      color: "from-green-500 to-emerald-500"
    },
    {
      icon: Shield,
      text: "Run a comprehensive content scan",
      category: "Protection",
      color: "from-purple-500 to-violet-500"
    },
    {
      icon: DollarSign,
      text: "How can I maximize my revenue?",
      category: "Monetization",
      color: "from-yellow-500 to-orange-500"
    },
    {
      icon: Calendar,
      text: "Create a content calendar for this week",
      category: "Planning",
      color: "from-pink-500 to-rose-500"
    },
    {
      icon: Settings,
      text: "Help me optimize my account settings",
      category: "Settings",
      color: "from-gray-500 to-slate-500"
    }
  ];

  return (
    <div className="p-4 space-y-3">
      <div className="flex items-center space-x-2 mb-3">
        <Star className="w-4 h-4 text-yellow-400" />
        <span className="text-sm text-gray-300 font-medium">Smart Suggestions</span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {prompts.slice(0, 6).map((prompt, index) => {
          const IconComponent = prompt.icon;
          return (
            <Button
              key={index}
              variant="outline"
              onClick={() => onPromptClick(prompt.text)}
              className="justify-start h-auto p-3 border-gray-600 text-gray-300 hover:bg-gray-700 hover:text-white hover:border-gray-500 transition-all duration-200"
            >
              <div className={`w-8 h-8 rounded-lg bg-gradient-to-r ${prompt.color} flex items-center justify-center mr-3`}>
                <IconComponent className="w-4 h-4 text-white" />
              </div>
              <div className="text-left flex-1">
                <div className="text-sm font-medium">{prompt.text}</div>
                <div className="text-xs text-gray-400">{prompt.category}</div>
              </div>
            </Button>
          );
        })}
      </div>
    </div>
  );
};

const SuggestedPrompts = ({ onPromptClick }) => (
    <div className="flex flex-wrap gap-2 p-4">
        <Button variant="outline" size="sm" onClick={() => onPromptClick("How do I connect my YouTube channel?")}>How do I connect my YouTube channel?</Button>
        <Button variant="outline" size="sm" onClick={() => onPromptClick("Run a scan on my latest video.")}>Run a scan on my latest video.</Button>
        <Button variant="outline" size="sm" onClick={() => onPromptClick("What's my current plan?")}>What's my current plan?</Button>
    </div>
);

export default function ChatPanel() {
  const { user } = useDashboardData();
  const [messages, setMessages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [attachedFiles, setAttachedFiles] = useState<File[]>([]);
  const [isRecording, setIsRecording] = useState(false);
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchChat = async () => {
    if (!loading) setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem("creator_jwt");
      const res = await fetch("/api/account-manager/chat", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Failed to load chat");
      const data = await res.json();
      setMessages(data.messages || []);
    } catch (err: any) {
      console.error("Chat fetch error:", err);
      setError(err.message || "Failed to load chat");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchChat();
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const handlePromptClick = (prompt: string) => {
    setInput(prompt);
  };

  // File attachment handler
  const handleFileAttachment = () => {
    fileInputRef.current?.click();
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    const validFiles = files.filter(file => {
      const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'text/plain', 'application/pdf'];
      const maxSize = 10 * 1024 * 1024; // 10MB
      return validTypes.includes(file.type) && file.size <= maxSize;
    });
    
    if (validFiles.length > 0) {
      setAttachedFiles(prev => [...prev, ...validFiles]);
      const fileNames = validFiles.map(f => f.name).join(', ');
      setInput(prev => prev + (prev ? ' ' : '') + `[Attached: ${fileNames}]`);
    }
  };

  // Voice recording handler
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      const chunks: BlobPart[] = [];
      
      recorder.ondataavailable = (event) => {
        chunks.push(event.data);
      };
      
      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'audio/wav' });
        setAudioBlob(blob);
        setInput(prev => prev + (prev ? ' ' : '') + '[Voice message recorded]');
        stream.getTracks().forEach(track => track.stop());
      };
      
      setMediaRecorder(recorder);
      recorder.start();
      setIsRecording(true);
      
      // Auto stop after 60 seconds
      setTimeout(() => {
        if (recorder.state === 'recording') {
          recorder.stop();
          setIsRecording(false);
        }
      }, 60000);
    } catch (error) {
      console.error('Error accessing microphone:', error);
      alert('Could not access microphone. Please check permissions.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorder && isRecording) {
      mediaRecorder.stop();
      setIsRecording(false);
    }
  };

  const handleVoiceInput = () => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  };

  const removeAttachedFile = (index: number) => {
    setAttachedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || sending) return;

    const messageText = input.trim();
    const userMessage = {
      _id: Date.now().toString(),
      messageType: 'creator',
      message: messageText,
      timestamp: new Date().toISOString(),
    };
    
    setMessages(prev => [...prev, userMessage]);
    setInput("");
    setSending(true);
    setIsTyping(true);

    try {
      const token = localStorage.getItem("creator_jwt");
      const res = await fetch("/api/account-manager/chat", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json", 
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify({ message: messageText }),
      });
      
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || "Failed to send message");
      }
      
      const data = await res.json();
      if (data.message) {
        setMessages(prev => [...prev, data.message]);
      }
    } catch (err: any) {
      console.error("Send message error:", err);
      setError(err.message || "Failed to send message");
      // Add error message to chat
      const errorMessage = {
        _id: (Date.now() + 1).toString(),
        messageType: 'bot',
        message: "I apologize, but I'm having trouble responding right now. Please try again in a moment.",
        timestamp: new Date().toISOString(),
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setSending(false);
      setIsTyping(false);
    }
  };

  return (
    <div className="flex flex-col h-[600px] bg-gradient-to-br from-gray-800 to-gray-900 dark:from-gray-900 dark:to-gray-950 border border-gray-700 dark:border-gray-600">
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {loading ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-400 mx-auto mb-4"></div>
              <p className="text-gray-300">Loading your conversation...</p>
            </div>
          </div>
        ) : error ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <div className="w-16 h-16 bg-red-500/20 border border-red-500/30 rounded-full flex items-center justify-center mx-auto mb-4">
                <Bot className="w-8 h-8 text-red-400" />
              </div>
              <p className="text-red-400 mb-4">{error}</p>
              <Button onClick={fetchChat} variant="outline" className="border-gray-600 text-gray-300 hover:bg-gray-700">
                Try Again
              </Button>
            </div>
          </div>
        ) : messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full max-w-4xl mx-auto">
            <div className="text-center mb-8">
              <div className="relative">
                <div className="w-24 h-24 bg-gradient-to-br from-blue-500 via-purple-500 to-green-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-2xl border-4 border-white/10">
                  <div className="w-18 h-18 bg-gradient-to-br from-blue-600 to-purple-600 rounded-full flex items-center justify-center">
                    <span className="text-white font-bold text-lg">ERA</span>
                  </div>
                </div>
                <div className="absolute top-0 right-1/3 w-6 h-6 bg-green-500 rounded-full border-2 border-white animate-pulse shadow-lg"></div>
                <div className="absolute bottom-2 left-1/3 w-4 h-4 bg-blue-500 rounded-full border border-white animate-bounce shadow-md"></div>
              </div>
              
              <div className="space-y-2 mb-6">
                <h2 className="text-3xl font-bold text-white flex items-center justify-center gap-2">
                  <Sparkles className="w-8 h-8 text-yellow-400 animate-pulse" />
                  Welcome, {user.name?.split(' ')[0]}!
                  <Sparkles className="w-8 h-8 text-yellow-400 animate-pulse" />
                </h2>
                <p className="text-xl text-blue-300 font-medium">I'm ERA - Your Enhanced Revenue Assistant</p>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                <Card className="bg-gradient-to-br from-blue-600/20 to-blue-800/20 border-blue-500/30">
                  <CardContent className="p-4 text-center">
                    <BarChart3 className="w-8 h-8 text-blue-400 mx-auto mb-2" />
                    <h3 className="text-white font-medium">Advanced Analytics</h3>
                    <p className="text-gray-300 text-sm">Deep insights & performance tracking</p>
                  </CardContent>
                </Card>
                <Card className="bg-gradient-to-br from-purple-600/20 to-purple-800/20 border-purple-500/30">
                  <CardContent className="p-4 text-center">
                    <Shield className="w-8 h-8 text-purple-400 mx-auto mb-2" />
                    <h3 className="text-white font-medium">AI Protection</h3>
                    <p className="text-gray-300 text-sm">Copyright scanning & legal guidance</p>
                  </CardContent>
                </Card>
                <Card className="bg-gradient-to-br from-green-600/20 to-green-800/20 border-green-500/30">
                  <CardContent className="p-4 text-center">
                    <TrendingUp className="w-8 h-8 text-green-400 mx-auto mb-2" />
                    <h3 className="text-white font-medium">Growth Strategy</h3>
                    <p className="text-gray-300 text-sm">Trends & content optimization</p>
                  </CardContent>
                </Card>
              </div>
            </div>
            
            <SmartPrompts onPromptClick={handlePromptClick} userContext={{ user }} />
          </div>
        ) : (
          <div className="space-y-4">
            {messages.map((msg) => {
              if (msg.messageType === 'creator') {
                // User message - keep existing bubble
                return (
                  <div key={msg._id} className="flex items-start space-x-4 p-4 justify-end">
                    <div className="flex-1 max-w-xs">
                      <div className="bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-2xl p-4 shadow-lg">
                        <div className="text-sm leading-relaxed">{msg.message}</div>
                        <div className="text-xs text-blue-100 mt-2 text-right">
                          {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </div>
                    </div>
                    <div className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center shadow-lg flex-shrink-0">
                      <span className="text-white font-bold text-sm">{user.name?.[0] || 'U'}</span>
                    </div>
                  </div>
                );
              } else {
                // ERA AI response - use enhanced bubble
                return (
                  <ERAChatBubble
                    key={msg._id}
                    message={msg.message}
                    timestamp={new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    actions={msg.actions || ['View Analytics', 'Content Ideas', 'Protection Status']}
                    suggestions={msg.suggestions || ['Need help with specific analytics?', 'Want to see trending topics?']}
                    analytics={msg.analytics}
                  />
                );
              }
            })}
            {isTyping && <ERATypingIndicator />}
            <div ref={chatEndRef} />
          </div>
        )}
      </div>
      
      <div className="p-6 bg-gradient-to-r from-gray-800/60 to-gray-900/60 border-t border-gray-700/50 backdrop-blur-sm">
        {/* Quick Actions Bar */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <div className="flex items-center space-x-1 bg-green-500/20 border border-green-500/30 rounded-full px-3 py-1">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
              <span className="text-xs text-green-300 font-medium">ERA Online</span>
            </div>
            <Badge variant="outline" className="text-xs bg-blue-500/10 text-blue-300 border-blue-500/30">
              <Sparkles className="w-3 h-3 mr-1" />
              Advanced AI
            </Badge>
          </div>
          
          <div className="flex items-center space-x-1">
            <Button 
              variant="ghost" 
              size="sm" 
              className="text-xs text-gray-400 hover:text-white hover:bg-gray-700/50"
            >
              <RefreshCw className="w-3 h-3 mr-1" />
              Reset
            </Button>
            <Button 
              variant="ghost" 
              size="sm" 
              className="text-xs text-gray-400 hover:text-white hover:bg-gray-700/50"
            >
              <Download className="w-3 h-3 mr-1" />
              Export
            </Button>
          </div>
        </div>

        <form onSubmit={sendMessage} className="space-y-3">
          {/* Main Input Area */}
          <div className="relative">
            <div className="flex items-end gap-3 bg-gradient-to-r from-gray-700/80 to-gray-800/80 rounded-2xl p-3 border border-gray-600/50 backdrop-blur-sm shadow-xl">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                  <span className="text-white font-bold text-xs">ERA</span>
                </div>
              </div>
              
              <div className="flex-1">
                <Input
                  type="text"
                  placeholder="Ask ERA about analytics, trends, protection, monetization, or anything else..."
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  disabled={sending}
                  className="bg-transparent border-0 focus:ring-0 text-base placeholder:text-gray-400 text-white p-0 h-auto min-h-[40px] resize-none"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      sendMessage(e);
                    }
                  }}
                />
              </div>
              
              <div className="flex items-center gap-1">
                {/* Hidden File Input */}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*,.pdf,.txt"
                  multiple
                  className="hidden"
                  onChange={handleFileSelect}
                />
                
                <Button 
                  type="button" 
                  variant="ghost" 
                  size="icon" 
                  onClick={handleFileAttachment}
                  className="rounded-lg text-gray-400 hover:bg-gray-600/50 hover:text-white w-8 h-8"
                  title="Attach File (Images, PDF, Text)"
                >
                  <Paperclip className="w-4 h-4" />
                </Button>
                
                <Button 
                  type="button" 
                  variant="ghost" 
                  size="icon" 
                  onClick={handleVoiceInput}
                  className={`rounded-lg hover:bg-gray-600/50 hover:text-white w-8 h-8 ${
                    isRecording 
                      ? 'text-red-400 bg-red-500/20' 
                      : 'text-gray-400'
                  }`}
                  title={isRecording ? 'Stop Recording' : 'Start Voice Recording'}
                >
                  <Mic className={`w-4 h-4 ${isRecording ? 'animate-pulse' : ''}`} />
                </Button>
                
                <Button 
                  type="submit" 
                  size="icon" 
                  disabled={sending || !input.trim()} 
                  className="rounded-xl bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white shadow-lg w-10 h-10 border border-white/10"
                >
                  {sending ? (
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                </Button>
              </div>
            </div>
            
            {/* Typing Indicator for Input */}
            {input && (
              <div className="absolute -bottom-8 left-4 flex items-center space-x-2 text-xs text-gray-400">
                <Sparkles className="w-3 h-3 animate-pulse" />
                <span>ERA is ready to assist...</span>
              </div>
            )}
          </div>

          {/* Quick Prompt Buttons */}
          <div className="flex flex-wrap gap-2">
            {[
              { text: "Show my analytics", icon: BarChart3, color: "from-blue-500 to-cyan-500" },
              { text: "Latest trends", icon: TrendingUp, color: "from-green-500 to-emerald-500" },
              { text: "Check content protection", icon: Shield, color: "from-purple-500 to-violet-500" },
              { text: "Revenue optimization", icon: DollarSign, color: "from-yellow-500 to-orange-500" }
            ].map((prompt, index) => {
              const IconComponent = prompt.icon;
              return (
                <Button
                  key={index}
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => handlePromptClick(prompt.text)}
                  className="h-8 px-3 text-xs bg-gray-700/30 border border-gray-600/30 text-gray-300 hover:bg-gray-600/50 hover:text-white hover:border-gray-500/50 transition-all duration-200 rounded-lg"
                >
                  <div className={`w-4 h-4 rounded bg-gradient-to-r ${prompt.color} flex items-center justify-center mr-2`}>
                    <IconComponent className="w-2.5 h-2.5 text-white" />
                  </div>
                  {prompt.text}
                </Button>
              );
            })}
          </div>
        </form>
        
        {/* Footer Info */}
        <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-700/50 text-xs text-gray-500">
          <div className="flex items-center space-x-4">
            <span className="flex items-center">
              <Sparkles className="w-3 h-3 mr-1 text-blue-400" />
              Powered by Advanced AI
            </span>
            <span>Press Enter to send • Shift + Enter for new line</span>
          </div>
          <div className="flex items-center space-x-2">
            <span>Response time: ~2s</span>
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
          </div>
        </div>
      </div>
    </div>
  );
}
