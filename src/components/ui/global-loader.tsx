'use client';

import React from 'react';
import { useDashboardData } from '@/app/dashboard/dashboard-context';

export function GlobalLoader() {
    const dashboardData = useDashboardData();
    const { user, autoConnecting } = dashboardData || {};

    if (!autoConnecting) return null;

    const firstName = user?.name ? user.name.split(' ')[0] : 'Creator';

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-background/60 backdrop-blur-xl transition-all duration-500 animate-in fade-in">
            <div className="flex flex-col items-center justify-center space-y-6 max-w-md w-full mx-4 text-center p-6">

                {/* Professional Ring Spinner */}
                <div className="relative w-16 h-16">
                    <style jsx>{`
                        @keyframes color-cycle {
                            0%, 100% { border-color: #00008B; border-top-color: transparent; }
                            33% { border-color: #800080; border-top-color: transparent; }
                            66% { border-color: #90EE90; border-top-color: transparent; }
                        }
                        .loader-color-cycle {
                            animation: spin 1s linear infinite, color-cycle 3s linear infinite;
                        }
                    `}</style>
                    <div className="absolute inset-0 border-4 border-primary/20 rounded-full"></div>
                    <div className="absolute inset-0 border-4 border-t-transparent rounded-full loader-color-cycle" style={{ animationName: 'spin, color-cycle' }}></div>
                    {/* Inner Pulse */}
                    <div className="absolute inset-0 m-5 bg-primary/20 rounded-full animate-pulse"></div>
                </div>

                <div className="space-y-2">
                    <h3 className="text-xl font-semibold text-foreground tracking-tight">
                        Guddu {firstName}, your data is loading, please wait...
                    </h3>
                    <div className="flex items-center justify-center gap-2 text-yellow-500/90 font-medium text-sm animate-pulse">
                        <span className="w-2 h-2 rounded-full bg-yellow-500"></span>
                        Don't switch the tab
                        <span className="w-2 h-2 rounded-full bg-yellow-500"></span>
                    </div>
                </div>
            </div>
        </div>
    );
}
