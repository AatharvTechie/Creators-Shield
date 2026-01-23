'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Youtube, CheckCircle, RefreshCcw, Trash2 } from 'lucide-react';
import { useDashboardData } from '@/app/dashboard/dashboard-context';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';

interface Channel {
    _id: string;
    platform: string;
    status: 'connected' | 'disabled';
    data: {
        channelId: string;
        subscribers?: number;
        views?: number;
        videos?: number;
        title?: string;
    };
    connectedAt: string;
}

export function ChannelSwitcher() {
    const [channels, setChannels] = useState<Channel[]>([]);
    const [loading, setLoading] = useState(true);
    const [switching, setSwitching] = useState(false);
    const [showDisconnectDialog, setShowDisconnectDialog] = useState(false);
    const [channelToDisconnect, setChannelToDisconnect] = useState<Channel | null>(null);
    const { setAutoConnecting, refresh } = useDashboardData();

    useEffect(() => {
        fetchChannels();
    }, []);

    const fetchChannels = async () => {
        try {
            const token = localStorage.getItem('creator_jwt');
            if (!token) return;

            const response = await fetch('/api/platform/channels', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (response.ok) {
                const data = await response.json();
                setChannels(data.channels || []);
            }
        } catch (error) {
            console.error('Error fetching channels:', error);
        } finally {
            setLoading(false);
        }
    };

    const switchChannel = async (channelId: string) => {
        try {
            setSwitching(true);
            setAutoConnecting?.(true);

            const token = localStorage.getItem('creator_jwt');
            if (!token) return;

            const response = await fetch('/api/platform/switch', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ channelId })
            });

            if (response.ok) {
                // Force complete dashboard refresh
                await fetchChannels();

                // Small delay to ensure backend updates
                await new Promise(resolve => setTimeout(resolve, 500));

                // Trigger full dashboard data refresh
                await refresh?.();
            }
        } catch (error) {
            console.error('Error switching channel:', error);
        } finally {
            setSwitching(false);
            setAutoConnecting?.(false);
        }
    };

    const disconnectChannel = async () => {
        if (!channelToDisconnect) return;

        try {
            const token = localStorage.getItem('creator_jwt');
            if (!token) return;

            const response = await fetch('/api/platform/disconnect', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ channelId: channelToDisconnect.data.channelId })
            });

            if (response.ok) {
                await fetchChannels();
                setShowDisconnectDialog(false);
                setChannelToDisconnect(null);

                // If we disconnected the active channel, refresh dashboard
                if (channelToDisconnect.status === 'connected') {
                    await refresh?.();
                }
            }
        } catch (error) {
            console.error('Error disconnecting channel:', error);
        }
    };

    // Show loading state or empty state, but don't hide completely
    if (loading) {
        return (
            <Card className="bg-blue-500/5 border-blue-500/30">
                <CardHeader>
                    <CardTitle className="text-white flex items-center gap-2">
                        <Youtube className="w-5 h-5 text-red-500" />
                        YouTube Channels
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-gray-400 text-sm">Loading channels...</p>
                </CardContent>
            </Card>
        );
    }

    if (channels.length === 0) return null;

    return (
        <>
            <Card className="bg-blue-500/5 border-blue-500/30">
                <CardHeader>
                    <CardTitle className="text-white flex items-center gap-2">
                        <Youtube className="w-5 h-5 text-red-500" />
                        YouTube Channels ({channels.length})
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                    {channels.map((channel) => (
                        <div
                            key={channel._id}
                            className={`p-4 rounded-lg border transition-all ${channel.status === 'connected'
                                    ? 'bg-green-500/10 border-green-500/30'
                                    : 'bg-gray-800/50 border-gray-700'
                                }`}
                        >
                            <div className="flex items-center justify-between">
                                <div className="flex-1">
                                    <div className="flex items-center gap-2 mb-1">
                                        <span className="text-white font-medium text-sm">
                                            {channel.data.title || channel.data.channelId}
                                        </span>
                                        {channel.status === 'connected' && (
                                            <Badge className="bg-green-600 text-white text-xs">
                                                <CheckCircle className="w-3 h-3 mr-1" />
                                                Active
                                            </Badge>
                                        )}
                                        {channel.status === 'disabled' && (
                                            <Badge variant="outline" className="text-gray-400 text-xs">
                                                Inactive
                                            </Badge>
                                        )}
                                    </div>
                                    <div className="text-xs text-gray-400">
                                        {channel.data.subscribers && (
                                            <span className="mr-3">{channel.data.subscribers.toLocaleString()} subscribers</span>
                                        )}
                                        Connected {new Date(channel.connectedAt).toLocaleDateString()}
                                    </div>
                                </div>
                                <div className="flex gap-2">
                                    {channel.status !== 'connected' && (
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            className="border-blue-500 text-blue-400 hover:bg-blue-500/10"
                                            onClick={() => switchChannel(channel.data.channelId)}
                                            disabled={switching}
                                        >
                                            <RefreshCcw className={`w-3 h-3 mr-1 ${switching ? 'animate-spin' : ''}`} />
                                            Switch
                                        </Button>
                                    )}
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        className="border-red-500 text-red-400 hover:bg-red-500/10"
                                        onClick={() => {
                                            setChannelToDisconnect(channel);
                                            setShowDisconnectDialog(true);
                                        }}
                                    >
                                        <Trash2 className="w-3 h-3 mr-1" />
                                        Disconnect
                                    </Button>
                                </div>
                            </div>
                        </div>
                    ))}
                </CardContent>
            </Card>

            {/* Disconnect Confirmation Dialog */}
            <Dialog open={showDisconnectDialog} onOpenChange={setShowDisconnectDialog}>
                <DialogContent className="bg-gray-900 border-gray-700">
                    <DialogHeader>
                        <DialogTitle className="text-white">Disconnect Channel</DialogTitle>
                        <DialogDescription className="text-gray-400">
                            Are you sure you want to disconnect this YouTube channel?
                        </DialogDescription>
                    </DialogHeader>
                    <div className="py-4">
                        <p className="text-white font-medium">
                            {channelToDisconnect?.data.title || channelToDisconnect?.data.channelId}
                        </p>
                        <p className="text-gray-400 text-sm mt-2">
                            You can reconnect this channel anytime.
                        </p>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setShowDisconnectDialog(false)}>
                            Cancel
                        </Button>
                        <Button
                            className="bg-red-600 hover:bg-red-700"
                            onClick={disconnectChannel}
                        >
                            Disconnect
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}
