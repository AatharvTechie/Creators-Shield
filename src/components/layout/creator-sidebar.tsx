
'use client';

import React from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Sidebar, SidebarContent, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarFooter } from "@/components/ui/sidebar";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { useDashboardData } from "@/app/dashboard/dashboard-context";
import { useYouTube } from "@/context/youtube-context";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Home,
  Activity,
  BarChart,
  FileVideo,
  ScanSearch,
  ShieldAlert,
  FileText,
  Settings,
  MessageSquare,
  Crown,
  Lock,
  Link2,
  LogOut,
  Gavel,
  Brain,
  Users
} from "lucide-react";

const NextLink = Link;

export function CreatorSidebar() {
  const pathname = usePathname();
  // const { isYouTubeConnected } = useYouTube(); // Removed in favor of dashboardData source of truth
  const dashboardData = useDashboardData();
  const [hasUnread, setHasUnread] = React.useState(false);
  const router = useRouter();

  const user = dashboardData?.user;
  const isLoading = dashboardData?.loading || false;

  // Use dashboard data as the single source of truth for connection status
  const isYouTubeConnected = dashboardData?.platformStatus?.activePlatform === 'youtube' || !!user?.youtubeChannel?.id;

  const creatorName = user?.youtubeChannel?.title || user?.displayName || user?.name || 'Creator';
  const avatar = user?.avatar || user?.image || user?.youtubeChannel?.thumbnail || "https://placehold.co/128x128.png";
  const avatarFallback = creatorName ? creatorName.charAt(0) : 'C';

  // New logout logic
  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      if (typeof window !== 'undefined') {
        localStorage.removeItem('creator_jwt');
        localStorage.removeItem('admin_jwt');
      }
      router.push('/auth/login');
    } catch (error) {
      console.error('Logout error:', error);
      if (typeof window !== 'undefined') {
        localStorage.removeItem('creator_jwt');
        localStorage.removeItem('admin_jwt');
      }
      router.push('/auth/login');
    }
  };

  // Check if user is premium
  const isPremium = user?.plan === 'yearly' || user?.plan === 'monthly';

  // Sidebar menu items - most features are now available without YouTube connection
  const menuItems = [
    {
      href: '/dashboard/overview',
      label: 'Overview',
      icon: Home,
      requiresConnection: false
    },
    {
      href: '/dashboard/activity',
      label: 'Activity Feed',
      icon: Activity,
      requiresConnection: false
    },
    {
      href: '/dashboard/analytics',
      label: 'Analytics',
      icon: BarChart,
      requiresConnection: true // Only analytics requires YouTube connection
    },
    {
      href: '/dashboard/content',
      label: 'My Content',
      icon: FileVideo,
      requiresConnection: false
    },
    {
      href: '/dashboard/monitoring',
      label: 'Web Monitoring',
      icon: ScanSearch,
      requiresConnection: false // Monitoring is available without YouTube
    },
    {
      href: '/dashboard/violations',
      label: 'Violations',
      icon: ShieldAlert,
      requiresConnection: false // Violations are available without YouTube
    },
    {
      href: '/dashboard/reports',
      label: 'Submit Report',
      icon: FileText,
      requiresConnection: false
    },
    {
      href: '/dashboard/feedback',
      label: 'Feedback & Support',
      icon: MessageSquare,
      requiresConnection: false
    },
    {
      href: '/dashboard/integrations',
      label: 'Integrations',
      icon: Link2,
      requiresConnection: false
    },
    // Legal Consultation - Premium only
    {
      href: '/dashboard/legal-consultation',
      label: 'Legal Consultation',
      icon: Gavel,
      requiresConnection: false,
      isPremium: true
    },
    // Predictive Analytics - Premium only
    {
      href: '/dashboard/predictive-analytics',
      label: 'Predictive Analytics',
      icon: Brain,
      requiresConnection: false,
      isPremium: true
    },
    // Team Management - Premium only
    {
      href: '/dashboard/team',
      label: 'Team Management',
      icon: Users,
      requiresConnection: false,
      isPremium: true
    },
  ];

  React.useEffect(() => {
    let interval: NodeJS.Timeout | undefined;
    async function checkUnread() {
      if (user?.uid) {
        try {
          const res = await fetch(`/api/feedback/unread?role=creator&creatorId=${user.uid}`);
          const data = await res.json();
          setHasUnread(!!data.hasUnread);
        } catch {
          setHasUnread(false);
        }
      }
    }
    checkUnread();
    interval = setInterval(checkUnread, 10000); // poll every 10s
    return () => interval && clearInterval(interval);
  }, [user?.uid]);

  const userPlan = user?.plan || 'free';

  // Check if user can access features that require YouTube connection
  // Only check this if data is loaded and user is connected
  const canAccessYouTubeFeatures = !isLoading && isYouTubeConnected;

  return (
    <Sidebar className="w-full sm:w-56 lg:w-60 xl:w-64">
      {/* Responsive Header */}
      <SidebarHeader className="p-3 sm:p-4 border-b border-gray-700/50">
        <div className="flex items-center gap-2 sm:gap-3">
          <NextLink
            href="/dashboard/settings"
            className="flex items-center gap-2 sm:gap-3 min-w-0 group hover:bg-sidebar-accent p-2 rounded-lg transition-colors duration-200 touch-target"
          >
            <div className="relative">
              <Avatar className="h-8 w-8 sm:h-10 sm:w-10 flex-shrink-0 ring-2 ring-primary/20">
                <AvatarImage src={avatar} data-ai-hint="profile picture" />
                <AvatarFallback className="text-xs sm:text-sm font-semibold">{avatarFallback}</AvatarFallback>
              </Avatar>
              {user?.youtubeChannel && (
                <div className="absolute -bottom-1 -right-1 w-3 h-3 sm:w-4 sm:h-4 bg-green-500 rounded-full border-2 border-background flex items-center justify-center">
                  <svg className="w-1.5 h-1.5 sm:w-2 sm:h-2 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                </div>
              )}
            </div>
            <div className="flex flex-col min-w-0 flex-1 justify-center">
              <span className="font-semibold text-sidebar-foreground truncate text-xs sm:text-sm">{creatorName}</span>
              <span className="text-xs text-muted-foreground truncate">Creator</span>
            </div>
          </NextLink>
        </div>
      </SidebarHeader>

      {/* Responsive Content */}
      <SidebarContent className="sidebar-scrollbar px-2 sm:px-3 mt-4 sm:mt-6">
        {isLoading ? (
          <div className="space-y-2">
            {menuItems.map((item, index) => (
              <div key={item.href} className="flex items-center gap-3 py-3 px-4 rounded-lg bg-muted/10">
                <Skeleton className="h-4 w-4 rounded" />
                <Skeleton className="h-4 flex-1" style={{ maxWidth: `${70 + Math.random() * 20}%` }} />
              </div>
            ))}
          </div>
        ) : (
          <SidebarMenu className="gap-2 sm:gap-3">
            {/* Main Menu Items */}
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              // Only disable if data is loaded and feature requires YouTube connection but user is not connected
              const isDisabled = !isLoading && item.requiresConnection && !canAccessYouTubeFeatures;

              return (
                <SidebarMenuItem key={item.href}>
                  <SidebarMenuButton
                    asChild
                    isActive={isActive}
                    disabled={isDisabled}
                    className="text-xs transition-all duration-200 hover:bg-sidebar-accent hover:scale-105 touch-target"
                  >
                    <NextLink
                      href={isDisabled ? '#' : item.href}
                      className="flex items-center gap-2 sm:gap-3 py-2 sm:py-3 px-3 sm:px-4 rounded-lg min-h-[44px]"
                    >
                      <Icon className="h-4 w-4 flex-shrink-0" />
                      <span className="truncate text-sm font-medium">{item.label}</span>
                      {isDisabled && <Lock className="h-3 w-3 ml-auto text-muted-foreground flex-shrink-0" />}
                      {item.isPremium && <Crown className="h-3 w-3 ml-auto text-yellow-400 flex-shrink-0" />}
                      {item.href === '/dashboard/feedback' && hasUnread && (
                        <Badge variant="destructive" className="ml-auto h-1.5 w-1.5 rounded-full p-0 flex-shrink-0" />
                      )}
                    </NextLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              );
            })}
          </SidebarMenu>
        )}
      </SidebarContent>

      {/* Responsive Footer */}
      <SidebarFooter className="border-t border-gray-700 p-2 sm:p-3 mt-4">
        <SidebarMenuButton
          asChild
          className="text-xs transition-colors duration-200 hover:bg-sidebar-accent touch-target"
        >
          <NextLink
            href="/dashboard/settings"
            className="flex items-center gap-2 py-2 px-2 sm:px-3 rounded-md min-h-[44px]"
          >
            <Settings className="h-4 w-4 flex-shrink-0" />
            <span className="truncate text-sm">Settings</span>
          </NextLink>
        </SidebarMenuButton>
        <SidebarMenuButton
          asChild
          className="text-xs transition-colors duration-200 hover:bg-red-500/10 hover:text-red-400 mt-2 touch-target"
        >
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 py-2 px-2 sm:px-3 rounded-md w-full text-left min-h-[44px]"
          >
            <LogOut className="h-4 w-4 flex-shrink-0" />
            <span className="truncate text-sm">Logout</span>
          </button>
        </SidebarMenuButton>
      </SidebarFooter>
    </Sidebar>
  );
}
