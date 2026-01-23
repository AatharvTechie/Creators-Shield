'use client';

import React from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Shield, ArrowLeft } from 'lucide-react';

export default function TermsOfService() {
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
                    <h1 className="text-4xl font-extrabold text-white mb-8">Terms of Service</h1>
                    <p className="text-gray-400 mb-8 italic">Last Updated: January 20, 2026</p>

                    <section className="mb-10">
                        <h2 className="text-2xl font-bold text-blue-300 mb-4">1. Acceptance of Terms</h2>
                        <p className="mb-4 leading-relaxed">
                            By accessing or using CreatorShield ("the Service"), you agree to be bound by these Terms of Service. If you do not agree to these terms, please do not use the Service.
                        </p>
                    </section>

                    <section className="mb-10">
                        <h2 className="text-2xl font-bold text-blue-300 mb-4">2. Description of Service</h2>
                        <p className="mb-4 leading-relaxed">
                            CreatorShield provides AI-powered content protection, copyright monitoring, and automated DMCA reporting tools for digital creators.
                        </p>
                    </section>

                    <section className="mb-10">
                        <h2 className="text-2xl font-bold text-blue-300 mb-4">3. User Obligations</h2>
                        <p className="mb-4 leading-relaxed">
                            As a user, you agree to:
                        </p>
                        <ul className="list-disc pl-6 space-y-3">
                            <li>Provide accurate information about your identity and content ownership.</li>
                            <li>Only issue takedown requests for content you own or are legally authorized to represent.</li>
                            <li>Maintain the security of your account credentials.</li>
                            <li>Not use the Service for any illegal or malicious activity.</li>
                        </ul>
                    </section>

                    <section className="mb-10">
                        <h2 className="text-2xl font-bold text-blue-300 mb-4">4. Plan Limitations</h2>
                        <p className="mb-4 leading-relaxed">
                            Usage of the Service is subject to the limits of your selected plan (Trial, Monthly, or Yearly). Exceeding these limits may require an upgrade or temporary suspension of monitoring activities.
                        </p>
                    </section>

                    <section className="mb-10">
                        <h2 className="text-2xl font-bold text-blue-300 mb-4">5. Intellectual Property</h2>
                        <p className="mb-4 leading-relaxed">
                            You retain all rights to your content. CreatorShield claims no ownership over the material you protect using our platform. The Service itself, including its software and AI models, remains the property of CreatorShield.
                        </p>
                    </section>

                    <section className="mb-10">
                        <h2 className="text-2xl font-bold text-blue-300 mb-4">6. Limitation of Liability</h2>
                        <p className="mb-4 leading-relaxed">
                            CreatorShield is a monitoring and reporting tool. While we strive for 100% accuracy, we do not guarantee the successful removal of all infringing content by third-party platforms.
                        </p>
                    </section>

                    <section className="mb-10">
                        <h2 className="text-2xl font-bold text-blue-300 mb-4">7. Termination</h2>
                        <p className="mb-4 leading-relaxed">
                            We reserve the right to suspend or terminate your account if you violate these Terms of Service or engage in fraudulent activity.
                        </p>
                    </section>

                    <section className="mb-10">
                        <h2 className="text-2xl font-bold text-blue-300 mb-4">8. Governing Law</h2>
                        <p className="mb-4 leading-relaxed">
                            These terms are governed by the laws of the jurisdiction in which CreatorShield is registered.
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
