"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { FaShieldAlt, FaRegSmile, FaRocket, FaRegLightbulb, FaStar, FaHandshake, FaLock, FaUsers, FaCrown, FaGem, FaCalendar, FaClock, FaCheck } from "react-icons/fa";
import { Button } from "@/components/ui/button";
import { WhatsAppButton, WhatsAppLink } from "@/components/ui/whatsapp-button";
import { cn } from "@/lib/utils";
import { CookieSettingsDialog } from "@/components/layout/cookie-settings-dialog";

function useScrollFadeIn() {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const observer = new window.IntersectionObserver(
        ([entry]) => setVisible(entry.isIntersecting),
        { threshold: 0.2 }
      );
      if (ref.current) observer.observe(ref.current);
      return () => { if (ref.current) observer.unobserve(ref.current); };
    }
  }, []);
  return [ref, visible] as const;
}

// Typing animation hook
function useTypingEffect(text: string, speed = 30) {
  const [displayed, setDisplayed] = useState("");
  useEffect(() => {
    setDisplayed("");
    let i = 0;
    const interval = setInterval(() => {
      setDisplayed((prev) => prev + text[i]);
      i++;
      if (i >= text.length) clearInterval(interval);
    }, speed);
    return () => clearInterval(interval);
  }, [text, speed]);
  return displayed;
}

