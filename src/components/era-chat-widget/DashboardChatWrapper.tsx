'use client';

import React, { useEffect, useState } from 'react';
import ProfessionalChatWidget from './ProfessionalChatWidget';
import type { AutomationAlert } from '@/services/eraAutomationService';
import { startUserMonitoring, stopUserMonitoring, getActiveAlerts, dismissAlert as dismissAlertAction } from '@/app/actions/era';
import { AlertTriangle, CheckCircle, Info, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';

import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

interface DashboardChatWrapperProps {
  user: {
    id: string;
    name: string;
    email: string;
    preferences?: {
      language: 'en' | 'hi' | 'mixed';
      notification_frequency: 'real-time' | 'hourly' | 'daily';
      automation_level: 'basic' | 'advanced' | 'expert';
    };
  };
}

export default function DashboardChatWrapper({ user }: DashboardChatWrapperProps) {
  const [alerts, setAlerts] = useState<AutomationAlert[]>([]);
  const [showAlerts, setShowAlerts] = useState(false);
  const [isMonitoring, setIsMonitoring] = useState(false);

  useEffect(() => {
    // Start monitoring when component mounts
    startMonitoring();

    // Load existing alerts
    loadAlerts();

    return () => {
      // Stop monitoring when component unmounts
      stopMonitoring();
    };
  }, [user.id]);

  const startMonitoring = async () => {
    try {
      await startUserMonitoring(user.id);
      setIsMonitoring(true);
      console.log('Started ERA monitoring for user:', user.id);
    } catch (error) {
      console.error('Error starting monitoring:', error);
    }
  };

  const stopMonitoring = async () => {
    try {
      await stopUserMonitoring(user.id);
      setIsMonitoring(false);
      console.log('Stopped ERA monitoring for user:', user.id);
    } catch (error) {
      console.error('Error stopping monitoring:', error);
    }
  };

  const loadAlerts = async () => {
    try {
      const activeAlerts = await getActiveAlerts(user.id);
      setAlerts(activeAlerts);
    } catch (error) {
      console.error('Error loading alerts:', error);
    }
  };

  const dismissAlert = async (alertId: string) => {
    try {
      await dismissAlertAction(alertId);
      setAlerts(prev => prev.filter(alert => alert.id !== alertId));
    } catch (error) {
      console.error('Error dismissing alert:', error);
    }
  };

  const getAlertIcon = (type: AutomationAlert['type'], severity: AutomationAlert['severity']) => {
    switch (severity) {
      case 'critical':
        return <AlertTriangle className="w-4 h-4 text-destructive" />;
      case 'high':
        return <AlertTriangle className="w-4 h-4 text-orange-500" />;
      case 'medium':
        return <Info className="w-4 h-4 text-yellow-500" />;
      case 'low':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      default:
        return <Info className="w-4 h-4 text-muted-foreground" />;
    }
  };

  const getSeverityColor = (severity: AutomationAlert['severity']) => {
    switch (severity) {
      case 'critical':
        return 'bg-destructive text-destructive-foreground';
      case 'high':
        return 'bg-orange-500 text-white';
      case 'medium':
        return 'bg-yellow-500 text-black';
      case 'low':
        return 'bg-green-500 text-white';
      default:
        return 'bg-secondary text-secondary-foreground';
    }
  };

  const formatAlertTime = (timestamp: Date) => {
    const now = new Date();
    const diff = now.getTime() - timestamp.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (days > 0) return `${days}d ago`;
    if (hours > 0) return `${hours}h ago`;
    if (minutes > 0) return `${minutes}m ago`;
    return 'Just now';
  };

  return (
    <TooltipProvider>
      <div className="relative">
        {/* Alert Notification Bell */}
        {alerts.length > 0 && (
          <div className="fixed top-4 right-20 z-40">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  onClick={() => setShowAlerts(!showAlerts)}
                  variant="outline"
                  size="sm"
                  className="relative bg-card border-border hover:bg-accent"
                >
                  <Info className="w-4 h-4" />
                  {alerts.length > 0 && (
                    <Badge className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-destructive text-destructive-foreground text-xs flex items-center justify-center p-0">
                      {alerts.length > 9 ? '9+' : alerts.length}
                    </Badge>
                  )}
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>{alerts.length} active alert{alerts.length !== 1 ? 's' : ''}</p>
              </TooltipContent>
            </Tooltip>
          </div>
        )}

        {/* Alerts Panel */}
        {showAlerts && alerts.length > 0 && (
          <div className="fixed top-16 right-4 z-40 w-96">
            <Card className="bg-card border-border shadow-lg">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">Active Alerts</CardTitle>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowAlerts(false)}
                    className="w-6 h-6 p-0"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <ScrollArea className="max-h-96">
                  <div className="space-y-2 p-4 pt-0">
                    {alerts.map((alert) => (
                      <div
                        key={alert.id}
                        className="flex items-start space-x-3 p-3 rounded-lg bg-secondary/50 border border-border"
                      >
                        <div className="flex-shrink-0 mt-0.5">
                          {getAlertIcon(alert.type, alert.severity)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between mb-1">
                            <h4 className="text-sm font-medium text-card-foreground truncate">
                              {alert.title}
                            </h4>
                            <Badge className={`text-xs ${getSeverityColor(alert.severity)}`}>
                              {alert.severity}
                            </Badge>
                          </div>
                          <p className="text-xs text-muted-foreground mb-2">
                            {alert.message}
                          </p>
                          <div className="flex items-center justify-between">
                            <span className="text-xs text-muted-foreground">
                              {formatAlertTime(alert.timestamp)}
                            </span>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => dismissAlert(alert.id)}
                              className="h-6 px-2 text-xs"
                            >
                              Dismiss
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </div>
        )}


        {/* Main Chat Widget */}
        <ProfessionalChatWidget user={user} />

        {/* Background Automation Status */}
        {user.preferences?.automation_level === 'expert' && (
          <div className="fixed bottom-6 left-6 z-30">
            <Card className="bg-card/90 backdrop-blur-sm border-border">
              <CardContent className="p-3">
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                  <span className="text-xs text-muted-foreground">
                    ERA Automation Active
                  </span>
                </div>
                <div className="text-xs text-muted-foreground mt-1">
                  Monitoring: Analytics • Violations • Trends • Integrations
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </TooltipProvider>
  );
}