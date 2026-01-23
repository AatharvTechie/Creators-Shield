'use client';

import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Shield, CheckCircle, XCircle } from 'lucide-react';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';

interface CookieSettingsDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

export function CookieSettingsDialog({ open, onOpenChange }: CookieSettingsDialogProps) {
    const [cookiesEnabled, setCookiesEnabled] = useState(false);

    useEffect(() => {
        // Load current preference
        const preference = localStorage.getItem('cs_cookie_consent');
        setCookiesEnabled(preference === 'all');
    }, [open]);

    const handleSave = () => {
        const newPreference = cookiesEnabled ? 'all' : 'rejected';
        localStorage.setItem('cs_cookie_consent', newPreference);

        // Dispatch event for other components to react
        window.dispatchEvent(new CustomEvent('cookie-preference-updated', { detail: newPreference }));

        onOpenChange(false);
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="bg-[#1e293b] border-blue-500/20 max-w-md">
                <DialogHeader>
                    <DialogTitle className="text-white flex items-center gap-2">
                        <Shield className="w-5 h-5 text-blue-400" />
                        Cookie Settings
                    </DialogTitle>
                    <DialogDescription className="text-gray-400">
                        Manage your cookie preferences for this website
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-6 py-4">
                    {/* Current Status */}
                    <div className="p-4 bg-blue-500/10 border border-blue-500/20 rounded-lg">
                        <div className="flex items-center gap-3">
                            {cookiesEnabled ? (
                                <CheckCircle className="w-5 h-5 text-green-400" />
                            ) : (
                                <XCircle className="w-5 h-5 text-red-400" />
                            )}
                            <div>
                                <p className="text-white font-medium text-sm">
                                    Cookies are currently {cookiesEnabled ? 'enabled' : 'disabled'}
                                </p>
                                <p className="text-gray-400 text-xs mt-1">
                                    {cookiesEnabled
                                        ? 'We use cookies to enhance your experience'
                                        : 'Some features may not work without cookies'}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Toggle Control */}
                    <div className="flex items-center justify-between p-4 bg-white/5 rounded-lg border border-white/10">
                        <div className="flex-1">
                            <Label htmlFor="cookie-toggle" className="text-white font-medium cursor-pointer">
                                Enable Cookies
                            </Label>
                            <p className="text-gray-400 text-xs mt-1">
                                Allow cookies for better functionality and personalization
                            </p>
                        </div>
                        <Switch
                            id="cookie-toggle"
                            checked={cookiesEnabled}
                            onCheckedChange={setCookiesEnabled}
                            className="data-[state=checked]:bg-blue-600"
                        />
                    </div>

                    {/* Information */}
                    <div className="text-xs text-gray-400 space-y-2">
                        <p>
                            <strong className="text-gray-300">What we use cookies for:</strong>
                        </p>
                        <ul className="list-disc pl-5 space-y-1">
                            <li>Maintaining your login session</li>
                            <li>Remembering your preferences</li>
                            <li>Analyzing site usage to improve our service</li>
                        </ul>
                    </div>
                </div>

                <DialogFooter>
                    <Button
                        variant="outline"
                        onClick={() => onOpenChange(false)}
                        className="border-gray-600 text-gray-400 hover:text-white"
                    >
                        Cancel
                    </Button>
                    <Button
                        onClick={handleSave}
                        className="bg-blue-600 hover:bg-blue-700 text-white"
                    >
                        Save Preferences
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