export default function Home() {
  const heroRef = useRef<HTMLDivElement>(null);
  const [heroVisible, setHeroVisible] = useState(false);
  const [showCS, setShowCS] = useState(false);
  const [showDemo, setShowDemo] = useState(false);
  const router = useRouter();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [showCookieSettings, setShowCookieSettings] = useState(false);

  // Animate CS character after short delay
  useEffect(() => {
    const timer = setTimeout(() => setShowCS(true), 600);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const observer = new window.IntersectionObserver(
        ([entry]) => setHeroVisible(entry.isIntersecting),
        { threshold: 0.3 }
      );
      if (heroRef.current) observer.observe(heroRef.current);
      return () => { if (heroRef.current) observer.unobserve(heroRef.current); };
    }
  }, []);

  useEffect(() => {
    // Check for JWT or session (customize as per your auth logic)
    if (typeof window !== "undefined") {
      try {
        const token = localStorage.getItem("creator_jwt");
        setIsLoggedIn(!!token);
      } catch (error) {
        console.error('Error accessing localStorage:', error);
        setIsLoggedIn(false);
      }
    }
  }, []);

  const handlePlanClick = () => {
    if (isLoggedIn) {
      router.push("/plans");
    } else {
      router.push("/auth/register");
    }
  };

  // Section fade-in hooks
  const [whatRef, whatVisible] = useScrollFadeIn();
  const [uniqueRef, uniqueVisible] = useScrollFadeIn();
  const [featuresRef, featuresVisible] = useScrollFadeIn();
  const [plansRef, plansVisible] = useScrollFadeIn();
  const [commitRef, commitVisible] = useScrollFadeIn();
  const [collabRef, collabVisible] = useScrollFadeIn();

  // Remove useTypingEffect and typingText

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-[#181c2f] to-[#232946] text-white overflow-x-hidden">
      {/* Hero Section - Fully Responsive */}
      <div ref={heroRef} className="flex flex-col items-center justify-center min-h-[80vh] w-full px-4 sm:px-6 md:px-8 lg:px-12 xl:px-16 py-12 sm:py-16 md:py-20 lg:py-24 relative bg-gradient-to-br from-[#1a223f]/80 to-[#232946]/90 overflow-hidden">
        {/* Animated CS Character/Icon - Responsive */}
        <div className={`flex flex-col items-center mb-6 sm:mb-8 transition-all duration-700 ${showCS ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-8 scale-75'}`}>
          <div className="relative flex items-center justify-center">
            {/* Glowing shadow/light effect - Responsive */}
            <div className="absolute w-32 h-32 sm:w-40 sm:h-40 md:w-56 md:h-56 lg:w-64 lg:h-64 xl:w-72 xl:h-72 rounded-full bg-blue-500/30 blur-3xl z-0 animate-glow" />
            <div className="w-24 h-24 sm:w-32 sm:h-32 md:w-40 md:h-40 lg:w-48 lg:h-48 xl:w-56 xl:h-56 rounded-full bg-gradient-to-tr from-blue-500 via-light-green-500 to-red-400 shadow-2xl flex items-center justify-center animate-pulse-slow relative z-10">
              <span className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl xl:text-8xl font-extrabold text-white drop-shadow-lg select-none animate-fade-in-up">CS</span>
              {/* Animated shield pulse/glow */}
              <span className="absolute inset-0 rounded-full border-2 sm:border-3 md:border-4 border-blue-300/40 animate-glow" />
            </div>
            {/* Animated shield icon overlay - Responsive */}
            <FaShieldAlt className="absolute bottom-1 right-1 sm:bottom-2 sm:right-2 text-2xl sm:text-3xl md:text-4xl lg:text-5xl text-blue-200 opacity-80 animate-shield-bounce z-20" />
          </div>
          <div className="mt-2 text-blue-200 text-sm sm:text-base md:text-lg font-semibold tracking-widest animate-fade-in-up delay-200 text-center">Your Content. Your Power.</div>
        </div>

        {/* Hero Content - Responsive */}
        <div className={`w-full max-w-4xl text-center mx-auto transition-all duration-700 ${heroVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-extrabold mb-4 sm:mb-6 drop-shadow-xl tracking-tight leading-tight animate-fade-in px-2">
            Protect. Monetize. <span className="text-blue-400">Create.</span>
          </h1>
          <p className="text-base sm:text-lg md:text-xl lg:text-2xl text-blue-200 mb-6 sm:mb-8 leading-relaxed animate-fade-in delay-200 px-4 sm:px-8">
            The ultimate platform for content creators to protect their work, maximize revenue, and focus on what matters most - creating amazing content.
          </p>

          {/* Responsive Button Group */}
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center items-center animate-fade-in delay-400 px-4">
            <Button
              onClick={handlePlanClick}
              className="w-full sm:w-auto bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white text-base sm:text-lg font-bold py-3 sm:py-4 px-6 sm:px-8 rounded-full shadow-lg transition-all duration-200 transform hover:scale-105 touch-target"
            >
              Start Free Trial
            </Button>
            <Button
              variant="outline"
              onClick={() => setShowDemo(true)}
              className="w-full sm:w-auto border-2 border-blue-400 text-blue-300 hover:bg-blue-400 hover:text-white text-base sm:text-lg font-bold py-3 sm:py-4 px-6 sm:px-8 rounded-full transition-all duration-200 transform hover:scale-105 touch-target"
            >
              Watch Demo
            </Button>
            <button
              onClick={() => document.getElementById('what-is-cs')?.scrollIntoView({ behavior: 'smooth' })}
              className="w-full sm:w-auto text-center text-blue-300 hover:text-blue-200 text-base sm:text-lg font-semibold underline touch-target py-3 sm:py-4"
            >
              Learn More
            </button>
          </div>
        </div>
      </div>

      {/* Professional Demo Modal */}
      {showDemo && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-fade-in">
          <div className="relative w-full max-w-5xl bg-[#1a223f] rounded-3xl overflow-hidden border border-blue-500/30 shadow-2xl flex flex-col md:flex-row max-h-[90vh]">
            {/* Close Button */}
            <button
              onClick={() => setShowDemo(false)}
              className="absolute top-4 right-4 z-[110] w-10 h-10 rounded-full bg-black/50 flex items-center justify-center text-white hover:bg-red-500 transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            {/* Content Display (Mockups Carousel) */}
            <div className="md:w-2/3 bg-black flex items-center justify-center overflow-hidden">
              {/* Note: In a real app, these paths would be static or from public/ */}
              <div className="relative w-full h-full min-h-[300px] flex items-center justify-center">
                <img
                  src="/creator_shield_dashboard_mockup.png"
                  alt="Creator Shield Dashboard"
                  className="w-full h-full object-cover animate-pulse-slow"
                  onError={(e) => {
                    // Fallback if images not yet in public
                    (e.target as any).src = "https://images.unsplash.com/photo-1551288049-bbbda546697a?auto=format&fit=crop&q=80&w=2070";
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex flex-col justify-end p-8">
                  <span className="text-blue-400 font-bold tracking-widest text-sm mb-2 uppercase">Feature Highlight</span>
                  <h3 className="text-2xl font-bold text-white">AI Real-time Monitoring</h3>
                </div>
              </div>
            </div>

            {/* Narration & Info Section */}
            <div className="md:w-1/3 p-8 flex flex-col justify-between border-l border-blue-900/30">
              <div>
                <h2 className="text-2xl font-extrabold text-white mb-4">Something Unique is Here.</h2>
                <div className="space-y-6">
                  <div className="flex gap-4">
                    <div className="w-8 h-8 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-400 shrink-0">1</div>
                    <p className="text-gray-300 text-sm leading-relaxed">
                      Creator Shield represents a new era for creators. We don't just find copies; we protect your digital existence.
                    </p>
                  </div>
                  <div className="flex gap-4">
                    <div className="w-8 h-8 rounded-full bg-purple-500/10 flex items-center justify-center text-purple-400 shrink-0">2</div>
                    <p className="text-gray-300 text-sm leading-relaxed">
                      Our AI engine works 24/7 across YouTube, scaning millions of videos to ensure your work stays YOURS.
                    </p>
                  </div>
                  <div className="flex gap-4">
                    <div className="w-8 h-8 rounded-full bg-green-500/10 flex items-center justify-center text-green-400 shrink-0">3</div>
                    <p className="text-gray-300 text-sm leading-relaxed">
                      One-click DMCA takedowns and automated claims. Less time on legal, more time on creating.
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-8 space-y-4">
                <p className="text-pink-400 font-semibold italic text-sm">"We are here for you, from your first subscriber to your first billion views."</p>
                <button
                  onClick={() => { setShowDemo(false); window.location.href = '/auth/register'; }}
                  className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold py-4 rounded-xl shadow-lg hover:scale-105 transition-transform"
                >
                  Start Your 3-Day Free Trial
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* What is CreatorShield? - Responsive */}
      <section id="what-is-cs" ref={whatRef} className={`max-w-5xl mx-auto section-padding px-4 sm:px-6 md:px-8 text-left transition-all duration-700 ${whatVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
        <div className="bg-[#232946]/80 rounded-xl sm:rounded-2xl shadow-2xl p-6 sm:p-8 md:p-10 lg:p-14 border border-blue-700">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-3 sm:mb-4 text-blue-300 uppercase tracking-tight">Your Digital Content, Shielded.</h2>
          <p className="text-xl sm:text-2xl text-white mb-6 leading-relaxed font-semibold">
            CreatorShield is not just a tool; it's your personal legal and security team.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-gray-300">
            <div>
              <h4 className="text-blue-200 font-bold mb-2">Automated Protection</h4>
              <p className="text-sm leading-relaxed">Our AI scans major video platforms every hour. We detect re-uploads, remixes, and unauthorized translations within minutes of them going live.</p>
            </div>
            <div>
              <h4 className="text-blue-200 font-bold mb-2">Copyright Management</h4>
              <p className="text-sm leading-relaxed">Manage claims, monetize re-uploads, or issue takedowns directly from our dashboard. We handle the paperwork so you can handle the filming.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Why We're Unique - Responsive Grid */}
      <section ref={uniqueRef} className={`max-w-6xl mx-auto section-padding px-4 sm:px-6 md:px-8 grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8 md:gap-10 lg:gap-14 text-left transition-all duration-700 ${uniqueVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
        <div className="flex flex-col gap-6 sm:gap-8 md:gap-10">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-6 md:gap-8 bg-[#232946]/90 rounded-xl sm:rounded-2xl shadow-2xl p-6 sm:p-8 md:p-10 border border-gray-700 hover:shadow-2xl transition-transform transform hover:-translate-y-2 animate-fade-in-left delay-100">
            <FaStar className="text-4xl sm:text-5xl md:text-6xl text-yellow-300 flex-shrink-0" />
            <div>
              <h3 className="font-bold text-xl sm:text-2xl md:text-3xl mb-2">AI-Driven Protection</h3>
              <p className="text-gray-300 text-base sm:text-lg md:text-xl leading-relaxed">Advanced AI to detect and stop copyright infringement across the web.</p>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-6 md:gap-8 bg-[#232946]/90 rounded-xl sm:rounded-2xl shadow-2xl p-6 sm:p-8 md:p-10 border border-gray-700 hover:shadow-2xl transition-transform transform hover:-translate-y-2 animate-fade-in-left delay-200">
            <FaHandshake className="text-4xl sm:text-5xl md:text-6xl text-green-300 flex-shrink-0" />
            <div>
              <h3 className="font-bold text-xl sm:text-2xl md:text-3xl mb-2">Creator-First Commitment</h3>
              <p className="text-gray-300 text-base sm:text-lg md:text-xl leading-relaxed">We put creators first—always. Fair pricing, transparent policies, and real support.</p>
            </div>
          </div>
        </div>
        <div className="flex flex-col gap-6 sm:gap-8 md:gap-10">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-6 md:gap-8 bg-[#232946]/90 rounded-xl sm:rounded-2xl shadow-2xl p-6 sm:p-8 md:p-10 border border-gray-700 hover:shadow-2xl transition-transform transform hover:-translate-y-2 animate-fade-in-right delay-100">
            <FaLock className="text-4xl sm:text-5xl md:text-6xl text-blue-300 flex-shrink-0" />
            <div>
              <h3 className="font-bold text-xl sm:text-2xl md:text-3xl mb-2">Privacy & Security</h3>
              <p className="text-gray-300 text-base sm:text-lg md:text-xl leading-relaxed">Your data and content are protected with industry-leading security.</p>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-6 md:gap-8 bg-[#232946]/90 rounded-xl sm:rounded-2xl shadow-2xl p-6 sm:p-8 md:p-10 border border-gray-700 hover:shadow-2xl transition-transform transform hover:-translate-y-2 animate-fade-in-right delay-200">
            <FaUsers className="text-4xl sm:text-5xl md:text-6xl text-pink-300 flex-shrink-0" />
            <div>
              <h3 className="font-bold text-xl sm:text-2xl md:text-3xl mb-2">Global Community</h3>
              <p className="text-gray-300 text-base sm:text-lg md:text-xl leading-relaxed">Join thousands of creators and industry partners worldwide.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section - Responsive Grid */}
      <section ref={featuresRef} className={`max-w-7xl mx-auto section-padding px-4 sm:px-6 md:px-8 grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-10 md:gap-12 lg:gap-16 transition-all duration-700 ${featuresVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
        <div className="flex flex-col gap-8 sm:gap-10 md:gap-12 lg:gap-14">
          <div className="bg-[#232946]/90 rounded-xl sm:rounded-2xl shadow-2xl p-6 sm:p-8 md:p-10 lg:p-12 border border-gray-700 hover:shadow-2xl transition-transform transform hover:-translate-y-2 animate-fade-in-left delay-100">
            <FaShieldAlt className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl text-blue-400 mb-3 sm:mb-4" />
            <h3 className="font-bold text-xl sm:text-2xl md:text-3xl mb-2">Content Protection</h3>
            <p className="text-gray-300 text-base sm:text-lg md:text-xl leading-relaxed">AI-powered copyright monitoring and takedown tools for your videos, music, and more.</p>
          </div>
          <div className="bg-[#232946]/90 rounded-xl sm:rounded-2xl shadow-2xl p-6 sm:p-8 md:p-10 lg:p-12 border border-gray-700 hover:shadow-2xl transition-transform transform hover:-translate-y-2 animate-fade-in-left delay-200">
            <FaRocket className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl text-light-green-400 mb-3 sm:mb-4" />
            <h3 className="font-bold text-xl sm:text-2xl md:text-3xl mb-2">Growth Analytics</h3>
            <p className="text-gray-300 text-base sm:text-lg md:text-xl leading-relaxed">Track your reach, audience, and engagement with beautiful dashboards.</p>
          </div>
        </div>
        <div className="flex flex-col gap-8 sm:gap-10 md:gap-12 lg:gap-14">
          <div className="bg-[#232946]/90 rounded-xl sm:rounded-2xl shadow-2xl p-6 sm:p-8 md:p-10 lg:p-12 border border-gray-700 hover:shadow-2xl transition-transform transform hover:-translate-y-2 animate-fade-in-right delay-100">
            <FaRegSmile className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl text-pink-300 mb-3 sm:mb-4" />
            <h3 className="font-bold text-xl sm:text-2xl md:text-3xl mb-2">Easy Monetization</h3>
            <p className="text-gray-300 text-base sm:text-lg md:text-xl leading-relaxed">Subscriptions, tips, and more—get paid for your creativity, instantly.</p>
          </div>
          <div className="bg-[#232946]/90 rounded-xl sm:rounded-2xl shadow-2xl p-6 sm:p-8 md:p-10 lg:p-12 border border-gray-700 hover:shadow-2xl transition-transform transform hover:-translate-y-2 animate-fade-in-right delay-200">
            <FaRegLightbulb className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl text-yellow-300 mb-3 sm:mb-4" />
            <h3 className="font-bold text-xl sm:text-2xl md:text-3xl mb-2">Smart Automation</h3>
            <p className="text-gray-300 text-base sm:text-lg md:text-xl leading-relaxed">Automate copyright claims, DMCA, and more with one click.</p>
          </div>
        </div>
      </section>

      {/* Subscription Plans Preview - Responsive Grid */}
      <section ref={plansRef} className={`max-w-6xl mx-auto section-padding px-4 sm:px-6 md:px-8 text-center transition-all duration-700 ${plansVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
        <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-6 sm:mb-8 md:mb-10 text-blue-300">Subscription Plans</h2>
        <p className="text-base sm:text-lg md:text-xl text-gray-300 mb-8 sm:mb-10 md:mb-12 max-w-3xl mx-auto leading-relaxed">
          All plans include complete access to all features. Choose the duration that works best for you.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 justify-center mb-6 sm:mb-8">
          {[
            {
              name: "Free Trial",
              price: "$0",
              desc: "3 days access to all features",
              color: "purple",
              icon: <FaCrown className="text-4xl text-purple-400 mb-4" />,
              duration: "3 Days",
              responseTime: "24-48h",
              features: [
                "1 YouTube Channel",
                "3 Videos monitoring",
                "5 Violation detections",
                "Advanced AI protection",
                "Real-time alerts",
                "Email templates",
                "Violation history",
                "Growth analytics",
                "Smart automation",
                "Privacy & Security"
              ],
              highlight: "Perfect for testing all features"
            },
            {
              name: "Monthly",
              price: "$70",
              desc: "per month",
              color: "blue",
              icon: <FaGem className="text-4xl text-blue-400 mb-4" />,
              duration: "1 Month",
              responseTime: "7h",
              features: [
                "3 YouTube Channels",
                "50 Videos monitoring",
                "100 Violation detections",
                "10 DMCA requests",
                "Advanced AI protection",
                "Priority queue processing",
                "Real-time alerts",
                "Violation history",
                "Growth analytics",
                "Priority support"
              ],
              highlight: "Most popular choice"
            },
            {
              name: "Yearly",
              price: "$500",
              desc: "per year",
              color: "green",
              icon: <FaRocket className="text-4xl text-green-400 mb-4" />,
              duration: "1 Year",
              responseTime: "7h",
              features: [
                "10 YouTube Channels",
                "500 Videos monitoring",
                "1000 Violation detections",
                "100 DMCA requests",
                "Advanced AI protection",
                "Dedicated account manager",
                "Predictive analytics",
                "Custom integrations",
                "Team management",
                "Priority support"
              ],
              highlight: "Best value for long-term"
            }
          ].map((plan, i) => (
            <div
              key={i}
              className={`relative bg-gray-800 border border-gray-600 rounded-2xl p-6 flex flex-col items-center min-w-[280px] shadow-2xl hover:shadow-3xl transition-all duration-300 transform hover:-translate-y-2 hover:scale-105 animate-fade-in-up delay-${i * 100} ${plan.name === "Monthly" ? "ring-2 ring-blue-500 bg-blue-900" : ""
                }`}
            >
              {/* Popular Badge */}
              {plan.name === "Monthly" && (
                <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                  <span className="bg-gradient-to-r from-yellow-400 to-orange-500 text-black px-3 py-1 rounded-full text-xs font-bold">
                    Most Popular
                  </span>
                </div>
              )}

              {plan.icon}
              <div className="text-2xl font-bold mb-2 text-white">{plan.name}</div>
              <div className="text-3xl font-extrabold mb-1 text-blue-400">{plan.price}</div>
              <div className="mb-3 text-gray-300 text-sm">{plan.desc}</div>

              {/* Duration & Response Time */}
              <div className="flex justify-center space-x-4 mb-4">
                <div className="flex items-center text-xs text-gray-300">
                  <FaCalendar className="mr-1 text-blue-400" />
                  {plan.duration}
                </div>
                <div className="flex items-center text-xs text-gray-300">
                  <FaClock className="mr-1 text-green-400" />
                  {plan.responseTime}
                </div>
              </div>

              {/* Highlight */}
              <div className="bg-blue-500 rounded-lg p-2 mb-4 w-full">
                <p className="text-white text-xs font-medium">{plan.highlight}</p>
              </div>

              {/* Features - Show only first 3 */}
              <div className="mb-4 w-full">
                <h4 className="text-xs font-semibold text-green-400 mb-2">✅ All Features Included</h4>
                <ul className="space-y-1 text-left">
                  {plan.features.slice(0, 3).map((feature, idx) => (
                    <li key={idx} className="flex items-center text-gray-200 text-xs">
                      <FaCheck className="mr-2 text-green-400 flex-shrink-0" />
                      {feature}
                    </li>
                  ))}
                  <li className="text-blue-400 text-xs font-medium">
                    +{plan.features.length - 3} more features
                  </li>
                </ul>
              </div>

              <Link href="/plans" className={`mt-auto inline-block bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-6 rounded-xl shadow-lg text-sm transition-all duration-200 transform hover:scale-105`}>
                View All Features
              </Link>
            </div>
          ))}
        </div>
        <Link href="/plans" className="inline-block mt-8 bg-blue-500 hover:bg-blue-600 text-white font-bold py-4 px-12 rounded-xl shadow-lg text-xl transition-all duration-200 transform hover:scale-105">
          View All Plans
        </Link>
      </section>

      {/* Our Commitment */}
      <section ref={commitRef} className={`max-w-5xl mx-auto py-20 px-8 text-center transition-all duration-700 ${commitVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
        <div className="bg-[#232946]/80 rounded-2xl shadow-2xl p-14 border border-green-700">
          <h2 className="text-4xl font-bold mb-4 text-green-300">Our Commitment</h2>
          <p className="text-2xl text-gray-200 mb-2">
            We are committed to empowering creators with the best tools, fair pricing, and a secure, supportive community.
          </p>
          <p className="text-lg text-gray-300">
            Your success is our mission. We promise transparency, privacy, and relentless innovation for creators everywhere.
          </p>
        </div>
      </section>

      {/* Collaborators */}
      <section ref={collabRef} className={`max-w-6xl mx-auto py-16 px-8 text-center transition-all duration-700 ${collabVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
        <h2 className="text-3xl font-bold mb-10 text-yellow-200">Our Collaborators</h2>
        <div className="flex flex-wrap gap-12 justify-center items-center mb-16">
          {/* YouTube */}
          <div className="bg-white/10 rounded-xl px-12 py-8 flex items-center gap-4 shadow-xl border border-red-500/20 hover:border-red-500/50 transition-all duration-300">
            <svg className="w-10 h-10 text-red-500" fill="currentColor" viewBox="0 0 24 24">
              <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
            </svg>
            <span className="text-3xl font-bold text-white">YouTube</span>
          </div>
        </div>

        <h3 className="text-xl font-semibold mb-8 text-blue-300/60 uppercase tracking-widest">Upcoming Integrations</h3>
        <div className="flex flex-wrap gap-12 justify-center items-center opacity-60">
          {/* Instagram */}
          <div className="bg-white/5 rounded-xl px-8 py-6 flex items-center gap-3 border border-pink-500/10 transition-all duration-300 grayscale hover:grayscale-0">
            <svg className="w-8 h-8 text-pink-500" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
            </svg>
            <span className="text-2xl font-semibold text-white">Instagram</span>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="max-w-6xl mx-auto py-20 px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold mb-4 text-blue-300">Frequently Asked Questions</h2>
          <p className="text-xl text-gray-300">Everything you need to know about CreatorShield</p>
        </div>

        <div className="space-y-6">
          {/* First Row - 2 Questions */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* FAQ Item 1 */}
            <div className="bg-white/10 backdrop-blur-lg rounded-xl p-8 border border-blue-500/30 hover:border-blue-400/50 transition-all duration-300 cursor-pointer group">
              <h3 className="text-xl font-bold mb-4 text-white">How does CreatorShield protect my content?</h3>
              <p className="text-gray-300 mb-4">
                CreatorShield uses advanced AI technology to continuously monitor multiple platforms for unauthorized use of your content. When violations are detected, we automatically generate DMCA takedown requests and provide you with detailed reports.
              </p>
              <Link href="/features/protection" className="flex items-center text-blue-300 text-sm group-hover:text-blue-200 transition-colors">
                <span>Learn more about our protection system</span>
                <svg className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </Link>
            </div>
            {/* FAQ Item 2 */}
            <div className="bg-white/10 backdrop-blur-lg rounded-xl p-8 border border-green-500/30 hover:border-green-400/50 transition-all duration-300 cursor-pointer group">
              <h3 className="text-xl font-bold mb-4 text-white">What platforms do you monitor?</h3>
              <p className="text-gray-300 mb-4">
                We currently specialize in YouTube monitoring. Our system automatically scans for reuploads, clips, and unauthorized use of your original content across YouTube.
              </p>
              <Link href="/features/platforms" className="flex items-center text-green-300 text-sm group-hover:text-green-200 transition-colors">
                <span>View all supported platforms</span>
                <svg className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </Link>
            </div>
          </div>
          {/* Second Row - 1 Question (Centered) */}
          <div className="flex justify-center">
            {/* FAQ Item 3 */}
            <div className="bg-white/10 backdrop-blur-lg rounded-xl p-8 border border-purple-500/30 hover:border-purple-400/50 transition-all duration-300 cursor-pointer group max-w-4xl">
              <h3 className="text-xl font-bold mb-4 text-white">How quickly can you remove unauthorized content?</h3>
              <p className="text-gray-300 mb-4">
                Our automated system typically processes takedown requests within 24-48 hours. For urgent cases, our premium plans offer expedited processing. We also provide real-time notifications so you're always informed about the status of your requests.
              </p>
              <Link href="/features/response-times" className="flex items-center text-purple-300 text-sm group-hover:text-purple-200 transition-colors">
                <span>Learn about our response times</span>
                <svg className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </Link>
            </div>
          </div>
        </div>

        {/* View All FAQs Link */}
        <div className="text-center mt-12">
          <Link href="/faq" className="inline-flex items-center gap-2 text-blue-300 hover:text-blue-200 transition-colors group">
            <span className="text-lg font-semibold">View All FAQs</span>
            <svg className="w-5 h-5 animate-bounce-x group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto py-16 bg-gradient-to-b from-[#1a223f] to-[#14192d] border-t border-blue-900/40">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
            {/* Company Info */}
            <div className="lg:col-span-1">
              <h3 className="text-3xl font-extrabold text-white mb-6 tracking-tight">
                Creator<span className="text-blue-400">Shield</span>
              </h3>
              <p className="text-gray-400 leading-relaxed mb-8 text-lg">
                The most advanced AI platform for creators to protect their digital legacy and maximize content value.
              </p>
              <div className="flex space-x-6">
                <a href="https://youtube.com/@creatorshield" target="_blank" rel="noopener noreferrer" className="w-12 h-12 rounded-full bg-blue-600/10 flex items-center justify-center text-gray-400 hover:text-red-500 hover:bg-red-500/10 transition-all duration-300">
                  <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                  </svg>
                </a>
              </div>
            </div>

            {/* Quick Links */}
            <div>
              <h4 className="text-xl font-bold text-white mb-6">Product</h4>
              <ul className="space-y-4">
                <li><Link href="/plans" className="text-gray-400 hover:text-blue-400 transition-colors text-base font-medium">Pricing Plans</Link></li>
                <li><Link href="/faq" className="text-gray-400 hover:text-blue-400 transition-colors text-base font-medium">Support Center</Link></li>
                <li><Link href="/auth/login" className="text-gray-400 hover:text-blue-400 transition-colors text-base font-medium">Creator Login</Link></li>
                <li><Link href="/auth/register" className="text-gray-400 hover:text-blue-400 transition-colors text-base font-medium">Get Started</Link></li>
              </ul>
            </div>

            {/* Help & Support */}
            <div className="lg:col-span-2">
              <h4 className="text-xl font-bold text-white mb-6">Help & Support</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                <div className="bg-white/5 p-6 rounded-2xl border border-white/5 hover:border-blue-500/20 transition-all duration-300">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-400">
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                      </svg>
                    </div>
                    <span className="font-bold text-white">Email Us</span>
                  </div>
                  <a href="mailto:support@creatorshield.com" className="text-gray-400 hover:text-blue-400 transition-colors block text-sm">support@creatorshield.com</a>
                </div>

                <div className="bg-white/5 p-6 rounded-2xl border border-white/5 hover:border-green-500/20 transition-all duration-300">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-10 h-10 rounded-lg bg-green-500/10 flex items-center justify-center text-green-400">
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                      </svg>
                    </div>
                    <span className="font-bold text-white">Contact No.</span>
                  </div>
                  <a href="tel:+919876543210" className="text-gray-400 hover:text-green-400 transition-colors block text-sm">+91 98765 43210</a>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-16 pt-8 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-6">
            <p className="text-gray-500 text-sm">
              &copy; {new Date().getFullYear()} CreatorShield. All rights reserved.
            </p>
            <div className="flex gap-8">
              <Link href="/legal/privacy" className="text-gray-500 hover:text-white text-sm transition-colors">Privacy Policy</Link>
              <Link href="/legal/terms" className="text-gray-500 hover:text-white text-sm transition-colors">Terms of Service</Link>
              <button onClick={() => setShowCookieSettings(true)} className="text-gray-500 hover:text-white text-sm transition-colors">Cookie Settings</button>
            </div>
          </div>
        </div>
      </footer>

      {/* Cookie Settings Dialog */}
      <CookieSettingsDialog open={showCookieSettings} onOpenChange={setShowCookieSettings} />
    </div>
  );
}
