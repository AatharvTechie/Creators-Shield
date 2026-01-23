'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Progress } from '@/components/ui/progress';
import VoiceCommand from '@/components/era-chat-widget/VoiceCommand';
import { 
  Bot, 
  Zap, 
  TrendingUp, 
  Shield, 
  BarChart3, 
  Calendar, 
  Bell, 
  Settings,
  Play,
  Pause,
  RefreshCw,
  CheckCircle,
  AlertTriangle,
  Info,
  Users,
  Eye,
  Heart,
  DollarSign
} from 'lucide-react';

export default function ERAIPage() {
  const [automationStatus, setAutomationStatus] = useState({
    isActive: true,
    lastCheck: new Date(),
    totalChecks: 1247,
    alertsGenerated: 23,
    issuesResolved: 18
  });

  const [realTimeMetrics, setRealTimeMetrics] = useState({
    views: 125430,
    engagement: 8.7,
    revenue: 2340,
    subscribers: 15670
  });

  const [alerts, setAlerts] = useState([
    {
      id: 1,
      type: 'performance',
      severity: 'high',
      title: 'Views Spike Detected',
      message: 'Your latest video is performing 340% above average',
      timestamp: new Date(Date.now() - 5 * 60 * 1000),
      actionRequired: false
    },
    {
      id: 2,
      type: 'violation',
      severity: 'medium',
      title: 'Copyright Check',
      message: 'Background music in video #123 needs review',
      timestamp: new Date(Date.now() - 15 * 60 * 1000),
      actionRequired: true
    },
    {
      id: 3,
      type: 'trend',
      severity: 'low',
      title: 'Trending Opportunity',
      message: 'AI Tools topic is trending +45% in your niche',
      timestamp: new Date(Date.now() - 30 * 60 * 1000),
      actionRequired: false
    }
  ]);

  const [automationConfig, setAutomationConfig] = useState({
    analytics_alert: { enabled: true, frequency: '5min' },
    violation_check: { enabled: true, frequency: '15min' },
    trend_detection: { enabled: true, frequency: '30min' },
    report_generation: { enabled: true, frequency: 'weekly' },
    competitor_analysis: { enabled: false, frequency: 'daily' }
  });

  useEffect(() => {
    // Simulate real-time updates
    const interval = setInterval(() => {
      setRealTimeMetrics(prev => ({
        views: prev.views + Math.floor(Math.random() * 100),
        engagement: parseFloat((prev.engagement + (Math.random() - 0.5) * 0.1).toFixed(1)),
        revenue: prev.revenue + Math.floor(Math.random() * 10),
        subscribers: prev.subscribers + Math.floor(Math.random() * 5)
      }));
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const handleVoiceCommand = (command: string) => {
    console.log('Voice command received:', command);
    // In real implementation, this would process the command
  };

  const toggleAutomation = (type: string) => {
    setAutomationConfig(prev => ({
      ...prev,
      [type]: {
        ...prev[type as keyof typeof prev],
        enabled: !prev[type as keyof typeof prev].enabled
      }
    }));
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'high': return 'bg-red-500 text-white';
      case 'medium': return 'bg-yellow-500 text-black';
      case 'low': return 'bg-green-500 text-white';
      default: return 'bg-gray-500 text-white';
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'high': return <AlertTriangle className="w-4 h-4" />;
      case 'medium': return <Info className="w-4 h-4" />;
      case 'low': return <CheckCircle className="w-4 h-4" />;
      default: return <Bell className="w-4 h-4" />;
    }
  };

  const formatTime = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(minutes / 60);
    
    if (hours > 0) return `${hours}h ago`;
    if (minutes > 0) return `${minutes}m ago`;
    return 'Just now';
  };

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-card-foreground">ERA AI Manager</h1>
          <p className="text-muted-foreground">Your dedicated AI account manager for content creation</p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge className={`${automationStatus.isActive ? 'bg-green-500' : 'bg-red-500'} text-white`}>
            {automationStatus.isActive ? 'Active' : 'Inactive'}
          </Badge>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setAutomationStatus(prev => ({ ...prev, isActive: !prev.isActive }))}
          >
            {automationStatus.isActive ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          </Button>
        </div>
      </div>

      {/* Real-time Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Eye className="w-5 h-5 text-blue-500" />
              <div>
                <p className="text-sm text-muted-foreground">Views</p>
                <p className="text-2xl font-bold">{realTimeMetrics.views.toLocaleString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Heart className="w-5 h-5 text-red-500" />
              <div>
                <p className="text-sm text-muted-foreground">Engagement</p>
                <p className="text-2xl font-bold">{realTimeMetrics.engagement}%</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <DollarSign className="w-5 h-5 text-green-500" />
              <div>
                <p className="text-sm text-muted-foreground">Revenue</p>
                <p className="text-2xl font-bold">${realTimeMetrics.revenue}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Users className="w-5 h-5 text-purple-500" />
              <div>
                <p className="text-sm text-muted-foreground">Subscribers</p>
                <p className="text-2xl font-bold">{realTimeMetrics.subscribers.toLocaleString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="alerts">Alerts</TabsTrigger>
          <TabsTrigger value="automation">Automation</TabsTrigger>
          <TabsTrigger value="voice">Voice Control</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Automation Status */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Bot className="w-5 h-5" />
                  <span>Automation Status</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm">Total Checks</span>
                  <span className="font-bold">{automationStatus.totalChecks}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Alerts Generated</span>
                  <span className="font-bold">{automationStatus.alertsGenerated}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Issues Resolved</span>
                  <span className="font-bold">{automationStatus.issuesResolved}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Success Rate</span>
                  <span className="font-bold">
                    {Math.round((automationStatus.issuesResolved / automationStatus.alertsGenerated) * 100)}%
                  </span>
                </div>
                <Progress 
                  value={(automationStatus.issuesResolved / automationStatus.alertsGenerated) * 100} 
                  className="w-full"
                />
              </CardContent>
            </Card>

            {/* Recent Activity */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Zap className="w-5 h-5" />
                  <span>Recent Activity</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-48">
                  <div className="space-y-3">
                    <div className="flex items-center space-x-3 text-sm">
                      <div className="w-2 h-2 rounded-full bg-green-500" />
                      <span>Analytics check completed</span>
                      <span className="text-muted-foreground ml-auto">2m ago</span>
                    </div>
                    <div className="flex items-center space-x-3 text-sm">
                      <div className="w-2 h-2 rounded-full bg-blue-500" />
                      <span>Trend analysis updated</span>
                      <span className="text-muted-foreground ml-auto">5m ago</span>
                    </div>
                    <div className="flex items-center space-x-3 text-sm">
                      <div className="w-2 h-2 rounded-full bg-yellow-500" />
                      <span>Copyright scan initiated</span>
                      <span className="text-muted-foreground ml-auto">8m ago</span>
                    </div>
                    <div className="flex items-center space-x-3 text-sm">
                      <div className="w-2 h-2 rounded-full bg-purple-500" />
                      <span>Weekly report generated</span>
                      <span className="text-muted-foreground ml-auto">15m ago</span>
                    </div>
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="alerts" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Bell className="w-5 h-5" />
                <span>Active Alerts</span>
                <Badge variant="secondary">{alerts.length}</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {alerts.map((alert) => (
                  <div key={alert.id} className="flex items-start space-x-3 p-3 rounded-lg bg-secondary/50 border">
                    <div className="flex-shrink-0 mt-0.5">
                      {getSeverityIcon(alert.severity)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <h4 className="text-sm font-medium">{alert.title}</h4>
                        <Badge className={getSeverityColor(alert.severity)}>
                          {alert.severity}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mb-2">{alert.message}</p>
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-muted-foreground">
                          {formatTime(alert.timestamp)}
                        </span>
                        {alert.actionRequired && (
                          <Button variant="outline" size="sm">
                            Take Action
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="automation" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Settings className="w-5 h-5" />
                <span>Automation Configuration</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {Object.entries(automationConfig).map(([key, config]) => (
                  <div key={key} className="flex items-center justify-between p-3 rounded-lg border">
                    <div>
                      <h4 className="font-medium capitalize">
                        {key.replace('_', ' ')}
                      </h4>
                      <p className="text-sm text-muted-foreground">
                        Frequency: {config.frequency}
                      </p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge variant={config.enabled ? 'default' : 'secondary'}>
                        {config.enabled ? 'Enabled' : 'Disabled'}
                      </Badge>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => toggleAutomation(key)}
                      >
                        {config.enabled ? 'Disable' : 'Enable'}
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="voice" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Bot className="w-5 h-5" />
                <span>Voice Control</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <VoiceCommand onCommand={handleVoiceCommand} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="settings" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>ERA AI Settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-4">
                <div>
                  <h4 className="font-medium mb-2">Language Preference</h4>
                  <div className="flex space-x-2">
                    <Button variant="outline" size="sm">English</Button>
                    <Button variant="outline" size="sm">Hindi</Button>
                    <Button variant="outline" size="sm">Mixed</Button>
                  </div>
                </div>
                
                <div>
                  <h4 className="font-medium mb-2">Notification Frequency</h4>
                  <div className="flex space-x-2">
                    <Button variant="outline" size="sm">Real-time</Button>
                    <Button variant="outline" size="sm">Hourly</Button>
                    <Button variant="outline" size="sm">Daily</Button>
                  </div>
                </div>
                
                <div>
                  <h4 className="font-medium mb-2">Automation Level</h4>
                  <div className="flex space-x-2">
                    <Button variant="outline" size="sm">Basic</Button>
                    <Button variant="outline" size="sm">Advanced</Button>
                    <Button variant="outline" size="sm">Expert</Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}