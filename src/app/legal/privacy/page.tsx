'use client';

import React from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Shield, ArrowLeft } from 'lucide-react';

export default function PrivacyPolicy() {
    return (
        <div className="min-h-screen bg-[#0f172a] text-gray-200 py-20 px-4">
            <div className="max-w-4xl mx-auto">
                <div className="mb-12 flex items-center justify-between">
                    <Link href="/" className="flex items-center gap-2 text-blue-400 hover:text-blue-300 transition-colors">
                        <ArrowLeft className="w-5 h-5" />
                        <span>Back to Home</span>
                    </Link>
                    <div className="flex items-center gap-2">
                        <Shield className="w-8 h-8 text-blue-500" />
                        <span className="text-2xl font-bold text-white tracking-tight">CreatorShield</span>
                    </div>
                </div>

                <div className="bg-[#1e293b] rounded-3xl p-8 md:p-12 shadow-2xl border border-blue-500/10">
                    <h1 className="text-4xl font-extrabold text-white mb-8">Privacy Policy</h1>
                    <p className="text-gray-400 mb-8 italic">Last Updated: January 20, 2026</p>

                    <section className="mb-10">
                        <h2 className="text-2xl font-bold text-blue-300 mb-4">1. Introduction</h2>
                        <p className="mb-4 leading-relaxed">
                            At CreatorShield, we prioritize the protection of your intellectual property and your personal data. This Privacy Policy explains how we collect, use, and protect your information when you use our platform.
                        </p>
                    </section>

                    <section className="mb-10">
                        <h2 className="text-2xl font-bold text-blue-300 mb-4">2. Information We Collect</h2>
                        <ul className="list-disc pl-6 space-y-3 mb-4">
                            <li><strong>Account Information:</strong> Email, name, and profile details provided during registration.</li>
                            <li><strong>Platform Data:</strong> YouTube channel IDs, video metadata, and statistics required for monitoring.</li>
                            <li><strong>Usage Data:</strong> Information about how you interact with our dashboard and tools.</li>
                            <li><strong>Cookies:</strong> Small files used to maintain your session and preferences.</li>
                        </ul>
                    </section>

                    <section className="mb-10">
                        <h2 className="text-2xl font-bold text-blue-300 mb-4">3. How We Use Your Data</h2>
                        <p className="mb-4 leading-relaxed">
                            We use the collected information to:
                        </p>
                        <ul className="list-disc pl-6 space-y-3">
                            <li>Provide real-time copyright monitoring and infringement detection.</li>
                            <li>Automate DMCA takedown requests on your behalf.</li>
                            <li>Improve our AI models for better detection accuracy.</li>
                            <li>Communicate important security alerts and product updates.</li>
                        </ul>
                    </section>

                    <section className="mb-10">
                        <h2 className="text-2xl font-bold text-blue-300 mb-4">4. Data Sharing & Security</h2>
                        <p className="mb-4 leading-relaxed">
                            We never sell your data to third parties. We only share information with platforms (like YouTube) when necessary to execute takedown requests or fetch statistics. We use industry-standard encryption to secure your data.
                        </p>
                    </section>

                    <section className="mb-10">
                        <h2 className="text-2xl font-bold text-blue-300 mb-4">5. Your Rights</h2>
                        <p className="mb-4 leading-relaxed">
                            You have the right to access, export, or delete your personal information at any time. You can manage your data preferences directly from the settings page in your dashboard.
                        </p>
                    </section>

                    <section className="mb-10">
                        <h2 className="text-2xl font-bold text-blue-300 mb-4">6. Contact Us</h2>
                        <p className="mb-4 leading-relaxed">
                            If you have any questions about this Privacy Policy, please contact our privacy team at <Link href="mailto:privacy@creatorshield.com" className="text-blue-400 hover:underline">privacy@creatorshield.com</Link>.
                        </p>
                    </section>
                </div>

                <div className="mt-12 text-center text-gray-500 text-sm">
                    &copy; 2026 CreatorShield. All rights reserved.
                </div>
            </div>
        </div>
    );
}
