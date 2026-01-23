'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import { Loader2 } from 'lucide-react';

interface DashboardLoaderProps {
    text?: string;
    subtext?: string;
    className?: string;
}

export function DashboardLoader({ text = "Loading...", subtext, className }: DashboardLoaderProps) {
    return (
        <div className={cn("flex flex-col items-center justify-center p-8 space-y-4", className)}>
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
            <div className="relative w-12 h-12">
                <div className="absolute inset-0 border-4 border-primary/20 rounded-full"></div>
                <div className="absolute inset-0 border-4 border-t-transparent rounded-full loader-color-cycle" style={{ animationName: 'spin, color-cycle' }}></div>
            </div>
            {(text || subtext) && (
                <div className="text-center space-y-1">
                    {text && <p className="text-sm font-medium text-muted-foreground">{text}</p>}
                    {subtext && <p className="text-xs text-muted-foreground/80">{subtext}</p>}
                </div>
            )}
        </div>
    );
}
