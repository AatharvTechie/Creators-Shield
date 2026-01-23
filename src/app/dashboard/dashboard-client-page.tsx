
'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Activity } from "lucide-react";
import type { DashboardData } from "@/lib/types";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { ClientFormattedDate } from "@/components/ui/client-formatted-date";
import { useAuth } from '@/context/auth-context';
import { useDashboardData } from './dashboard-context';
import { useEffect } from 'react';
import { checkAndPlayPendingNotifications } from '@/lib/audio-notification-utils';

export default function DashboardClientPage({ initialData }: { initialData: DashboardData | null }) {
    const { user, loading: authLoading } = useAuth();
    const { activity, autoConnecting, loading: dashboardLoading } = useDashboardData();
    const isLoading = (authLoading && !initialData) || dashboardLoading || autoConnecting;

    // Check for pending audio notifications when dashboard loads
    useEffect(() => {
        if (user && !dashboardLoading) {
            checkAndPlayPendingNotifications();
        }
    }, [user, dashboardLoading]);

    if (isLoading && !initialData) {
        return (
            <div className="space-y-8 animate-in fade-in duration-500">
                <Card className="border-gray-800 bg-gray-900/50">
                    <CardHeader>
                        <Skeleton className="h-7 w-48 mb-2" />
                        <Skeleton className="h-4 w-full max-w-md" />
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {Array.from({ length: 5 }).map((_, i) => (
                                <div key={i} className="flex items-center justify-between py-4 border-b border-gray-800 last:border-0">
                                    <div className="flex gap-4 items-center">
                                        <Skeleton className="h-4 w-20" />
                                        <Skeleton className="h-4 w-64" />
                                    </div>
                                    <div className="flex gap-4 items-center">
                                        <Skeleton className="h-6 w-16 rounded-full" />
                                        <Skeleton className="h-4 w-24" />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </div>
        );
    }

    if (!user && !isLoading) {
        return (
            <Card className="text-center w-full max-w-lg mx-auto">
                <CardHeader>
                    <CardTitle>Welcome to CreatorShield</CardTitle>
                    <CardDescription>To get started, please sign in.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Button onClick={() => {
                        window.location.href = '/auth/login';
                    }}>
                        <Activity className="mr-2 h-5 w-5" />
                        Sign In
                    </Button>
                </CardContent>
            </Card>
        )
    }

    return (
        <div className="space-y-8 animate-in fade-in duration-700">
            <Card>
                <CardHeader>
                    <CardTitle>Recent Activity</CardTitle>
                    <CardDescription>A log of recent automated scans and actions for your connected account.</CardDescription>
                </CardHeader>
                <CardContent>
                    {activity && activity.length > 0 ? (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Type</TableHead>
                                    <TableHead>Details</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead className="text-right">Date</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {activity.map((activity, index) => (
                                    <TableRow key={index}>
                                        <TableCell className="font-medium">{activity.type}</TableCell>
                                        <TableCell>{activity.details}</TableCell>
                                        <TableCell>
                                            <Badge variant={activity.variant as any}>{activity.status}</Badge>
                                        </TableCell>
                                        <TableCell className="text-right"><ClientFormattedDate dateString={activity.date} /></TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    ) : (
                        <div className="text-center py-10 text-muted-foreground">
                            <p>No recent activity to display.</p>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
