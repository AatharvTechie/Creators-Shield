'use client';

import { useState, useEffect } from "react";
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { RealTimeSwitch } from "@/components/ui/real-time-switch";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { PlanCard } from '@/components/settings/plan-card';
import { Skeleton } from '@/components/ui/skeleton';
import { useDashboardRefresh } from '@/app/dashboard/dashboard-context';
import { Crown, Lock, Download, Trash2, RefreshCcw, AlertTriangle, Shield, Loader2, Youtube, Instagram, Settings } from 'lucide-react';
import { useDeviceDetection } from '@/hooks/use-device-detection';
import { startSessionMonitoring, stopSessionMonitoring } from '@/lib/session-monitor';

type MostViewedVideo = { id: string; title: string; thumbnail: string; url: string; viewCount: string };

interface User {
  _id: string;
  name: string;
  email: string;
  plan: string;
  planExpiry: string;
  youtubeChannelId?: string;
  youtubeChannel?: {
    id: string;
    title: string;
    thumbnail: string;
  };
  disconnectApproved?: boolean;
  twoFactorEnabled?: boolean;
  twoFactorSecret?: string;
  image?: string;
  avatar?: string;
  channelGuard?: any;
  notificationPreferences?: {
    copyrightMatches: boolean;
    weeklyReports: boolean;
    promotionalEmails: boolean;
    securityAlerts: boolean;
  };
}

