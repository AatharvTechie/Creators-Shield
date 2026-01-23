
import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Skeleton } from "@/components/ui/skeleton";
import { Shield } from "lucide-react";

interface DashboardSkeletonProps {
  role?: 'creator' | 'admin';
  loading?: boolean;
}

const LoadingNarrator = () => {
  const [messageIndex, setMessageIndex] = useState(0);
  const messages = [
    "Please wait, your data is loading…",
    "Connecting with Creator Shield workspace…",
    "Securing your dashboard environment…",
    "Please don't change the tab for a smooth setup…",
    "Your workspace will be ready in a moment…",
    "Finalizing your personalized experience…"
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setMessageIndex((prev) => (prev + 1) % messages.length);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="absolute inset-0 z-[120] flex items-center justify-center p-6 pointer-events-none">
      <div className="max-w-md w-full text-center space-y-8">
        {/* Pulsing Shield Icon */}
        <div className="relative flex justify-center">
          <motion.div
            animate={{
              scale: [1, 1.2, 1],
              opacity: [0.5, 1, 0.5]
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: "easeInOut"
            }}
            className="w-20 h-20 bg-blue-500/10 rounded-full flex items-center justify-center border border-blue-500/20"
          >
            <Shield className="w-10 h-10 text-blue-500" />
          </motion.div>
          {/* Outer Ring */}
          <motion.div
            animate={{
              scale: [1, 1.5, 1],
              opacity: [0.2, 0, 0.2]
            }}
            transition={{
              duration: 3,
              repeat: Infinity,
              ease: "linear"
            }}
            className="absolute inset-x-0 top-0 bottom-0 mx-auto w-20 h-20 border-2 border-blue-500/30 rounded-full"
          />
        </div>

        {/* Dynamic Text */}
        <div className="h-12 flex flex-col items-center justify-center">
          <AnimatePresence mode="wait">
            <motion.p
              key={messageIndex}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.5 }}
              className="text-lg font-medium text-white/90 drop-shadow-lg"
            >
              {messages[messageIndex]}
            </motion.p>
          </AnimatePresence>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.5 }}
            className="text-xs text-blue-400 mt-4 tracking-widest uppercase font-semibold"
          >
            Encryption Active
          </motion.p>
        </div>
      </div>
    </div>
  );
};

export const DashboardSkeleton: React.FC<DashboardSkeletonProps> = ({
  role = 'creator',
  loading = true
}) => {
  const sidebarItems = role === 'creator' ? 12 : 6;

  return (
    <AnimatePresence>
      {loading && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5 }}
          className="fixed inset-0 z-[100] flex h-screen bg-gray-950 overflow-hidden"
        >
          {/* Subtle Background Backdrop for Narrator */}
          <div className="absolute inset-0 bg-gray-950/40 backdrop-blur-[2px] z-[115]" />

          {/* Sidebar Skeleton */}
          <div className="w-64 bg-gray-950 border-r border-gray-800 hidden md:flex flex-col p-4 space-y-6">
            {/* Brand Section */}
            <div className="flex items-center space-x-3 px-2 mb-6">
              <Skeleton className="w-8 h-8 rounded-lg bg-blue-600/10 border border-blue-500/20" />
              <Skeleton className="h-6 w-32" />
            </div>

            {/* Navigation Items */}
            <div className="space-y-4">
              {Array.from({ length: sidebarItems }).map((_, i) => (
                <div key={i} className="flex items-center space-x-3 px-2">
                  <Skeleton className="w-5 h-5 rounded" />
                  <Skeleton className="h-4 flex-1" />
                </div>
              ))}
            </div>

            {/* Profile Section */}
            <div className="mt-auto space-y-4 pt-4 border-t border-gray-800">
              <div className="flex items-center space-x-3 px-2">
                <Skeleton className="w-10 h-10 rounded-full" />
                <div className="space-y-2 flex-1">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-3 w-16 opacity-50" />
                </div>
              </div>
            </div>
          </div>

          {/* Main Content Skeleton */}
          <div className="flex-1 flex flex-col relative overflow-hidden">
            {/* Header */}
            <div className="h-16 border-b border-gray-800 bg-gray-950 flex items-center justify-between px-6">
              <Skeleton className="h-5 w-48" />
              <div className="flex items-center space-x-4">
                <Skeleton className="w-8 h-8 rounded-full" />
              </div>
            </div>

            {/* Centered Narrator Overlay */}
            <LoadingNarrator />

            {/* Content Area */}
            <div className="flex-1 p-6 space-y-6 overflow-y-auto">
              {/* Stats Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {[1, 2, 3, 4].map((i) => (
                  <Skeleton
                    key={i}
                    className="h-32 rounded-xl bg-gray-900 border border-gray-800"
                  />
                ))}
              </div>

              {/* Rows/Grid Mix */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <Skeleton className="lg:col-span-2 h-96 rounded-xl bg-gray-900 border border-gray-800" />
                <Skeleton className="h-96 rounded-xl bg-gray-900 border border-gray-800" />
              </div>

              {/* List Area */}
              <div className="space-y-4">
                <Skeleton className="h-8 w-48" />
                <Skeleton className="h-64 rounded-xl bg-gray-900 border border-gray-800" />
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
