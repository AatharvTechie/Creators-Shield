"use client";

import { useState, useEffect } from 'react';
import { InteractiveLoader } from './loader';
import { useDashboardData } from '@/app/dashboard/dashboard-context';

export function RealTimeDashboardLoader() {
  const { user, analytics, activity, loading } = useDashboardData();
  const [progress, setProgress] = useState(0);
  const [currentMessage, setCurrentMessage] = useState(0);

  const messages = [
    'Loading your dashboard...',
    'Preparing analytics...',
    'Setting up monitoring...',
    'Almost ready...'
  ];

  useEffect(() => {
    if (!loading) {
      setProgress(100);
      return;
    }

    // Simulate real-time progress based on data loading
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) return 100;
        
        // Increase progress based on what's loaded
        let newProgress = prev;
        if (user) newProgress = Math.max(newProgress, 30);
        if (analytics) newProgress = Math.max(newProgress, 60);
        if (activity) newProgress = Math.max(newProgress, 85);
        
        // Increment gradually
        return Math.min(newProgress + Math.random() * 3, 99);
      });
    }, 200);

    return () => clearInterval(interval);
  }, [loading, user, analytics, activity]);

  useEffect(() => {
    const messageInterval = setInterval(() => {
      setCurrentMessage((prev) => (prev + 1) % messages.length);
    }, 2000);

    return () => clearInterval(messageInterval);
  }, []);

  return (
    <InteractiveLoader 
      show={true} 
      messages={messages}
      type="processing"
      showProgress={true}
      progress={progress}
    />
  );
}

