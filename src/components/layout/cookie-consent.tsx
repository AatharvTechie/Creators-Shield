'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Shield, X, ShieldCheck, Settings } from 'lucide-react';
import { cn } from '@/lib/utils';

export function CookieConsent() {
    const [showBanner, setShowBanner] = useState(false);
    const [preference, setPreference] = useState<string | null>(null);

    useEffect(() => {
        // Check for existing preference
        const savedPreference = localStorage.getItem('cs_cookie_consent');
        if (!savedPreference) {
            // Delay showing banner for better UX
            const timer = setTimeout(() => setShowBanner(true), 1500);
            return () => clearTimeout(timer);
        } else {
            setPreference(savedPreference);
        }

        // Listen for manual triggers from settings
        const handleReopen = () => setShowBanner(true);
        window.addEventListener('reopen-cookie-settings', handleReopen);
        return () => window.removeEventListener('reopen-cookie-settings', handleReopen);
    }, []);

    const handleConsent = (type: 'all' | 'rejected') => {
        localStorage.setItem('cs_cookie_consent', type);
        setPreference(type);
        setShowBanner(false);

        // Dispatch event for other components to react to cookie state change
        window.dispatchEvent(new CustomEvent('cookie-preference-updated', { detail: type }));
    };

    if (!showBanner) return null;

    return (
        <div className="fixed bottom-0 left-0 right-0 z-[200] p-4 md:p-6 animate-in slide-in-from-bottom duration-500">
            <div className="max-w-4xl mx-auto bg-[#1e293b]/95 backdrop-blur-xl border border-blue-500/20 rounded-3xl shadow-2xl overflow-hidden p-6 md:p-8">
                <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
                    <div className="hidden md:flex shrink-0 w-12 h-12 rounded-2xl bg-blue-500/10 items-center justify-center text-blue-400">
                        <Shield className="w-6 h-6" />
                    </div>

                    <div className="flex-1 text-center md:text-left">
                        <h3 className="text-xl font-bold text-white mb-2 flex items-center justify-center md:justify-start gap-2">
                            <Shield className="w-5 h-5 md:hidden" />
                            We value your privacy
                        </h3>
                        <p className="text-gray-400 text-sm leading-relaxed mb-4">
                            We use cookies to enhance your browsing experience, serve personalized content, and analyze our traffic.
                            By clicking "Accept All", you consent to our use of cookies. Read our{' '}
                            <Link href="/legal/privacy" className="text-blue-400 hover:underline">Privacy Policy</Link> and{' '}
                            <Link href="/legal/terms" className="text-blue-400 hover:underline">Terms</Link> to learn more.
                        </p>

                        <div className="flex flex-wrap items-center justify-center md:justify-start gap-3">
                            <Button
                                onClick={() => handleConsent('all')}
                                className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-6 py-2 rounded-xl border-none"
                            >
                                Accept All
                            </Button>
                            <Button
                                variant="outline"
                                onClick={() => handleConsent('rejected')}
                                className="border-gray-600 text-gray-400 hover:border-gray-400 hover:text-white px-6 py-2 rounded-xl"
                            >
                                Reject All
                            </Button>
                        </div>
                    </div>

                    <button
                        onClick={() => setShowBanner(false)}
                        className="absolute top-4 right-4 text-gray-500 hover:text-white transition-colors"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>
            </div>
        </div>
    );
}