export default function SettingsPage() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [notifications, setNotifications] = useState({
    copyrightMatches: true,
    weeklyReports: true,
    promotionalEmails: false,
    securityAlerts: true,
  });
  const [exportLoading, setExportLoading] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [passwordChangeLoading, setPasswordChangeLoading] = useState(false);
  const [passwordForm, setPasswordForm] = useState({
    email: '',
    newPassword: '',
    confirmPassword: '',
    verificationCode: ''
  });
  const [showEmailDialog, setShowEmailDialog] = useState(false);
  const [showPasswordDialog, setShowPasswordDialog] = useState(false);
  const [showVerificationDialog, setShowVerificationDialog] = useState(false);

  // 2FA states
  const [show2FASetup, setShow2FASetup] = useState(false);
  const [show2FAVerify, setShow2FAVerify] = useState(false);
  const [twoFactorCode, setTwoFactorCode] = useState('');
  const [twoFactorSecret, setTwoFactorSecret] = useState('');
  const [twoFactorQR, setTwoFactorQR] = useState('');
  const [twoFactorLoading, setTwoFactorLoading] = useState(false);
  const [showLoginHistoryDialog, setShowLoginHistoryDialog] = useState(false);
  const [loginHistory, setLoginHistory] = useState<any[]>([]);
  const [loginHistoryLoading, setLoginHistoryLoading] = useState(false);

  // Auto-refresh states
  const [isRefreshingDevices, setIsRefreshingDevices] = useState(false);
  const [lastRefreshTime, setLastRefreshTime] = useState<Date | null>(null);
  const [devices, setDevices] = useState<any[]>([]);
  const [devicesLoading, setDevicesLoading] = useState(true);
  const [logoutLoading, setLogoutLoading] = useState<string | null>(null); // Track which device is being logged out
  const [showLogoutWarning, setShowLogoutWarning] = useState(false);
  const [deviceToLogout, setDeviceToLogout] = useState<any>(null);
  const [showYouTubeManageDialog, setShowYouTubeManageDialog] = useState(false);
  const [showChannelSettings, setShowChannelSettings] = useState(false);
  const router = useRouter();
  const [showProfileDialog, setShowProfileDialog] = useState(false);
  const [newProfileImage, setNewProfileImage] = useState('');
  const [profileUpdateLoading, setProfileUpdateLoading] = useState(false);

  // Channel Guard states
  const [channelGuard, setChannelGuard] = useState({
    antiSpam: false,
    copyrightAlerts: true,
    realTimeProtection: false,
    whitelist: [] as string[],
    syncInterval: 'daily' as 'daily' | 'weekly' | 'manual'
  });
  const [channelGuardLoading, setChannelGuardLoading] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);

  /* import { useDashboardRefresh } from '../dashboard-context'; // Need to add import at top */

  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  // Get refresh method from context
  const refreshDashboard = useDashboardRefresh();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.size > 2 * 1024 * 1024) { // 2MB limit
        alert('File size must be less than 2MB');
        return;
      }
      setSelectedFile(file);
      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewProfileImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUpdateProfile = async () => {
    if (!newProfileImage) {
      alert('Please select an image');
      return;
    }

    setProfileUpdateLoading(true);
    try {
      const token = localStorage.getItem("creator_jwt");
      if (!token) return;

      const response = await fetch('/api/user/update', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ image: newProfileImage })
      });

      if (response.ok) {
        alert('Profile updated successfully!');
        setShowProfileDialog(false);
        // Optimistic update
        if (user) {
          const updatedUser = { ...user, image: newProfileImage, avatar: newProfileImage };
          setUser(updatedUser);
        }

        // Refresh global dashboard data in background to sync sidebar/header
        refreshDashboard();

      } else {
        const data = await response.json();
        alert(data.error || 'Failed to update profile');
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      alert('Failed to update profile');
    } finally {
      setProfileUpdateLoading(false);
      setSelectedFile(null);
    }
  };

  // Track if we've already loaded devices initially
  const [hasInitialLoad, setHasInitialLoad] = useState(false);
  // Track previous device count to detect new devices
  const [previousDeviceCount, setPreviousDeviceCount] = useState(0);

  // Use the device detection hook
  const {
    isChecking: deviceChecking,
    newDeviceInfo,
    showNewDeviceDialog,
    checkForNewDevice,
    confirmNewDevice,
    dismissNewDeviceDialog,
    clearSessionCheck
  } = useDeviceDetection();

  // Add debounce mechanism
  const [lastLoadTime, setLastLoadTime] = useState<number>(0);

  const loadDevices = async (forceRefresh = false) => {
    // Only apply debounce if not force refresh
    const now = Date.now();
    if (!forceRefresh && (devicesLoading || (now - lastLoadTime < 2000))) { // 2 second debounce
      console.log('🔄 Devices loading or too recent, skipping...');
      return;
    }

    try {
      setDevicesLoading(true);
      setLastLoadTime(now);

      // Add a timeout to prevent infinite loading
      const timeoutId = setTimeout(() => {
        console.log('⏰ Device loading timeout, forcing completion');
        setDevicesLoading(false);
        setDevices([]);
      }, 10000); // 10 second timeout

      const token = localStorage.getItem("creator_jwt");
      const userEmail = localStorage.getItem('user_email');

      if (!token || !userEmail) {
        console.log('❌ No token or user email found');
        setDevices([]);
        clearTimeout(timeoutId);
        return;
      }

      // Load devices directly without cleanup first
      const response = await fetch(`/api/settings/devices?email=${encodeURIComponent(userEmail)}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        const newDevices = data.devices || [];

        console.log(`📱 Loaded ${newDevices.length} devices`);
        console.log('📱 Device IDs:', newDevices.map((d: any) => d.id));

        // Check if this is the initial load
        if (!hasInitialLoad) {
          setHasInitialLoad(true);
          setPreviousDeviceCount(newDevices.length);
          setDevices(newDevices);
          setLastRefreshTime(new Date());
          console.log('🔄 Initial device load completed');
          clearTimeout(timeoutId);
          return;
        }

        // Check if there are new devices (devices not in previous state)
        const currentDeviceCount = newDevices.length;

        console.log(`🔍 Device count check: Previous: ${previousDeviceCount}, Current: ${currentDeviceCount}`);

        // Find new devices by comparing with previous state
        const newDevicesFound = newDevices.filter((device: any) =>
          !devices.some((prevDevice: any) => prevDevice.id === device.id)
        );

        console.log(`🔍 New devices found: ${newDevicesFound.length}`);

        // Update previous device count for next comparison
        setPreviousDeviceCount(currentDeviceCount);
        setDevices(newDevices);
        setLastRefreshTime(new Date());

        // If we have new devices, trigger device detection (only if not auto-refresh)
        if (newDevicesFound.length > 0 && !forceRefresh) {
          console.log('🎉 New device detected in settings! Triggering device detection...');

          // Trigger the device detection hook to show dialog
          const userEmail = localStorage.getItem('user_email');
          if (userEmail) {
            // Clear session check to force new detection
            clearSessionCheck();
            // Trigger device detection
            await checkForNewDevice(userEmail);
          }
        }
      } else {
        console.error('❌ Failed to load devices:', response.status, response.statusText);
        setDevices([]);
      }

      clearTimeout(timeoutId);
    } catch (error) {
      console.error('❌ Error loading devices:', error);
      setDevices([]);
    } finally {
      console.log('🔄 Setting devicesLoading to false');
      setDevicesLoading(false);
    }
  };

  const loadLoginHistory = async () => {
    try {
      setLoginHistoryLoading(true);
      const token = localStorage.getItem("creator_jwt");
      const userEmail = localStorage.getItem('user_email');

      if (!token || !userEmail) {
        console.log('❌ No token or user email found for login history');
        setLoginHistory([]);
        return;
      }

      const response = await fetch(`/api/settings/login-history?email=${encodeURIComponent(userEmail)}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        const history = data.history || [];
        console.log(`📱 Loaded ${history.length} login history entries`);
        setLoginHistory(history);
      } else {
        console.error('❌ Failed to load login history:', response.status, response.statusText);
        setLoginHistory([]);
      }
    } catch (error) {
      console.error('❌ Error loading login history:', error);
      setLoginHistory([]);
    } finally {
      setLoginHistoryLoading(false);
    }
  };

  const loadChannelGuard = async () => {
    try {
      const userEmail = localStorage.getItem('user_email');
      if (!userEmail) return;

      const response = await fetch(`/api/settings/channel-guard?email=${encodeURIComponent(userEmail)}`);
      if (response.ok) {
        const data = await response.json();
        if (data.channelGuard) {
          setChannelGuard(data.channelGuard);
        }
      }
    } catch (error) {
      console.error('Error loading channel guard settings:', error);
    }
  };

  const handleToggleChannelGuard = async (key: string, value: any) => {
    try {
      const userEmail = localStorage.getItem('user_email');
      if (!userEmail) return;

      const updatedGuard = { ...channelGuard, [key]: value };
      setChannelGuard(updatedGuard); // Optimistic update

      const response = await fetch('/api/settings/channel-guard', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: userEmail,
          action: 'update_settings',
          channelGuard: { [key]: value }
        })
      });

      if (!response.ok) {
        throw new Error('Failed to update settings');
        // Revert on failure if needed
      }
    } catch (error) {
      console.error('Error updating channel guard:', error);
      alert('Failed to update channel guard settings');
    }
  };

  const handleChannelSync = async () => {
    try {
      const userEmail = localStorage.getItem('user_email');
      if (!userEmail) return;

      setIsSyncing(true);
      const response = await fetch('/api/settings/channel-guard', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: userEmail,
          action: 'sync_channel'
        })
      });

      if (response.ok) {
        const data = await response.json();
        alert('Channel metadata synced successfully!');
        if (data.youtubeChannel) {
          setUser(prev => prev ? { ...prev, youtubeChannel: data.youtubeChannel } : null);
          refreshDashboard();
        }
      } else {
        const error = await response.json();
        alert(error.error || 'Failed to sync channel');
      }
    } catch (error) {
      console.error('Error syncing channel:', error);
      alert('Failed to sync channel');
    } finally {
      setIsSyncing(false);
    }
  };

  useEffect(() => {
    let isMounted = true;

    async function fetchUser() {
      try {
        const token = localStorage.getItem("creator_jwt");
        if (!token) {
          if (isMounted) setLoading(false);
          return;
        }

        const userEmail = localStorage.getItem('user_email');
        if (!userEmail) {
          if (isMounted) setLoading(false);
          return;
        }

        const res = await fetch(`/api/get-user?email=${encodeURIComponent(userEmail)}`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });
        const data = await res.json();

        if (data._id && isMounted) {
          setUser(data);
        }

        // Load devices after user data is loaded
        if (isMounted) {
          await loadDevices();
          await loadChannelGuard();
        }
      } catch (error) {
        console.error("Error fetching user:", error);
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    fetchUser();

    // Start session monitoring only once
    const userEmail = localStorage.getItem('user_email');
    const token = localStorage.getItem('creator_jwt');

    if (userEmail && token && isMounted) {
      // Get current session ID from devices
      const startMonitoring = async () => {
        try {
          const response = await fetch(`/api/settings/devices?email=${encodeURIComponent(userEmail)}`, {
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json'
            }
          });

          if (response.ok) {
            const data = await response.json();
            const currentDevice = data.devices?.find((device: any) => device.isCurrentSession);

            if (currentDevice && isMounted) {
              startSessionMonitoring({
                checkInterval: 10000, // Check every 10 seconds
                userEmail,
                currentSessionId: currentDevice.id
              }, (deviceInfo) => {
                console.log('🔒 Device logged out remotely:', deviceInfo);
                // Redirect to login page
                localStorage.removeItem('creator_jwt');
                localStorage.removeItem('user_email');
                window.location.href = '/auth/login';
              });
            }
          }
        } catch (error) {
          console.error('Error starting session monitoring:', error);
        }
      };

      startMonitoring();
    }

    // Cleanup session monitoring on unmount
    return () => {
      isMounted = false;
      stopSessionMonitoring();

      // Clear processed devices from sessionStorage
      const keys = Object.keys(sessionStorage);
      keys.forEach(key => {
        if (key.startsWith('processed_devices_')) {
          sessionStorage.removeItem(key);
        }
      });
    };
  }, []); // Remove user dependency to prevent infinite loops

  // Add real-time device monitoring
  useEffect(() => {
    if (!user?.email) return;

    // Check for new devices every 10 seconds
    const deviceCheckInterval = setInterval(async () => {
      try {
        const token = localStorage.getItem("creator_jwt");
        if (!token) return;

        const response = await fetch(`/api/settings/devices?email=${encodeURIComponent(user.email)}`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });

        if (response.ok) {
          const data = await response.json();
          const currentDevices = data.devices || [];

          // Compare with current devices state
          const newDevicesFound = currentDevices.filter((device: any) =>
            !devices.some((prevDevice: any) => prevDevice.id === device.id)
          );

          if (newDevicesFound.length > 0) {
            console.log('🎉 Real-time new device detected!');

            // Find the newest device
            const newestDevice = newDevicesFound
              .sort((a: any, b: any) => new Date(b.lastActive).getTime() - new Date(a.lastActive).getTime())[0];

            if (newestDevice) {
              const deviceInfo = {
                device: newestDevice.device,
                browser: newestDevice.browser,
                os: newestDevice.os,
                location: newestDevice.location,
                ipAddress: newestDevice.ipAddress,
                loginTime: new Date(newestDevice.lastActive).toLocaleString()
              };

              // Store in localStorage for VoiceAlertProvider
              localStorage.setItem('newDeviceFromSettings', JSON.stringify(deviceInfo));

              console.log('🎉 Real-time new device detected, triggering dialog...');

              // Trigger dialog
              window.dispatchEvent(new CustomEvent('newDeviceDetected', { detail: deviceInfo }));

              // Also trigger voice alert immediately
              try {
                const voiceNotification = await import('@/lib/voice-notification');
                await voiceNotification.voiceNotification.speakNewDeviceAlert({
                  deviceName: deviceInfo.device,
                  browser: deviceInfo.browser,
                  os: deviceInfo.os,
                  location: deviceInfo.location,
                  time: deviceInfo.loginTime,
                  ipAddress: deviceInfo.ipAddress
                });
              } catch (error) {
                console.error('Voice alert failed:', error);
              }

              // Update devices state
              setDevices(currentDevices);
            }
          }
        }
      } catch (error) {
        console.error('Real-time device check failed:', error);
      }
    }, 10000); // Check every 10 seconds

    return () => clearInterval(deviceCheckInterval);
  }, [user?.email, devices]);

  // Listen for change password dialog trigger
  useEffect(() => {
    const handleChangePasswordDialog = () => {
      setShowPasswordDialog(true);
    };

    window.addEventListener('openChangePasswordDialog', handleChangePasswordDialog);

    return () => {
      window.removeEventListener('openChangePasswordDialog', handleChangePasswordDialog);
    };
  }, []);

  // Add a useEffect to trigger dialog when devices change
  useEffect(() => {
    // Only run this if we have devices, not loading, and haven't already processed them
    if (devices.length > 0 && !devicesLoading) {
      // Check if we've already processed these devices
      const deviceIds = devices.map((d: any) => d.id).join(',');
      const processedKey = `processed_devices_${deviceIds}`;

      if (sessionStorage.getItem(processedKey)) {
        return; // Already processed these devices
      }

      console.log('🔍 Devices loaded, checking for new devices...');

      // Check if this is the first load or if we have new devices
      const hasNewDevices = devices.some((device: any) => {
        // Check if device was added in the last 30 seconds
        const deviceTime = new Date(device.lastActive).getTime();
        const currentTime = Date.now();
        const timeDiff = currentTime - deviceTime;

        return timeDiff < 30000; // 30 seconds
      });

      if (hasNewDevices) {
        console.log('🎉 Recent device detected, triggering dialog...');

        // Find the most recent device
        const newestDevice = devices
          .sort((a: any, b: any) => new Date(b.lastActive).getTime() - new Date(a.lastActive).getTime())[0];

        if (newestDevice) {
          console.log('📱 Newest device found:', newestDevice);

          // Create device info for dialog
          const deviceInfo = {
            device: newestDevice.device,
            browser: newestDevice.browser,
            os: newestDevice.os,
            location: newestDevice.location,
            ipAddress: newestDevice.ipAddress,
            loginTime: new Date(newestDevice.lastActive).toLocaleString()
          };

          // Store in localStorage for VoiceAlertProvider
          localStorage.setItem('newDeviceFromSettings', JSON.stringify(deviceInfo));

          // Force trigger the dialog by dispatching a custom event
          window.dispatchEvent(new CustomEvent('newDeviceDetected', { detail: deviceInfo }));

          console.log('🎉 New device info stored and event dispatched, dialog should appear immediately');
        }
      }

      // Mark these devices as processed
      sessionStorage.setItem(processedKey, 'true');
    }
  }, [devices]); // Remove devicesLoading dependency to prevent conflicts




  const handleExportData = async () => {
    setExportLoading(true);
    try {
      const token = localStorage.getItem("creator_jwt");
      const userEmail = localStorage.getItem('user_email');

      if (!token || !userEmail) {
        throw new Error('Authentication required');
      }

      const response = await fetch('/api/dashboard/data', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error('Failed to fetch data');
      }

      const userData = await response.json();

      // Create human-readable data export
      const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        });
      };

      const formatNumber = (num: number) => {
        return new Intl.NumberFormat('en-US').format(num);
      };

      const readableData = `
CREATORS SHIELD - DATA EXPORT REPORT
====================================

Generated on: ${formatDate(new Date().toISOString())}

USER INFORMATION
----------------
Name: ${userData.user?.name || 'Not provided'}
Email: ${userData.user?.email || 'Not provided'}
Current Plan: ${userData.user?.plan ? userData.user.plan.charAt(0).toUpperCase() + userData.user.plan.slice(1) : 'Free'}
Plan Expiry: ${userData.user?.planExpiry ? formatDate(userData.user.planExpiry) : 'No expiry'}
Account Created: ${userData.user?.createdAt ? formatDate(userData.user.createdAt) : 'Unknown'}

YOUTUBE CHANNEL
---------------
${userData.user?.youtubeChannel ? `
Channel Name: ${userData.user.youtubeChannel.title}
Channel ID: ${userData.user.youtubeChannel.id}
Channel Thumbnail: ${userData.user.youtubeChannel.thumbnail}
` : 'No YouTube channel connected'}

ANALYTICS OVERVIEW
------------------
${userData.analytics ? `
Total Subscribers: ${formatNumber(userData.analytics.subscribers || 0)}
Total Views: ${formatNumber(userData.analytics.views || 0)}

