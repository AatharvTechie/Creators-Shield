"use client";
import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { MessageSquare, Bot } from "lucide-react";
import ChatWidget from "./ChatWidget";
import { useDashboardData } from "@/app/dashboard/dashboard-context";

interface ChatButtonProps {
  className?: string;
}

export default function ChatButton({ className = "" }: ChatButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const { user } = useDashboardData();

  // Only show for premium users
  if (!user || (user.plan !== "monthly" && user.plan !== "yearly")) {
    return null;
  }

  return (
    <>
      <Button
        onClick={() => setIsOpen(!isOpen)}
        className={`bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white shadow-lg ${className}`}
      >
        <Bot className="w-4 h-4 mr-2" />
        Chat with ERA AI
      </Button>

      {/* Chat Widget */}
      <ChatWidget isOpen={isOpen} onToggle={() => setIsOpen(!isOpen)} user={user} />
    </>
  );
}