"use client";
import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { MessageSquare, Bot, X } from "lucide-react";
import { cn } from "@/lib/utils";
import ChatWidget from "./ChatWidget";
import { useDashboardData } from "@/app/dashboard/dashboard-context";

export default function FloatingChatButton() {
  const [isOpen, setIsOpen] = useState(false);
  const { user } = useDashboardData();

  // Only show for premium users
  if (!user || (user.plan !== "monthly" && user.plan !== "yearly")) {
    return null;
  }

  return (
    <>
      {/* Floating Button */}
      <Button
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "fixed bottom-6 right-6 w-14 h-14 rounded-full shadow-2xl transition-all duration-300 z-40",
          "bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600",
          "border-2 border-white/20 hover:scale-110",
          isOpen && "rotate-180"
        )}
      >
        {isOpen ? (
          <X className="w-6 h-6 text-white" />
        ) : (
          <div className="relative">
            <Bot className="w-6 h-6 text-white" />
            {/* Notification dot */}
            <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-400 rounded-full animate-pulse border-2 border-white"></div>
          </div>
        )}
      </Button>

      {/* Tooltip */}
      {!isOpen && (
        <div className="fixed bottom-6 right-20 bg-gray-800 text-white px-3 py-2 rounded-lg text-sm shadow-lg z-30 animate-pulse">
          Chat with ERA AI
          <div className="absolute top-1/2 -right-1 w-2 h-2 bg-gray-800 rotate-45 transform -translate-y-1/2"></div>
        </div>
      )}

      {/* Chat Widget */}
      <ChatWidget isOpen={isOpen} onToggle={() => setIsOpen(!isOpen)} user={user} />
    </>
  );
}