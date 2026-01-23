"use client";
import React, { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  MessageSquare, 
  History, 
  Star, 
  Ticket, 
  Bot, 
  X,
  Minimize2,
  Maximize2,
  Sparkles,
  TrendingUp,
  Shield,
  BarChart3,
  DollarSign,
  Settings,
  Calendar,
  Zap,
  Crown
} from "lucide-react";
import ChatPanel from "@/app/dashboard/account-manager/ChatPanel";
import ChatHistory from "@/app/dashboard/account-manager/ChatHistory";
import SavedResponses from "@/app/dashboard/account-manager/SavedResponses";
import SupportTickets from "@/app/dashboard/account-manager/SupportTickets";
import { useDashboardData } from "@/app/dashboard/dashboard-context";

const FloatingAccountManager = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [activeTab, setActiveTab] = useState('chat');
  const [unreadCount, setUnreadCount] = useState(3);
  const [isOnline, setIsOnline] = useState(true);
  const { user } = useDashboardData();

  // Simulate online status and notifications
  useEffect(() => {
    const interval = setInterval(() => {
      setUnreadCount(prev => Math.max(0, prev + Math.floor(Math.random() * 2) - 1));
    }, 30000); // Update every 30 seconds

    return () => clearInterval(interval);
  }, []);

  const isPremium = user?.plan === 'yearly' || user?.plan === 'monthly';

  if (!isPremium) {
    return (
      <div className="fixed bottom-6 right-6 z-50">
        <div className="relative group">
          <Button
            onClick={() => setIsOpen(true)}
            className="w-16 h-16 rounded-full bg-gradient-to-br from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white shadow-2xl border-4 border-white/20 transition-all duration-300 transform hover:scale-110"
          >
            <Crown className="w-8 h-8" />
          </Button>
          
          {/* Upgrade Dialog */}
          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <div className="text-center">
                  <div className="w-16 h-16 bg-gradient-to-br from-amber-500 to-orange-600 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Crown className="w-8 h-8 text-white" />
                  </div>
                  <h2 className="text-2xl font-bold text-white mb-2">Premium Feature</h2>
                  <p className="text-gray-300">
                    The AI Account Manager is available exclusively for Premium subscribers.
                  </p>
                </div>
              </DialogHeader>
              <div className="space-y-4 pt-4">
                <div className="bg-amber-500/10 border border-amber-500/20 rounded-lg p-4">
                  <h3 className="font-medium text-amber-300 mb-2">What you'll get:</h3>
                  <ul className="space-y-1 text-sm text-amber-200">
                    <li>• 24/7 AI Account Manager (ERA)</li>
                    <li>• Advanced Analytics & Insights</li>
                    <li>• Copyright Protection Monitoring</li>
                    <li>• Revenue Optimization Tips</li>
                    <li>• Priority Support</li>
                  </ul>
                </div>
                <Button 
                  className="w-full bg-amber-600 hover:bg-amber-700"
                  onClick={() => window.location.href = '/plans'}
                >
                  Upgrade to Premium
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Floating Icon */}
      <div className="fixed bottom-6 right-6 z-50">
        <div className="relative group">
          {/* Notification Badge */}
          {unreadCount > 0 && (
            <div className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 rounded-full flex items-center justify-center text-white text-xs font-bold z-10 animate-pulse">
              {unreadCount}
            </div>
          )}
          
          {/* Online Status */}
          <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-green-500 rounded-full border-2 border-white z-10 animate-pulse"></div>
          
          {/* Main Icon */}
          <Button
            onClick={() => setIsOpen(true)}
            className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 via-purple-500 to-green-500 hover:from-blue-600 hover:via-purple-600 hover:to-green-600 text-white shadow-2xl border-4 border-white/20 transition-all duration-300 transform hover:scale-110 group-hover:shadow-3xl"
          >
            <div className="relative">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center">
                <span className="text-white font-bold text-sm">ERA</span>
              </div>
              <Sparkles className="absolute -top-1 -right-1 w-4 h-4 text-yellow-300 animate-pulse" />
            </div>
          </Button>
          
          {/* Hover Tooltip */}
          <div className="absolute bottom-20 right-0 bg-gray-900 text-white text-sm px-3 py-2 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap">
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
              <span>ERA Assistant Online</span>
            </div>
            <div className="text-xs text-gray-300 mt-1">Click to chat with your AI Account Manager</div>
          </div>
        </div>
      </div>

      {/* Full Screen Modal */}
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent 
          className="max-w-7xl w-[95vw] h-[90vh] flex flex-col p-0 bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 border border-gray-700"
          hideCloseButton={true}
        >
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-700 bg-gradient-to-r from-gray-800 to-gray-900">
            <div className="flex items-center space-x-4">
              <div className="relative">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg border-2 border-white/10">
                  <span className="text-white font-bold text-sm">ERA</span>
                </div>
                <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full border border-white shadow-sm"></div>
              </div>
              
              <div>
                <div className="flex items-center space-x-2">
                  <h2 className="text-xl font-bold text-white">ERA Account Manager</h2>
                  <Badge className="bg-green-500/20 text-green-300 border-green-500/30">
                    <Zap className="w-3 h-3 mr-1" />
                    Online
                  </Badge>
                </div>
                <p className="text-sm text-gray-300">Your Enhanced Revenue Assistant</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsMinimized(!isMinimized)}
                className="text-gray-400 hover:text-white hover:bg-gray-700"
              >
                {isMinimized ? <Maximize2 className="w-5 h-5" /> : <Minimize2 className="w-5 h-5" />}
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsOpen(false)}
                className="text-gray-400 hover:text-white hover:bg-gray-700"
              >
                <X className="w-5 h-5" />
              </Button>
            </div>
          </div>
          
          {/* Content */}
          {!isMinimized && (
            <div className="flex-1 overflow-hidden">
              <Tabs value={activeTab} onValueChange={setActiveTab} className="h-full flex flex-col">
                {/* Tab Navigation */}
                <div className="border-b border-gray-700 bg-gray-800/50">
                  <TabsList className="grid w-full grid-cols-4 bg-transparent">
                    <TabsTrigger 
                      value="chat" 
                      className="flex items-center gap-2 data-[state=active]:bg-blue-600 data-[state=active]:text-white text-gray-300"
                    >
                      <MessageSquare className="w-4 h-4" />
                      <span className="hidden sm:inline">AI Chat</span>
                      {unreadCount > 0 && (
                        <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                      )}
                    </TabsTrigger>
                    <TabsTrigger 
                      value="history" 
                      className="flex items-center gap-2 data-[state=active]:bg-purple-600 data-[state=active]:text-white text-gray-300"
                    >
                      <History className="w-4 h-4" />
                      <span className="hidden sm:inline">History</span>
                    </TabsTrigger>
                    <TabsTrigger 
                      value="saved" 
                      className="flex items-center gap-2 data-[state=active]:bg-yellow-600 data-[state=active]:text-white text-gray-300"
                    >
                      <Star className="w-4 h-4" />
                      <span className="hidden sm:inline">Saved</span>
                    </TabsTrigger>
                    <TabsTrigger 
                      value="tickets" 
                      className="flex items-center gap-2 data-[state=active]:bg-green-600 data-[state=active]:text-white text-gray-300"
                    >
                      <Ticket className="w-4 h-4" />
                      <span className="hidden sm:inline">Tickets</span>
                    </TabsTrigger>
                  </TabsList>
                </div>
                
                {/* Tab Content */}
                <div className="flex-1 overflow-hidden">
                  <TabsContent value="chat" className="h-full m-0">
                    <ChatPanel />
                  </TabsContent>
                  <TabsContent value="history" className="h-full m-0">
                    <ChatHistory />
                  </TabsContent>
                  <TabsContent value="saved" className="h-full m-0">
                    <SavedResponses />
                  </TabsContent>
                  <TabsContent value="tickets" className="h-full m-0">
                    <SupportTickets />
                  </TabsContent>
                </div>
              </Tabs>
            </div>
          )}
          
          {/* Minimized State */}
          {isMinimized && (
            <div className="p-6 text-center">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-white font-bold">ERA</span>
              </div>
              <p className="text-gray-300">Account Manager minimized</p>
              <Button
                onClick={() => setIsMinimized(false)}
                variant="outline"
                className="mt-4"
              >
                <Maximize2 className="w-4 h-4 mr-2" />
                Restore
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};

export default FloatingAccountManager;
