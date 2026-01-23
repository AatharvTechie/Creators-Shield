
'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, UserAnalytics } from '@/lib/types';
import { checkFeatureAccess, getFeatureLimit, canAccessDashboardFeature, checkUsageLimit, getUpgradeSuggestion, UsageStats } from '@/lib/plan-features';

interface DashboardData {
  user: User | null;
  analytics: UserAnalytics | null;
  activity: any[];
  isLoading: boolean;
  error: string | null;
  usageStats: UsageStats;
  platformStatus: any;
  planFeatures: {
    canAccessFeature: (feature: string) => boolean;
    getFeatureLimit: (feature: string) => number;
    isUnlimited: (feature: string) => boolean;
    checkUsageLimits: () => any;
    getUpgradeSuggestion: () => string | null;
  };
  refresh: () => void;
  loading: boolean;
  autoConnecting?: boolean;
  setAutoConnecting?: (v: boolean) => void;
  progress?: number;
}

const DashboardContext = createContext<DashboardData | undefined>(undefined);

export function DashboardDataProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<any>(null);
  const [usageStats, setUsageStats] = useState<any>(null);
  const [analytics, setAnalytics] = useState<any>(null);
  const [activity, setActivity] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [autoConnecting, setAutoConnecting] = useState<boolean>(false);
  const [progress, setProgress] = useState<number>(0);
  const [platformStatus, setPlatformStatus] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [reloadFlag, setReloadFlag] = useState<number>(0);

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        // Check if we're in the browser
        if (typeof window === 'undefined') {
          setLoading(false);
          return;
        }

        const token = localStorage.getItem('creator_jwt');
        const userEmail = localStorage.getItem('user_email');

        console.log('🔍 Dashboard context - Token:', token ? 'Present' : 'Missing');
        console.log('🔍 Dashboard context - Email:', userEmail);

        if (!token) {
          setError('No authentication token found');
          setLoading(false);
          return;
        }

        if (!userEmail) {
          setError('User email not found');
          setLoading(false);
          return;
        }

        // Always fetch data on mount to ensure fresh state
        console.log('🔄 Fetching fresh dashboard data...');
        setProgress(5);

        // Create session for device tracking when dashboard loads
        try {
          const userAgent = navigator.userAgent;
          const device = getDeviceInfo(userAgent);

          await fetch('/api/auth/create-session', {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({
              userAgent,
              device
            })
          });
          console.log('✅ Session created for device tracking');
          setProgress(10);
        } catch (sessionError) {
          console.log('⚠️ Session creation failed:', sessionError);
        }

        // Try to fetch dashboard data first
        try {
          const dashboardResponse = await fetch(`/api/dashboard/data?email=${encodeURIComponent(userEmail)}`, {
            headers: {
              'Authorization': `Bearer ${token}`
            }
          });

          if (dashboardResponse.ok) {
            const dashboardData = await dashboardResponse.json();
            console.log('✅ Dashboard data fetched successfully:', dashboardData);

            setUser(dashboardData.user);
            setAnalytics(dashboardData.analytics);
            setActivity(dashboardData.activity || []);
            setProgress(60);

            // Use real usage stats from API
            if (dashboardData.usageStats) {
              setUsageStats(dashboardData.usageStats);
              console.log('📊 Real usage stats loaded:', dashboardData.usageStats);
            } else {
              // Fallback to calculated stats
              const userData = dashboardData.user;
              setUsageStats({
                youtubeChannels: userData?.youtubeChannelId ? 1 : 0,
                videosMonitored: 0,
                violationDetections: 0,
                dmcaRequests: 0,
                platformsConnected: userData?.platformsConnected?.length || 0
              });
            }

            // Fetch platform status
            try {
              const platformResponse = await fetch('/api/platform/status', {
                headers: {
                  'Authorization': `Bearer ${token}`
                }
              });

              if (platformResponse.ok) {
                const platformData = await platformResponse.json();
                setPlatformStatus(platformData.data);
                setProgress(90);
                // If YouTube is connected, update user.youtubeChannel with id, title, and thumbnail
                if (platformData?.data?.activePlatform === 'youtube') {
                  // Find the connected YouTube platform object
                  const yt = platformData.data.platforms?.find((p: any) => p.platform === 'youtube' && p.status === 'connected');
                  if (yt && yt.data && yt.data.channelId) {
                    setUser((prev: any) => ({
                      ...prev,
                      youtubeChannel: {
                        id: yt.data.channelId,
                        title: yt.data.title || prev?.youtubeChannel?.title || '',
                        thumbnail: yt.data.avatar || prev?.youtubeChannel?.thumbnail || ''
                      },
                      youtubeChannelId: yt.data.channelId
                    }));
                  }
                }
              }
            } catch (platformError) {
              console.log('⚠️ Platform status fetch failed:', platformError);
            }
          } else {
            console.log('⚠️ Dashboard data fetch failed, trying fallback method');
            throw new Error('Dashboard data fetch failed');
          }
        } catch (dashboardError) {
          console.log('🔄 Using fallback method for data fetching');

          // Fallback to old method if dashboard data fails
          const response = await fetch(`/api/get-user?email=${encodeURIComponent(userEmail)}`, {
            headers: {
              'Authorization': `Bearer ${token}`
            }
          });

          if (!response.ok) {
            const errorText = await response.text();
            console.error('❌ Get user API failed:', response.status, errorText);
            throw new Error('Failed to fetch user data');
          }

          const data = await response.json();
          console.log('✅ User data fetched:', data);

          if (data._id) {
            setUser(data);

            // Try to fetch usage statistics
            try {
              const usageResponse = await fetch('/api/dashboard/usage-stats', {
                headers: {
                  'Authorization': `Bearer ${token}`,
                  'Content-Type': 'application/json'
                }
              });

              if (usageResponse.ok) {
                const usageData = await usageResponse.json();
                console.log('✅ Usage stats fetched:', usageData);
                setUsageStats(usageData.stats || {
                  youtubeChannels: data.youtubeChannelId ? 1 : 0,
                  videosMonitored: 0,
                  violationDetections: 0,
                  dmcaRequests: 0,
                  platformsConnected: data.platformsConnected?.length || 0
                });
              } else {
                console.log('⚠️ Usage stats fetch failed, using defaults');
                setUsageStats({
                  youtubeChannels: data.youtubeChannelId ? 1 : 0,
                  videosMonitored: 0,
                  violationDetections: 0,
                  dmcaRequests: 0,
                  platformsConnected: data.platformsConnected?.length || 0
                });
              }
              setProgress(70);
            } catch (usageError) {
              console.log('⚠️ Usage stats error, using defaults:', usageError);
              setUsageStats({
                youtubeChannels: data.youtubeChannelId ? 1 : 0,
                videosMonitored: 0,
                violationDetections: 0,
                dmcaRequests: 0,
                platformsConnected: data.platformsConnected?.length || 0
              });
            }
          } else {
            setError('Failed to load user data');
          }
        }
      } catch (err) {
        console.error('❌ Dashboard context error:', err);
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setProgress(100);
        setLoading(false);
        // Once loading completes, ensure autoConnecting is cleared
        setAutoConnecting(false);
      }
    };

    // If we already have user data and weren't forced to reload, don't fetch
    if (user && reloadFlag === 0) {
      setLoading(false);
      return;
    }

    fetchUserData();
  }, [reloadFlag]);

  // Helper function to get device information
  const getDeviceInfo = (userAgent: string) => {
    if (userAgent.includes('Mobile')) {
      if (userAgent.includes('Android')) return 'Android Mobile';
      if (userAgent.includes('iPhone')) return 'iPhone';
      if (userAgent.includes('iPad')) return 'iPad';
      return 'Mobile Device';
    }
    if (userAgent.includes('Windows')) return 'Windows PC';
    if (userAgent.includes('Mac')) return 'Mac';
    if (userAgent.includes('Linux')) return 'Linux PC';
    return 'Desktop';
  };

  const planFeatures = React.useMemo(() => ({
    canAccessFeature: (feature: string) => {
      // Premium features list
      const premiumFeatures = [
        'legal-consultation',
        'predictive-analytics',
        'team-management',
        'advanced-reports'
      ];

      const isPremium = user?.plan === 'monthly' || user?.plan === 'yearly';

      if (premiumFeatures.includes(feature)) {
        return isPremium;
      }

      // Basic features are available to everyone
      return true;
    },
    getFeatureLimit: (feature: string) => {
      // Define limits based on plan
      const limits: Record<string, Record<string, number>> = {
        free: {
          maxYouTubeChannels: 1,
          maxVideosToMonitor: 3,
          maxViolationDetections: 5,
          maxDmcaRequests: 0
        },
        monthly: {
          maxYouTubeChannels: 3,
          maxVideosToMonitor: 50,
          maxViolationDetections: 100,
          maxDmcaRequests: 10
        },
        yearly: {
          maxYouTubeChannels: 10,
          maxVideosToMonitor: 500,
          maxViolationDetections: 1000,
          maxDmcaRequests: 100
        }
      };

      const userPlan = user?.plan || 'free';
      const planLimits = limits[userPlan] || limits['free'];

      return planLimits[feature] || -1; // -1 for unlimited or undefined
    },
    isUnlimited: (feature: string) => {
      // Helper to check if a feature is unlimited (not used in current limits but good for future)
      return false;
    },
    checkUsageLimits: () => {
      const userPlan = user?.plan || 'free';
      return {
        isUnlimited: userPlan === 'yearly', // Example: yearly is effectively unlimited for some UI checks
        plan: userPlan
      };
    },
    getUpgradeSuggestion: () => {
      const userPlan = user?.plan || 'free';
      if (userPlan === 'yearly') return null;

      // Check specific limits
      if (usageStats?.videosMonitored >= (planFeatures?.getFeatureLimit ? planFeatures.getFeatureLimit('maxVideosToMonitor') : 50)) {
        return "You've reached your video monitoring limit.";
      }
      return null;
    }
  }), [user, usageStats]);

  const refresh = React.useCallback(() => {
    // Force refresh by clearing user data and refetching
    // We keep user data momentarily to prevent UI flicker until loading starts
    setLoading(true);
    setError(null);
    // Trigger the useEffect to refetch data
    setReloadFlag((s) => s + 1);
  }, []);

  const value = React.useMemo(() => ({
    user,
    analytics,
    activity,
    isLoading: loading,
    error,
    usageStats,
    platformStatus,
    planFeatures,
    refresh,
    loading: loading,
    autoConnecting,
    setAutoConnecting,
    progress
  }), [user, analytics, activity, loading, error, usageStats, platformStatus, planFeatures, refresh, autoConnecting, progress]);

  return (
    <DashboardContext.Provider value={value}>
      {children}
    </DashboardContext.Provider>
  );
}

export function useDashboardData() {
  const context = useContext(DashboardContext);
  if (context === undefined) {
    throw new Error('useDashboardData must be used within a DashboardDataProvider');
  }
  return context;
}

export function useDashboardRefresh() {
  const context = useContext(DashboardContext);
  if (context === undefined) {
    throw new Error('useDashboardRefresh must be used within a DashboardDataProvider');
  }
  return context.refresh;
}

export function useDashboardLoading() {
  const context = useContext(DashboardContext);
  if (context === undefined) {
    throw new Error('useDashboardLoading must be used within a DashboardDataProvider');
  }
  return context.loading;
}
