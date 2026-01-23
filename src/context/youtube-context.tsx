
'use client';

import * as React from 'react';
import { useDashboardData } from '@/app/dashboard/dashboard-context';

type YouTubeContextType = {
  isYouTubeConnected: boolean;
  setIsYouTubeConnected: (isConnected: boolean) => void;
  channelId: string | null;
  setChannelId: (id: string | null) => void;
};

const YouTubeContext = React.createContext<YouTubeContextType | null>(null);

export function YouTubeProvider({ children }: { children: React.ReactNode }) {
  const dashboardData = useDashboardData();
  const user = dashboardData?.user;
  const isLoading = dashboardData?.loading || false;
  
  // Only check connection if data is loaded
  const isYouTubeConnected = !isLoading && !!(user?.youtubeChannelId || user?.youtubeChannel?.id);
  const [channelId, setChannelId] = React.useState<string | null>(user?.youtubeChannelId || user?.youtubeChannel?.id || null);

  // setIsYouTubeConnected will trigger the auto-connecting flow
  const setIsYouTubeConnected = (isConnected: boolean) => {
    if (isConnected) {
      // indicate we're auto-connecting so UI shows the connect loader
      dashboardData?.setAutoConnecting?.(true);
      // give the dashboard a small kick to update progress
      // best-effort: if dashboard exposes progress setter via context, update indirectly
    } else {
      dashboardData?.setAutoConnecting?.(false);
    }
  };

  React.useEffect(() => {
    // update channel id when user data becomes available
    const newChannel = user?.youtubeChannelId || user?.youtubeChannel?.id || null;
    // If channel just appeared, begin auto-connecting flow
    setChannelId(newChannel);
    if (newChannel && isLoading) {
      dashboardData?.setAutoConnecting?.(true);
    }
    // If loading finished, clear auto-connecting
    if (!isLoading) {
      dashboardData?.setAutoConnecting?.(false);
    }
  }, [isYouTubeConnected, isLoading]);

  return (
    <YouTubeContext.Provider value={{ isYouTubeConnected, setIsYouTubeConnected, channelId, setChannelId }}>
      {children}
    </YouTubeContext.Provider>
  );
}

export function useYouTube() {
  const context = React.useContext(YouTubeContext);
  if (!context) {
    throw new Error('useYouTube must be used within a YouTubeProvider');
  }
  return context;
}