Most Viewed Video:
${userData.analytics.mostViewedVideo ? `
  Title: ${userData.analytics.mostViewedVideo.title}
  Views: ${formatNumber(userData.analytics.mostViewedVideo.views || 0)}
` : 'No data available'}

Daily Analytics (Last 15 days):
${userData.analytics.dailyData ? userData.analytics.dailyData.map((day: any, index: number) => `
${index + 1}. ${formatDate(day.date)}:
   Views: ${formatNumber(day.views)}
   Subscribers: ${formatNumber(day.subscribers)}
`).join('') : 'No daily data available'}
` : 'No analytics data available'}

USAGE STATISTICS
----------------
${userData.usageStats && Object.keys(userData.usageStats).length > 0 ?
          Object.entries(userData.usageStats).map(([key, value]) => `${key}: ${value}`).join('\n') :
          'No usage statistics available'}

PLATFORM CONNECTIONS
--------------------
${userData.platformConnections && Object.keys(userData.platformConnections).length > 0 ?
          Object.entries(userData.platformConnections).map(([platform, status]) => `${platform}: ${status}`).join('\n') :
          'No platform connections available'}

EXPORT SUMMARY
--------------
• This report contains all your account data from Creators Shield
• Your data is exported in a human-readable format
• Keep this file secure as it contains sensitive information
• For technical support, contact our team

Generated by: Creators Shield Platform
Report Version: 1.0
      `.trim();

      // Create and download file
      const blob = new Blob([readableData], {
        type: 'text/plain;charset=utf-8'
      });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `creators-shield-report-${userEmail}-${new Date().toISOString().split('T')[0]}.txt`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      alert('Data exported successfully in readable format!');
    } catch (error) {
      console.error('Export failed:', error);
      alert('Failed to export data. Please try again.');
    } finally {
      setExportLoading(false);
    }
  };

  const handleResetConnections = async () => {
    if (!confirm('Are you sure you want to logout from all devices? You will need to log in again on this device.')) {
      return;
    }

    try {
      const token = localStorage.getItem("creator_jwt");
      const userEmail = localStorage.getItem('user_email');

      if (!token || !userEmail) {
        alert('Authentication required');
        return;
      }

      // First, get all devices
      const devicesResponse = await fetch(`/api/settings/devices?email=${encodeURIComponent(userEmail)}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (devicesResponse.ok) {
        const devicesData = await devicesResponse.json();
        const allDevices = devicesData.devices || [];

        // Logout from all devices except current
        let logoutCount = 0;
        for (const device of allDevices) {
          if (!device.isCurrentSession) {
            try {
              const logoutResponse = await fetch('/api/auth/logout-device', {
                method: 'POST',
                headers: {
                  'Authorization': `Bearer ${token}`,
                  'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                  userEmail: userEmail,
                  sessionId: device.id,
                  targetDeviceInfo: device
                })
              });

              if (logoutResponse.ok) {
                logoutCount++;
                console.log(`🔒 Logged out device: ${device.device}`);
              }
            } catch (error) {
              console.error(`Failed to logout device ${device.device}:`, error);
            }
          }
        }

        // Reload devices after logout
        await loadDevices();

        alert(`Successfully logged out from ${logoutCount} devices. Only this device remains active.`);
      } else {
        alert('Failed to fetch devices');
      }
    } catch (error) {
      console.error('Error resetting connections:', error);
      alert('Failed to reset connections');
    }
  };

  const handleDeleteAccount = async () => {
    setDeleteLoading(true);
    try {
      const token = localStorage.getItem("creator_jwt");
      const userEmail = localStorage.getItem('user_email');

      if (!token || !userEmail) {
        throw new Error('Authentication required');
      }

      // Call API to permanently delete account from database
      const response = await fetch('/api/auth/delete-account', {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email: userEmail,
          permanentDelete: true,
          deleteAllData: true
        })
      });

      if (response.ok) {
        // Clear all storage and redirect to home
        localStorage.clear();
        sessionStorage.clear();

        // Show success message before redirect
        alert('Your account has been permanently deleted. All data has been removed from our servers.');
        window.location.href = '/';
      } else {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to delete account');
      }
    } catch (error) {
      console.error('Delete failed:', error);
      alert('Failed to delete account. Please try again.');
    } finally {
      setDeleteLoading(false);
    }
  };

  // Check for new device login on component mount (only once)
  useEffect(() => {
    const checkNewDevice = async () => {
      try {
        const token = localStorage.getItem("creator_jwt");
        const userEmail = localStorage.getItem('user_email');

        if (!token || !userEmail) return;

        // Use the device detection hook
        await checkForNewDevice(userEmail);
      } catch (error) {
        console.error('Error checking new device:', error);
      }
    };

    // Only check once when component mounts and user data is loaded
    if (!loading && user) {
      checkNewDevice();
    }
  }, [loading, user]); // Run when user data is loaded

  // Add auto-refresh every 30 seconds
  useEffect(() => {
    if (!user?.email) return;

    // Initial load
    loadDevices(true);

    // Set up auto-refresh every 30 seconds (only check for new devices)
    const autoRefreshInterval = setInterval(() => {
      console.log('🔄 Auto-refreshing devices (checking for new devices only)...');
      loadDevices(true); // This will only trigger dialog for new devices, not reload existing ones
    }, 30000); // 30 seconds

    return () => {
      clearInterval(autoRefreshInterval);
    };
  }, [user?.email]);

  // Manual refresh function
  const handleManualRefresh = async () => {
    console.log('🔄 Manual force refresh triggered');
    setIsRefreshingDevices(true);
    await loadDevices(true);
    setIsRefreshingDevices(false);
  };

  // Device logout with warning function
  const handleDeviceLogout = (device: any) => {
    setDeviceToLogout(device);
    setShowLogoutWarning(true);
  };

  // Confirm device logout (only logout the specific device)
  const confirmDeviceLogout = async () => {
    if (!deviceToLogout) return;

    try {
      setLogoutLoading(deviceToLogout.id);
      const token = localStorage.getItem("creator_jwt");
      const userEmail = localStorage.getItem('user_email');

      if (!token || !userEmail) return;

      console.log('🔍 Logging out device:', deviceToLogout);
      console.log('🔍 Session ID being sent:', deviceToLogout.id);

      // Logout only the target device
      const response = await fetch('/api/auth/logout-device', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          userEmail: userEmail,
          sessionId: deviceToLogout.id,
          targetDeviceInfo: {
            device: deviceToLogout.device,
            browser: deviceToLogout.browser,
            os: deviceToLogout.os,
            location: deviceToLogout.location,
            ipAddress: deviceToLogout.ipAddress
          }
        })
      });

      console.log('🔍 Logout response status:', response.status);
      const responseData = await response.json();
      console.log('🔍 Logout response data:', responseData);

      if (response.ok) {
        console.log('🔒 Device logged out successfully:', deviceToLogout.device);
        alert(`Successfully logged out from ${deviceToLogout.device}.`);

        // Reload devices list to reflect the change
        await loadDevices();
      } else {
        console.error('Failed to logout device:', response.status, responseData);
        alert(`Failed to logout device: ${responseData.message || 'Unknown error'}`);
      }
    } catch (error) {
      console.error('Error logging out device:', error);
      alert('Failed to logout device. Please try again.');
    } finally {
      setLogoutLoading(null);
      setShowLogoutWarning(false);
      setDeviceToLogout(null);
    }
  };

  // Cancel device logout
  const cancelDeviceLogout = () => {
    setShowLogoutWarning(false);
    setDeviceToLogout(null);
    setLogoutLoading(null);
  };

  // 2FA Functions
  const handle2FASetup = async () => {
    setTwoFactorLoading(true);
    try {
      const token = localStorage.getItem("creator_jwt");
      const userEmail = localStorage.getItem('user_email');

      if (!token || !userEmail) {
        throw new Error('Authentication required');
      }

      const response = await fetch('/api/settings/2fa/setup', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email: userEmail })
      });

      if (response.ok) {
        const data = await response.json();
        setTwoFactorSecret(data.secret);
        setTwoFactorQR(data.qr);
        setShow2FASetup(true);
      } else {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to setup 2FA');
      }
    } catch (error) {
      console.error('2FA setup failed:', error);
      alert(error instanceof Error ? error.message : 'Failed to setup 2FA');
    } finally {
      setTwoFactorLoading(false);
    }
  };

  const handle2FAVerify = async () => {
    if (!twoFactorCode || twoFactorCode.length !== 6) {
      alert('Please enter a valid 6-digit code');
      return;
    }

    setTwoFactorLoading(true);
    try {
      const token = localStorage.getItem("creator_jwt");
      const userEmail = localStorage.getItem('user_email');

      if (!token || !userEmail) {
        throw new Error('Authentication required');
      }

      const response = await fetch('/api/settings/2fa/verify', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email: userEmail,
          code: twoFactorCode
        })
      });

      if (response.ok) {
        alert('Two-factor authentication enabled successfully!');
        setShow2FASetup(false);
        setShow2FAVerify(false);
        setTwoFactorCode('');
        setTwoFactorSecret('');
        setTwoFactorQR('');

        // Refresh user data to update 2FA status
        window.location.reload();
      } else {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Invalid verification code');
      }
    } catch (error) {
      console.error('2FA verification failed:', error);
      alert(error instanceof Error ? error.message : 'Failed to verify 2FA');
    } finally {
      setTwoFactorLoading(false);
    }
  };

  const handle2FADisable = async () => {
    if (!twoFactorCode || twoFactorCode.length !== 6) {
      alert('Please enter a valid 6-digit code');
      return;
    }

    setTwoFactorLoading(true);
    try {
      const token = localStorage.getItem("creator_jwt");
      const userEmail = localStorage.getItem('user_email');

      if (!token || !userEmail) {
        throw new Error('Authentication required');
      }

      const response = await fetch('/api/settings/2fa/disable', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email: userEmail,
          code: twoFactorCode
        })
      });

      if (response.ok) {
        alert('Two-factor authentication disabled successfully!');
        setShow2FAVerify(false);
        setTwoFactorCode('');

        // Refresh user data to update 2FA status
        window.location.reload();
      } else {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Invalid verification code');
      }
    } catch (error) {
      console.error('2FA disable failed:', error);
      alert(error instanceof Error ? error.message : 'Failed to disable 2FA');
    } finally {
      setTwoFactorLoading(false);
    }
  };

  const handlePasswordChange = async () => {
    if (!passwordForm.email || !/^\S+@\S+\.\S+$/.test(passwordForm.email)) {
      alert('Please enter a valid email address');
      return;
    }

    setPasswordChangeLoading(true);
    try {
      const token = localStorage.getItem("creator_jwt");

      if (!token) {
        throw new Error('Authentication required');
      }

      // Send verification code to email
      const codeResponse = await fetch('/api/auth/send-password-reset-code', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email: passwordForm.email
        })
      });

      if (codeResponse.ok) {
        setShowVerificationDialog(true);
        setShowPasswordDialog(false);
      } else {
        const errorData = await codeResponse.json();
        throw new Error(errorData.message || 'Failed to send verification code');
      }
    } catch (error) {
      console.error('Password reset failed:', error);
      alert(error instanceof Error ? error.message : 'Failed to send verification code');
    } finally {
      setPasswordChangeLoading(false);
    }
  };

  const handleVerifyAndChangePassword = async () => {
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      alert('New passwords do not match!');
      return;
    }

    if (passwordForm.newPassword.length < 8) {
      alert('Password must be at least 8 characters long!');
      return;
    }

    setPasswordChangeLoading(true);
    try {
      const token = localStorage.getItem("creator_jwt");

      if (!token) {
        throw new Error('Authentication required');
      }

      // Verify code and change password
      const response = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email: passwordForm.email,
          newPassword: passwordForm.newPassword,
          verificationCode: passwordForm.verificationCode
        })
      });

      if (response.ok) {
        alert('Password changed successfully! You will need to log in again.');
        setShowVerificationDialog(false);
        setPasswordForm({
          email: '',
          newPassword: '',
          confirmPassword: '',
          verificationCode: ''
        });
        // Redirect to login page
        localStorage.removeItem('creator_jwt');
        localStorage.removeItem('user_email');
        window.location.href = '/auth/login';
      } else {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to change password');
      }
    } catch (error) {
      console.error('Password change failed:', error);
      alert(error instanceof Error ? error.message : 'Failed to change password');
    } finally {
      setPasswordChangeLoading(false);
    }
  };

  const handleNewDeviceConfirm = async () => {
    await confirmNewDevice();
  };



  useEffect(() => {
    if (user?.notificationPreferences) {
      setNotifications({
        copyrightMatches: user.notificationPreferences.copyrightMatches ?? true,
        weeklyReports: user.notificationPreferences.weeklyReports ?? true,
        promotionalEmails: user.notificationPreferences.promotionalEmails ?? false,
        securityAlerts: user.notificationPreferences.securityAlerts ?? true,
      });
    }
  }, [user?.notificationPreferences]);

  const handleNotificationChange = async (key: keyof typeof notifications) => {
    const updated = {
      ...notifications,
      [key]: !notifications[key]
    };

    setNotifications(updated);

    try {
      const token = localStorage.getItem("creator_jwt");
      const response = await fetch('/api/settings/notification-preferences', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email: user?.email,
          preferences: updated
        })
      });

      if (!response.ok) {
        throw new Error('Failed to save preferences');
      }
    } catch (error) {
      console.error('Error saving notification preferences:', error);
      // Revert on error
      setNotifications(notifications);
      alert('Failed to save notification preferences');
    }
  };

  const isPremiumUser = user?.plan && user.plan !== 'free';

  if (loading || !user) {
    return (
      <div className="space-y-8 animate-in fade-in duration-500">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <Skeleton className="h-[100px] w-full rounded-xl" />
            <Skeleton className="h-[400px] w-full rounded-xl" />
            <Skeleton className="h-[300px] w-full rounded-xl" />
          </div>
          <div className="space-y-8">
            <Skeleton className="h-[200px] w-full rounded-xl" />
            <Skeleton className="h-[500px] w-full rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Creator Dashboard</h1>
          <p className="text-muted-foreground">Manage your account settings and preferences</p>
        </div>
      </div>

      <div className="grid gap-6">
        {/* Account Information */}
        <Card>
          <CardHeader>
            <CardTitle>Account Information</CardTitle>
            <CardDescription>
              Your basic account details and profile information
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2 flex items-center gap-4 mb-4">
                <div className="relative group">
                  <div className="w-20 h-20 rounded-full overflow-hidden border-2 border-primary/20 bg-muted">
                    {/* Use image or avatar from user object, fallback to placeholder */}
                    <img
                      src={user?.youtubeChannel?.thumbnail || user?.avatar || user?.image || "https://placehold.co/128x128.png"}
                      alt="Profile"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <button
                    onClick={() => setShowProfileDialog(true)}
                    className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity rounded-full cursor-pointer"
                  >
                    <span className="text-white text-xs font-medium">Edit</span>
                  </button>
                </div>
                <div>
                  <h3 className="font-semibold text-lg">{user?.name || 'Creator'}</h3>
                  <Button
                    variant="link"
                    className="p-0 h-auto text-sm text-blue-400 hover:text-blue-300"
                    onClick={() => setShowProfileDialog(true)}
                  >
                    Change Profile Photo
                  </Button>
                </div>
              </div>

              <div>
                <Label htmlFor="name">Full Name</Label>
                <p className="text-sm text-muted-foreground mt-1">{user?.name || 'Not provided'}</p>
              </div>
              <div>
                <Label htmlFor="email">Email Address</Label>
                <p className="text-sm text-muted-foreground mt-1">{user?.email}</p>
              </div>
            </div>

            {user?.youtubeChannel && (
              <div className="border-t pt-4">
                <h4 className="font-semibold mb-2">Connected YouTube Channel</h4>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-red-500 rounded-full flex items-center justify-center">
                    <span className="text-white font-bold text-sm">YT</span>
                  </div>
                  <div>
                    <p className="font-medium">{user.youtubeChannel.title}</p>
                    <p className="text-sm text-muted-foreground">Channel ID: {user.youtubeChannel.id}</p>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>


        {/* Notification Settings */}
        <Card>
          <CardHeader>
            <CardTitle>Professional Notification Preferences</CardTitle>
            <CardDescription>
              Choose how and when you want to be notified about account activity
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {/* Preference: Security */}
            <div className="p-4 rounded-xl border bg-card hover:bg-accent/5 transition-colors cursor-pointer" onClick={() => handleNotificationChange('copyrightMatches')}>
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Security</p>
                <div className={`w-2 h-2 rounded-full ${notifications.copyrightMatches ? 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]' : 'bg-gray-600'}`} />
              </div>
              <h4 className="font-semibold mb-1">Copyright Matches</h4>
              <p className="text-xs text-muted-foreground mb-4 leading-relaxed">Get instant alerts for any content violations.</p>
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium">{notifications.copyrightMatches ? 'Active' : 'Muted'}</span>
                <RealTimeSwitch
                  checked={notifications.copyrightMatches}
                  onCheckedChange={() => handleNotificationChange('copyrightMatches')}
                />
              </div>
            </div>

            {/* Preference: Security */}
            <div className="p-4 rounded-xl border bg-card hover:bg-accent/5 transition-colors cursor-pointer" onClick={() => handleNotificationChange('securityAlerts')}>
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Security</p>
                <div className={`w-2 h-2 rounded-full ${notifications.securityAlerts ? 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]' : 'bg-gray-600'}`} />
              </div>
              <h4 className="font-semibold mb-1">Security Alerts</h4>
              <p className="text-xs text-muted-foreground mb-4 leading-relaxed">Notifications about new logins and security changes.</p>
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium">{notifications.securityAlerts ? 'Active' : 'Muted'}</span>
                <RealTimeSwitch
                  checked={notifications.securityAlerts}
                  onCheckedChange={() => handleNotificationChange('securityAlerts')}
                />
              </div>
            </div>

            {/* Preference: Reports */}
            <div className="p-4 rounded-xl border bg-card hover:bg-accent/5 transition-colors cursor-pointer" onClick={() => handleNotificationChange('weeklyReports')}>
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Reports</p>
                <div className={`w-2 h-2 rounded-full ${notifications.weeklyReports ? 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]' : 'bg-gray-600'}`} />
              </div>
              <h4 className="font-semibold mb-1">Weekly Summary</h4>
              <p className="text-xs text-muted-foreground mb-4 leading-relaxed">Condensed insights into your channel protection.</p>
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium">{notifications.weeklyReports ? 'Active' : 'Muted'}</span>
                <RealTimeSwitch
                  checked={notifications.weeklyReports}
                  onCheckedChange={() => handleNotificationChange('weeklyReports')}
                />
              </div>
            </div>

            {/* Preference: Marketing */}
            <div className="p-4 rounded-xl border bg-card hover:bg-accent/5 transition-colors cursor-pointer" onClick={() => handleNotificationChange('promotionalEmails')}>
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Marketing</p>
                <div className={`w-2 h-2 rounded-full ${notifications.promotionalEmails ? 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]' : 'bg-gray-600'}`} />
              </div>
              <h4 className="font-semibold mb-1">Tips & News</h4>
              <p className="text-xs text-muted-foreground mb-4 leading-relaxed">Stay updated with latest features and tips.</p>
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium">{notifications.promotionalEmails ? 'Active' : 'Muted'}</span>
                <RealTimeSwitch
                  checked={notifications.promotionalEmails}
                  onCheckedChange={() => handleNotificationChange('promotionalEmails')}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Security Settings */}
        <Card>
          <CardHeader>
            <CardTitle>Security Settings</CardTitle>
            <CardDescription>
              Manage your account security and password
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Change Password</Label>
                <p className="text-sm text-muted-foreground">
                  Update your account password for better security
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowPasswordDialog(true)}
                className="flex items-center gap-2"
              >
                Change Password
              </Button>
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Two-Factor Authentication</Label>
                <p className="text-sm text-muted-foreground">
                  {user?.twoFactorEnabled ? 'Enabled' : 'Add an extra layer of security to your account'}
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={user?.twoFactorEnabled ? () => setShow2FAVerify(true) : handle2FASetup}
                disabled={twoFactorLoading}
                className="flex items-center gap-2"
              >
                {twoFactorLoading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current"></div>
                    {user?.twoFactorEnabled ? 'Disabling...' : 'Setting up...'}
                  </>
                ) : (
                  user?.twoFactorEnabled ? 'Disable 2FA' : 'Setup 2FA'
                )}
              </Button>
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Login History</Label>
                <p className="text-sm text-muted-foreground">
                  View your recent login activity
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setShowLoginHistoryDialog(true);
                  loadLoginHistory();
                }}
              >
                View History
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Platform Connections */}
        <Card>
          <CardHeader>
            <CardTitle>Platform Connections</CardTitle>
            <CardDescription>
              Manage your connected social media platforms
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-red-500 rounded-lg flex items-center justify-center">
                  <Youtube className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="font-medium">YouTube</p>
                  <p className="text-sm text-muted-foreground">
                    {(user?.youtubeChannel || user?.youtubeChannelId) ? 'Connected' : 'Not connected'}
                  </p>
                  {user?.youtubeChannel && (
                    <div className="flex items-center gap-2 mt-1">
                      <Youtube className="w-4 h-4 text-red-500" />
                      <span className="text-xs text-muted-foreground">{user.youtubeChannel.title}</span>
                    </div>
                  )}
                </div>
              </div>
              <div className="flex gap-2">
                {(user?.youtubeChannel || user?.youtubeChannelId) ? (
                  <>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setShowYouTubeManageDialog(true)}
                    >
                      Manage
                    </Button>
                    <Button variant="destructive" size="sm">
                      Disconnect
                    </Button>
                  </>
                ) : (
                  <Button variant="outline" size="sm">
                    Connect
                  </Button>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
                  <Instagram className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="font-medium">Instagram</p>
                  <p className="text-sm text-muted-foreground">Not connected</p>
                </div>
              </div>
              <Button variant="outline" size="sm">
                Connect
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Data & Privacy */}
        <Card>
          <CardHeader>
            <CardTitle>Data & Privacy</CardTitle>
            <CardDescription>
              Control your data and privacy settings
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Data Export</Label>
                <p className="text-sm text-muted-foreground">
                  Download all your data in a comprehensive format
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={handleExportData}
                disabled={exportLoading}
                className="flex items-center gap-2"
              >
                {exportLoading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current"></div>
                    Exporting...
                  </>
                ) : (
                  <>
                    <Download className="h-4 w-4" />
                    Export Data
                  </>
                )}
              </Button>
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Reset All Connections</Label>
                <p className="text-sm text-muted-foreground">
                  Logout from all devices and reset all platform connections
                </p>
              </div>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-orange-600 hover:text-orange-700 flex items-center gap-2"
                    disabled={resetLoading}
                  >
                    {resetLoading ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current"></div>
                        Resetting...
                      </>
                    ) : (
                      <>
                        <RefreshCcw className="h-4 w-4" />
                        Reset Connections
                      </>
                    )}
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle className="flex items-center gap-2">
                      <AlertTriangle className="h-5 w-5 text-orange-500" />
                      Reset All Connections
                    </AlertDialogTitle>
                    <AlertDialogDescription>
                      This action will immediately logout you from all devices and reset all platform connections (YouTube, Instagram, etc.).
                      You will need to log in again on each device and reconnect your platforms.
                      <br /><br />
                      <strong>This action cannot be undone.</strong>
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={handleResetConnections}
                      className="bg-orange-600 hover:bg-orange-700"
                    >
                      Reset All Connections
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Delete Account</Label>
                <p className="text-sm text-muted-foreground">
                  Permanently delete your account and all data
                </p>
              </div>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button
                    variant="destructive"
                    size="sm"
                    disabled={deleteLoading}
                    className="flex items-center gap-2"
                  >
                    {deleteLoading ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current"></div>
                        Deleting...
                      </>
                    ) : (
                      <>
                        <Trash2 className="h-4 w-4" />
                        Delete Account
                      </>
                    )}
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle className="flex items-center gap-2">
                      <AlertTriangle className="h-5 w-5 text-red-500" />
                      Delete Account
                    </AlertDialogTitle>
                    <AlertDialogDescription>
                      This action will permanently delete your account and all associated data including:
                      <br /><br />
                      • All your analytics and reports<br />
                      • Platform connections (YouTube, Instagram)<br />
                      • Copyright infringement data<br />
                      • Account settings and preferences<br />
                      • All uploaded content and scans<br /><br />
                      <strong>This action cannot be undone and all data will be permanently lost.</strong>
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={handleDeleteAccount}
                      className="bg-red-600 hover:bg-red-700"
                    >
                      Delete Account Permanently
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </CardContent>
        </Card>

        {/* Active Devices */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5" />
                  Active Devices
                  {user?.plan === 'free' && (
                    <Badge variant="secondary" className="text-xs">
                      Premium
                    </Badge>
                  )}
                </CardTitle>
                <CardDescription>
                  {user?.plan === 'free' && (
                    <span className="block text-sm text-orange-500 mt-1">
                      ⚠️ Upgrade to Premium to access device management features
                    </span>
                  )}
                </CardDescription>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  onClick={handleManualRefresh}
                  disabled={devicesLoading || isRefreshingDevices || user?.plan === 'free'}
                  variant="outline"
                  size="sm"
                  className="flex items-center gap-2"
                >
                  {isRefreshingDevices ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Force Refresh
                    </>
                  ) : (
                    <>
                      <RefreshCcw className="h-4 w-4" />
                      Force Refresh
                    </>
                  )}
                </Button>

              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">

            <div className="text-xs text-muted-foreground mb-3">
              Auto-refreshes every minute. New devices will appear automatically.
            </div>

            <div className="space-y-3">
              {devicesLoading ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-current mx-auto mb-4"></div>
                  <p className="text-sm text-muted-foreground">Loading active devices...</p>
                </div>
              ) : devices.length === 0 ? (
                <div className="text-center py-8">
                  <div className="w-12 h-12 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                    <span className="text-muted-foreground text-xl">📱</span>
                  </div>
                  <p className="text-sm text-muted-foreground">No active devices found</p>
                  <p className="text-xs text-muted-foreground mt-1">Your devices will appear here when you log in</p>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      console.log('🔄 Retrying device load...');
                      loadDevices();
                    }}
                    className="mt-4"
                  >
                    Retry
                  </Button>
                </div>
              ) : (
                devices.map((device, index) => (
                  <div
                    key={device.id || index}
                    className={`flex items-center justify-between p-3 rounded-lg border ${device.isCurrentSession
                      ? 'bg-green-500/10 dark:bg-green-500/20 border-green-500/30 dark:border-green-500/50'
                      : 'bg-muted/20 dark:bg-muted/30 border-border'
                      }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center ${device.isCurrentSession ? 'bg-green-500' : 'bg-blue-500'
                        }`}>
                        <span className="text-white text-xs font-bold">
                          {device.isCurrentSession ? '✓' : '📱'}
                        </span>
                      </div>
                      <div>
                        <div className="font-medium text-sm flex items-center gap-2">
                          <span>{device.device || 'Unknown Device'}</span>
                          {device.isCurrentSession && (
                            <Badge variant="secondary" className="text-xs">Current</Badge>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {device.browser} • {device.os} • {device.location}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {device.lastActive ? new Date(device.lastActive).toLocaleString() : 'Unknown time'}
                        </p>
                      </div>
                    </div>
                    {!device.isCurrentSession && (
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-red-600 hover:text-red-700"
                        disabled={logoutLoading === device.id}
                        onClick={() => handleDeviceLogout(device)}
                      >
                        {logoutLoading === device.id ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin mr-2" />
                            Logging out...
                          </>
                        ) : (
                          'Logout'
                        )}
                      </Button>
                    )}
                  </div>
                ))
              )}
            </div>

            <div className="pt-2 border-t">
              <p className="text-xs text-muted-foreground">
                You can logout from individual devices or use "Reset All Connections" to logout from all devices at once.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Subscription & Billing */}
        <PlanCard
          userPlan={user?.plan || 'free'}
          planExpiry={user?.planExpiry}
          userEmail={user?.email}
        />
      </div>

      {/* Password Change Dialog */}
      <AlertDialog open={showPasswordDialog} onOpenChange={setShowPasswordDialog}>
        <AlertDialogContent className="max-w-md">
          <AlertDialogHeader>
            <AlertDialogTitle>Reset Password</AlertDialogTitle>
            <AlertDialogDescription>
              We'll send a verification code to your email address to reset your password.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label htmlFor="email">Email Address</Label>
              <input
                id="email"
                type="email"
                value={passwordForm.email}
                onChange={(e) => setPasswordForm(prev => ({ ...prev, email: e.target.value }))}
                className="w-full mt-1 px-3 py-2 border border-input rounded-md bg-background"
                placeholder="Enter your email address"
              />
            </div>
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handlePasswordChange}
              disabled={passwordChangeLoading}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {passwordChangeLoading ? 'Sending Code...' : 'Send Verification Code'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Verification Code Dialog */}
      <AlertDialog open={showVerificationDialog} onOpenChange={setShowVerificationDialog}>
        <AlertDialogContent className="max-w-md">
          <AlertDialogHeader>
            <AlertDialogTitle>Verify Email Code</AlertDialogTitle>
            <AlertDialogDescription>
              Enter the verification code sent to your email address and choose a new password.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label htmlFor="verification-code">Verification Code</Label>
              <input
                id="verification-code"
                type="text"
                value={passwordForm.verificationCode}
                onChange={(e) => setPasswordForm(prev => ({ ...prev, verificationCode: e.target.value }))}
                className="w-full mt-1 px-3 py-2 border border-input rounded-md bg-background"
                placeholder="Enter 6-digit code"
                maxLength={6}
              />
            </div>
            <div>
              <Label htmlFor="new-password">New Password</Label>
              <input
                id="new-password"
                type="password"
                value={passwordForm.newPassword}
                onChange={(e) => setPasswordForm(prev => ({ ...prev, newPassword: e.target.value }))}
                className="w-full mt-1 px-3 py-2 border border-input rounded-md bg-background"
                placeholder="Enter new password"
              />
            </div>
            <div>
              <Label htmlFor="confirm-password">Confirm New Password</Label>
              <input
                id="confirm-password"
                type="password"
                value={passwordForm.confirmPassword}
                onChange={(e) => setPasswordForm(prev => ({ ...prev, confirmPassword: e.target.value }))}
                className="w-full mt-1 px-3 py-2 border border-input rounded-md bg-background"
                placeholder="Confirm new password"
              />
            </div>
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleVerifyAndChangePassword}
              disabled={passwordChangeLoading}
              className="bg-green-600 hover:bg-green-700"
            >
              {passwordChangeLoading ? 'Changing Password...' : 'Change Password'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* New Device Detection Dialog */}
      <AlertDialog open={showNewDeviceDialog} onOpenChange={dismissNewDeviceDialog}>
        <AlertDialogContent className="max-w-md">
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-orange-500" />
              New Device Detected
            </AlertDialogTitle>
            <AlertDialogDescription>
              We detected a login from a new device. Please verify this is you.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="space-y-4 py-4">
            {newDeviceInfo && (
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-muted/20 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                      <span className="text-white text-xs font-bold">💻</span>
                    </div>
                    <div>
                      <p className="font-medium text-sm">{newDeviceInfo.deviceName || 'Unknown Device'}</p>
                      <p className="text-xs text-muted-foreground">
                        {newDeviceInfo.browser} • {newDeviceInfo.os} • {newDeviceInfo.location}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(newDeviceInfo.timestamp).toLocaleString()}
                      </p>
                    </div>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground">
                  If this wasn't you, please change your password immediately to secure your account.
                </p>
              </div>
            )}
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel>This Wasn't Me</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleNewDeviceConfirm}
              className="bg-blue-600 hover:bg-blue-700"
            >
              Yes, This Was Me
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* 2FA Setup Dialog */}
      <AlertDialog open={show2FASetup} onOpenChange={setShow2FASetup}>
        <AlertDialogContent className="max-w-md">
          <AlertDialogHeader>
            <AlertDialogTitle>Setup Two-Factor Authentication</AlertDialogTitle>
            <AlertDialogDescription>
              Scan the QR code with your authenticator app to setup 2FA.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <div className="space-y-4">
            {twoFactorQR && (
              <div className="flex flex-col items-center space-y-3">
                <img src={twoFactorQR} alt="QR Code" className="w-48 h-48" />
                <p className="text-sm text-muted-foreground text-center">
                  Scan this QR code with Google Authenticator, Authy, or any TOTP app
                </p>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="2fa-code">Enter 6-digit code from your app</Label>
              <input
                id="2fa-code"
                type="text"
                value={twoFactorCode}
                onChange={(e) => setTwoFactorCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="000000"
                className="w-full px-3 py-2 border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-ring"
                maxLength={6}
              />
            </div>
          </div>

          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => {
              setShow2FASetup(false);
              setTwoFactorCode('');
              setTwoFactorSecret('');
              setTwoFactorQR('');
            }}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction onClick={handle2FAVerify} disabled={twoFactorLoading}>
              {twoFactorLoading ? 'Verifying...' : 'Verify & Enable'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* 2FA Disable Dialog */}
      <AlertDialog open={show2FAVerify} onOpenChange={setShow2FAVerify}>
        <AlertDialogContent className="max-w-md">
          <AlertDialogHeader>
            <AlertDialogTitle>Disable Two-Factor Authentication</AlertDialogTitle>
            <AlertDialogDescription>
              Enter your 6-digit code to disable 2FA.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="2fa-disable-code">Enter 6-digit code from your app</Label>
              <input
                id="2fa-disable-code"
                type="text"
                value={twoFactorCode}
                onChange={(e) => setTwoFactorCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="000000"
                className="w-full px-3 py-2 border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-ring"
                maxLength={6}
              />
            </div>
          </div>

          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => {
              setShow2FAVerify(false);
              setTwoFactorCode('');
            }}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction onClick={handle2FADisable} disabled={twoFactorLoading}>
              {twoFactorLoading ? 'Disabling...' : 'Disable 2FA'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Login History Dialog */}
      <AlertDialog open={showLoginHistoryDialog} onOpenChange={setShowLoginHistoryDialog}>
        <AlertDialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <AlertDialogHeader>
            <AlertDialogTitle>Login History</AlertDialogTitle>
            <AlertDialogDescription>
              View your recent login activity and sessions
            </AlertDialogDescription>
          </AlertDialogHeader>

          <div className="space-y-4">
            <div className="text-xs text-muted-foreground mb-3">
              💡 Shows your last 50 login sessions with device details and locations.
            </div>

            <div className="space-y-3">
              {loginHistoryLoading ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-current mx-auto mb-4"></div>
                  <p className="text-sm text-muted-foreground">Loading login history...</p>
                </div>
              ) : loginHistory.length === 0 ? (
                <div className="text-center py-8">
                  <div className="w-12 h-12 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                    <span className="text-muted-foreground text-xl">📊</span>
                  </div>
                  <p className="text-sm text-muted-foreground">No login history found</p>
                  <p className="text-xs text-muted-foreground mt-1">Your login history will appear here</p>
                </div>
              ) : (
                loginHistory.map((session, index) => (
                  <div
                    key={session.sessionId || index}
                    className={`flex items-center justify-between p-3 rounded-lg border ${session.isCurrentSession
                      ? 'bg-green-500/10 dark:bg-green-500/20 border-green-500/30 dark:border-green-500/50'
                      : 'bg-muted/20 dark:bg-muted/30 border-border'
                      }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center ${session.isCurrentSession ? 'bg-green-500' : 'bg-blue-500'
                        }`}>
                        <span className="text-white text-xs font-bold">
                          {session.isCurrentSession ? '✓' : '📱'}
                        </span>
                      </div>
                      <div>
                        <div className="font-medium text-sm flex items-center gap-2">
                          <span>{session.device || 'Unknown Device'}</span>
                          {session.isCurrentSession && (
                            <Badge variant="secondary" className="text-xs">Current</Badge>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {session.browser} • {session.os} • {session.location}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {session.lastActive ? new Date(session.lastActive).toLocaleString() : 'Unknown time'}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          IP: {session.ipAddress || 'Unknown'}
                        </p>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setShowLoginHistoryDialog(false)}>
              Close
            </AlertDialogCancel>
            <Button
              variant="outline"
              onClick={loadLoginHistory}
              disabled={loginHistoryLoading}
            >
              <RefreshCcw className={`h-4 w-4 mr-2 ${loginHistoryLoading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Device Logout Warning Dialog */}
      <AlertDialog open={showLogoutWarning} onOpenChange={setShowLogoutWarning}>
        <AlertDialogContent className="max-w-md">
          <AlertDialogHeader>
            <AlertDialogTitle>Confirm Logout</AlertDialogTitle>
            <AlertDialogDescription>
              You are about to logout from <strong>{deviceToLogout?.device}</strong>.
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={cancelDeviceLogout}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDeviceLogout} className="bg-red-600 hover:bg-red-700">
              Logout
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Profile Update Dialog */}
      <Dialog open={showProfileDialog} onOpenChange={setShowProfileDialog}>
        <DialogContent className="max-w-md bg-gray-900 border-gray-700">
          <DialogHeader>
            <DialogTitle className="text-white">Update Profile Photo</DialogTitle>
            <DialogDescription className="text-gray-400">
              Enter a URL for your new profile picture.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="profile-upload" className="text-white">Upload Image</Label>
              <div className="flex items-center justify-center w-full">
                <label htmlFor="profile-upload" className="flex flex-col items-center justify-center w-full h-32 border-2 border-gray-600 border-dashed rounded-lg cursor-pointer bg-gray-800 hover:bg-gray-700 transition-colors">
                  <div className="flex flex-col items-center justify-center pt-5 pb-6">
                    <svg className="w-8 h-8 mb-4 text-gray-400" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 20 16">
                      <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 13h3a3 3 0 0 0 0-6h-.025A5.56 5.56 0 0 0 16 6.5 5.5 5.5 0 0 0 5.207 5.021C5.137 5.017 5.071 5 5 5a4 4 0 0 0 0 8h2.167M10 15V6m0 0L8 8m2-2 2 2" />
                    </svg>
                    <p className="mb-2 text-sm text-gray-400"><span className="font-semibold">Click to upload</span> or drag and drop</p>
                    <p className="text-xs text-gray-500">PNG, JPG or GIF (MAX. 2MB)</p>
                  </div>
                  <input id="profile-upload" type="file" className="hidden" accept="image/*" onChange={handleFileChange} />
                </label>
              </div>
            </div>
            {newProfileImage && (
              <div className="flex justify-center mt-4">
                <div className="w-20 h-20 rounded-full overflow-hidden border-2 border-primary/20">
                  <img src={newProfileImage} alt="Preview" className="w-full h-full object-cover" />
                </div>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowProfileDialog(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleUpdateProfile}
              disabled={profileUpdateLoading || !newProfileImage}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {profileUpdateLoading ? 'Updating...' : 'Save Changes'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* YouTube Manage Dialog */}
      <AlertDialog open={showYouTubeManageDialog} onOpenChange={(open) => {
        setShowYouTubeManageDialog(open);
        if (!open) setShowChannelSettings(false);
      }}>
        <AlertDialogContent className="max-w-md">
          <AlertDialogHeader>
            <div className="flex items-center gap-2">
              {showChannelSettings && (
                <Button variant="ghost" size="sm" onClick={() => setShowChannelSettings(false)} className="p-1 h-auto mr-1">
                  ← Back
                </Button>
              )}
              <AlertDialogTitle className="flex items-center gap-2">
                <Youtube className="h-5 w-5 text-red-500" />
                {showChannelSettings ? 'Channel Guard Settings' : 'Manage YouTube Channel'}
              </AlertDialogTitle>
            </div>
            <AlertDialogDescription>
              {showChannelSettings
                ? 'Advanced protection and real-time security settings for your channel.'
                : 'Manage your connected YouTube channel settings and view channel information.'
              }
            </AlertDialogDescription>
          </AlertDialogHeader>

          <div className="space-y-4 py-4">
            {user?.youtubeChannel && (
              <>
                {!showChannelSettings ? (
                  <div className="space-y-3">
                    <div className="flex items-center gap-3 p-3 bg-muted/20 rounded-lg">
                      <Youtube className="w-8 h-8 text-red-500" />
                      <div>
                        <p className="font-medium">{user.youtubeChannel.title}</p>
                        <p className="text-sm text-muted-foreground">Channel ID: {user.youtubeChannel.id}</p>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">Channel Status:</span>
                        <Badge variant="default" className="bg-green-500">Connected</Badge>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">Connected Since:</span>
                        <span className="text-sm">Recently</span>
                      </div>
                    </div>

                    <div className="pt-3 border-t">
                      <p className="text-sm text-muted-foreground mb-3">
                        Channel management options:
                      </p>
                      <div className="space-y-2">
                        <Button
                          variant="outline"
                          size="sm"
                          className="w-full justify-start"
                          onClick={() => router.push('/dashboard/analytics')}
                        >
                          <Youtube className="w-4 h-4 mr-2" />
                          View Channel Analytics
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          className="w-full justify-start"
                          onClick={() => window.location.reload()}
                        >
                          <RefreshCcw className="w-4 h-4 mr-2" />
                          Refresh Dashboard (Real-time)
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          className="w-full justify-start text-green-400 border-green-500/30 hover:bg-green-500/10"
                          onClick={() => setShowChannelSettings(true)}
                        >
                          <Settings className="w-4 h-4 mr-2" />
                          Channel Settings (Advanced)
                        </Button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {/* Channel Guard UI embedded here */}
                    <div className="grid gap-3">
                      {/* Anti-Spam */}
                      <div className="p-3 rounded-lg border border-border/50 bg-card">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <Trash2 className="w-4 h-4 text-red-500" />
                            <span className="text-sm font-semibold">AI Anti-Spam</span>
                          </div>
                          <RealTimeSwitch
                            checked={channelGuard.antiSpam}
                            onCheckedChange={(val) => handleToggleChannelGuard('antiSpam', val)}
                          />
                        </div>
                        <p className="text-xs text-muted-foreground">Automatically hide phishing links and insults.</p>
                      </div>

                      {/* Copyright Alerts */}
                      <div className="p-3 rounded-lg border border-border/50 bg-card">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <AlertTriangle className="w-4 h-4 text-blue-400" />
                            <span className="text-sm font-semibold">Copyright Alerts</span>
                          </div>
                          <RealTimeSwitch
                            checked={channelGuard.copyrightAlerts}
                            onCheckedChange={(val) => handleToggleChannelGuard('copyrightAlerts', val)}
                          />
                        </div>
                        <p className="text-xs text-muted-foreground">Alerts for re-uploads of your content.</p>
                      </div>

                      {/* Real-Time Protection */}
                      <div className="p-3 rounded-lg border border-border/50 bg-card">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <Lock className="w-4 h-4 text-orange-500" />
                            <span className="text-sm font-semibold">Pro Protection</span>
                          </div>
                          <RealTimeSwitch
                            checked={channelGuard.realTimeProtection}
                            onCheckedChange={(val) => handleToggleChannelGuard('realTimeProtection', val)}
                          />
                        </div>
                        <p className="text-xs text-muted-foreground">Enable login alerts and IP monitoring.</p>
                      </div>

                      <Button
                        variant="secondary"
                        size="sm"
                        className="w-full mt-2 gap-2"
                        onClick={handleChannelSync}
                        disabled={isSyncing}
                      >
                        <RefreshCcw className={`w-3 h-3 ${isSyncing ? 'animate-spin' : ''}`} />
                        {isSyncing ? 'Syncing...' : 'Sync Now'}
                      </Button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>

          <AlertDialogFooter>
            <AlertDialogCancel>Close</AlertDialogCancel>
            {!showChannelSettings && (
              <Button variant="destructive" size="sm">
                Disconnect Channel
              </Button>
            )}
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
