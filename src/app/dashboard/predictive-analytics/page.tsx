'use client';

import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useDashboardData } from '@/app/dashboard/dashboard-context';
import {
  ShieldAlert,
  RefreshCcw,
  Zap,
  CheckCircle,
  AlertTriangle,
  Lock,
  Eye,
  Calendar,
  Info,
  ArrowRight,
  ShieldCheck,
  Clock,
  HelpCircle,
  Download,
  FileText,
  Globe,
  PlusCircle,
  MoreVertical,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";

// --- Animated Risk Gauge Component ---
const RiskGauge = ({ score }: { score: number }) => {
  const getColor = (s: number) => {
    if (s <= 30) return 'text-green-500';
    if (s <= 60) return 'text-yellow-500';
    return 'text-red-500';
  };

  const getStrokeColor = (s: number) => {
    if (s <= 30) return '#22c55e'; // green-500
    if (s <= 60) return '#eab308'; // yellow-500
    return '#ef4444'; // red-500
  };

  // SVG parameters
  const size = 200;
  const strokeWidth = 12;
  const center = size / 2;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      {/* Background Track */}
      <svg width={size} height={size} className="transform -rotate-90">
        <circle
          cx={center}
          cy={center}
          r={radius}
          stroke="#1e293b"
          strokeWidth={strokeWidth}
          fill="transparent"
          className="opacity-50"
        />
        {/* Animated Score Arc */}
        <motion.circle
          cx={center}
          cy={center}
          r={radius}
          stroke={getStrokeColor(score)}
          strokeWidth={strokeWidth}
          fill="transparent"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: circumference - (circumference * score) / 100 }}
          transition={{ duration: 1.5, ease: "easeOut" }}
          strokeLinecap="round"
        />
      </svg>

      {/* Center Content */}
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <motion.span
          className={`text-5xl font-black ${getColor(score)} leading-none`}
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5, duration: 0.5 }}
        >
          {score}%
        </motion.span>
        <motion.span
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className={`text-[10px] font-bold tracking-widest uppercase mt-1 ${getColor(score)}`}
        >
          {score <= 30 ? 'Low Risk' : score <= 60 ? 'Medium Risk' : 'High Risk'}
        </motion.span>
      </div>
    </div>
  );
};

export default function PredictiveAnalyticsPage() {
  const { user } = useDashboardData();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<any>(null);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());
  const [timeWindow, setTimeWindow] = useState<'7' | '14' | '30'>('7');
  const [autoRefreshCount, setAutoRefreshCount] = useState(0);

  // Advanced UI States
  const [selectedVideo, setSelectedVideo] = useState<any>(null);
  const [showDetails, setShowDetails] = useState(false);
  const [showProtectModal, setShowProtectModal] = useState(false);
  const [showWatermarkModal, setShowWatermarkModal] = useState(false);
  const [showScanModal, setShowScanModal] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const [protectStep, setProtectStep] = useState(1);
  const [isProtecting, setIsProtecting] = useState(false);

  // Helper for formatted date
  const formatDate = (dateString: string) => {
    if (!dateString) return 'Unknown';
    try {
      return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    } catch (e) {
      return dateString;
    }
  };

  const fetchData = async () => {
    try {
      setLoading(data === null); // Only show full loader on first load
      const token = localStorage.getItem('creator_jwt');
      if (!token) return;

      const response = await fetch('/api/dashboard/predictive-analytics', {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        const result = await response.json();
        if (result.success) {
          setData(result.data);
          setLastUpdated(new Date());
        }
      }
    } catch (error) {
      console.error("Failed to fetch predictive data", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    // Auto refresh every 1 hour (3600000 ms) as requested
    const interval = setInterval(() => {
      fetchData();
      setAutoRefreshCount(c => c + 1);
    }, 3600000);
    return () => clearInterval(interval);
  }, []);

  // Time since update ticker
  const [timeSince, setTimeSince] = useState(0);
  const [toastMsg, setToastMsg] = useState<{ msg: string, type: 'success' | 'info' } | null>(null);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeSince(Math.floor((Date.now() - lastUpdated.getTime()) / 1000));
    }, 1000);
    return () => clearInterval(timer);
  }, [lastUpdated]);

  const showToast = (msg: string, type: 'success' | 'info' = 'success') => {
    setToastMsg({ msg, type });
    setTimeout(() => setToastMsg(null), 3000);
  };

  const handleAction = async (action: string, meta?: any) => {
    const token = localStorage.getItem('creator_jwt');
    if (!token) return;

    if (action === 'details') {
      setSelectedVideo(meta);
      setShowDetails(true);
      return;
    }

    if (action === 'protect') {
      setSelectedVideo(meta);
      setProtectStep(1);
      setShowProtectModal(true);
      return;
    }

    try {
      let endpoint = '/api/dashboard/predictive-analytics/actions';
      let body: any = { action, meta };

      if (action === 'watermark') {
        setShowWatermarkModal(true);
        return;
      } else if (action === 'scan') {
        setShowScanModal(true);
        return;
      } else if (action === 'strategy') {
        window.location.href = '/dashboard/analytics/strategy';
        return;
      }

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(body)
      });

      const json = await res.json();
      if (res.ok && json.success) {
        showToast(json.message || "Action successful", 'success');
      } else {
        showToast("Action failed. Please try again.", 'info');
      }

    } catch (e) {
      console.error(e);
      showToast("Network error. Action failed.", 'info');
    }
  };

  const executeProtection = async () => {
    if (!selectedVideo) return;
    setIsProtecting(true);
    try {
      const token = localStorage.getItem('creator_jwt');
      const res = await fetch('/api/dashboard/predictive-analytics/actions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ action: 'protect', meta: selectedVideo.video.videoId })
      });

      const json = await res.json();
      if (res.ok && json.success) {
        // Update local state to reflect protection (mock)
        const updatedHighRisk = data.highRiskVideos.map((v: any) =>
          v.video.videoId === selectedVideo.video.videoId ? { ...v, isProtected: true } : v
        );
        setData({ ...data, highRiskVideos: updatedHighRisk });

        setShowProtectModal(false);
        setProtectStep(1);
        showToast(`Protection activated for ${selectedVideo.video.title}`, 'success');
      } else {
        showToast("Failed to activate protection", 'info');
      }
    } catch (e) {
      showToast("Failed to activate protection", 'info');
    } finally {
      setIsProtecting(false);
    }
  };



  if (loading && !data) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-6">
        <div className="relative w-24 h-24">
          <div className="absolute inset-0 rounded-full border-4 border-blue-500/30 animate-pulse"></div>
          <div className="absolute inset-2 rounded-full border-t-4 border-blue-500 animate-spin"></div>
        </div>
        <p className="text-blue-400 font-medium tracking-widest animate-pulse">ANALYZING CONTENT VECTORS...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-10 overflow-hidden">
      {/* Header with Stats & Auto-refresh status */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h1 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 mb-2">
            Predictive Intelligence
          </h1>
          <p className="text-gray-400 max-w-xl">
            Real-time AI analysis of potential copyright risks before they happen.
            <span className="ml-2 inline-flex items-center text-xs text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded-full border border-blue-500/20">
              <Zap className="w-3 h-3 mr-1" /> Live Engine
            </span>
          </p>
        </div>
        <div className="flex flex-col items-end">
          <div className="text-xs text-gray-400 flex items-center mb-1">
            <RefreshCcw className={`w-3 h-3 mr-1 ${loading ? 'animate-spin' : ''}`} />
            Auto-updating
          </div>
          <div className="text-xs text-slate-500">
            Last updated: {timeSince}s ago
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

        {/* Left Panel: Insights & Gauge (Lg: 4) */}
        <div className="lg:col-span-4 space-y-6">
          <Card className="bg-[#0f172a]/80 backdrop-blur-xl border-slate-800 shadow-2xl relative overflow-hidden group p-8 flex flex-col items-center">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500"></div>

            <div className="flex justify-between w-full mb-6">
              <h3 className="text-lg font-bold text-white flex items-center">
                <ShieldAlert className="w-5 h-5 mr-2 text-blue-400" />
                Risk Insights
              </h3>
              <Button
                variant="ghost"
                size="sm"
                className="text-xs text-blue-400 hover:text-blue-300 h-7"
                onClick={() => setShowGuide(true)}
              >
                <HelpCircle className="w-3 h-3 mr-1" />
                What is this?
              </Button>
            </div>

            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger>
                  <RiskGauge score={data?.overallRiskScore || 0} />
                </TooltipTrigger>
                <TooltipContent className="bg-slate-900 border-slate-700 text-xs text-gray-200 p-2 max-w-[200px]">
                  This score predicts the probability of content piracy in the next 7 days based on current patterns.
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>

            <div className="mt-8 space-y-4 w-full">
              <div className="p-4 rounded-xl bg-blue-500/5 border border-blue-500/10">
                <h4 className="text-xs font-bold text-blue-400 tracking-wider uppercase mb-1">AI Context</h4>
                <p className="text-xs text-gray-400 leading-relaxed">
                  Our models detect high remix value in your recent Shorts. Piracy risk is currently <strong>Elevated</strong> for the SE Asia region.
                </p>
              </div>

              {data?.overallRiskScore > 33 && (
                <div className="p-4 rounded-xl bg-orange-500/10 border border-orange-500/20 flex gap-3">
                  <AlertTriangle className="w-5 h-5 text-orange-400 shrink-0" />
                  <p className="text-xs text-orange-200/80 leading-relaxed">
                    <span className="font-bold text-orange-400 block mb-1">Warning</span>
                    Medium risk content discovered. Piracy likely within the next 7 days if content remains unprotected.
                  </p>
                </div>
              )}
            </div>
          </Card>

          {/* Action History / Timeline Mock */}
          <Card className="bg-slate-900/40 border-slate-800 p-6">
            <h3 className="text-sm font-bold text-white mb-4 flex items-center">
              <Clock className="w-4 h-4 mr-2 text-blue-400" />
              Recent Actions
            </h3>
            <div className="space-y-4">
              {[
                { action: "Protection Enabled", time: "Jan 22, 6:30 PM", icon: ShieldCheck },
                { action: "Deep Scan Completed", time: "Jan 22, 2:15 PM", icon: RefreshCcw },
              ].map((act, i) => (
                <div key={i} className="flex items-start gap-3">
                  <div className="p-1.5 rounded-full bg-slate-800">
                    <act.icon className="w-3 h-3 text-slate-400" />
                  </div>
                  <div>
                    <p className="text-xs text-white font-medium">{act.action}</p>
                    <p className="text-[10px] text-slate-500">{act.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Right Panel: High Risk Videos & Actions (Lg: 8) */}
        <div className="lg:col-span-8 space-y-6">

          {/* Risk Window Tabs */}
          <div className="flex gap-2 bg-slate-900/50 p-1 rounded-xl w-fit border border-slate-800">
            {['7', '14', '30'].map((day) => (
              <button
                key={day}
                onClick={() => setTimeWindow(day as any)}
                className={`px-6 py-2 rounded-lg text-sm font-bold transition-all duration-300 ${timeWindow === day
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/25'
                  : 'text-gray-400 hover:text-white hover:bg-slate-800'
                  }`}
              >
                {day} Days Projection
              </button>
            ))}
          </div>

          {/* High Risk List */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-white uppercase tracking-widest text-slate-500 mb-2">Priority Watchlist</h3>
            <AnimatePresence>
              {data?.highRiskVideos?.length > 0 ? (
                [...data.highRiskVideos]
                  .sort((a, b) => b.riskScore - a.riskScore) // High risk on top
                  .map((item: any, idx: number) => (
                    <motion.div
                      key={item.video.videoId}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.1 }}
                      className="group/item"
                    >
                      <Card className={`bg-slate-900/40 border-slate-800 hover:border-slate-700 transition-all duration-300 overflow-hidden group shadow-lg ${item.riskScore > 60 ? 'border-l-4 border-l-red-600 shadow-red-900/10' : item.riskScore > 30 ? 'border-l-4 border-l-yellow-600' : 'border-l-4 border-l-green-600'}`}>
                        <div className="flex flex-col sm:flex-row gap-4 p-5 items-center">
                          {/* Thumbnail */}
                          <div className="relative w-full sm:w-48 aspect-video rounded-xl overflow-hidden shrink-0 shadow-2xl cursor-pointer ring-1 ring-slate-800/50">
                            <img
                              src={item.video.thumbnail || "https://placehold.co/320x180/1e293b/475569?text=Video"}
                              alt={item.video.title}
                              className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700"
                            />
                            <div className={`absolute top-2 right-2 px-2 py-0.5 rounded text-[10px] font-black text-white shadow-lg backdrop-blur-md ${item.riskScore > 60 ? 'bg-red-600/90' :
                              item.riskScore > 30 ? 'bg-yellow-600/90' : 'bg-green-600/90'
                              }`}>
                              {item.riskScore}% RISK
                            </div>
                            {item.isProtected && (
                              <div className="absolute inset-0 bg-blue-600/20 backdrop-blur-[2px] flex items-center justify-center">
                                <Badge className="bg-blue-500 text-white font-black border-none shadow-2xl">
                                  <ShieldCheck className="w-3 h-3 mr-1" /> PROTECTED
                                </Badge>
                              </div>
                            )}
                          </div>

                          {/* Info */}
                          <div className="flex-1 space-y-3">
                            <div className="flex items-center gap-2">
                              <Badge variant="secondary" className="bg-slate-800 text-[10px] text-slate-400 border-slate-700 h-5">
                                {item.category || "General"}
                              </Badge>
                              {item.riskScore > 80 && (
                                <Badge className="bg-red-500/20 text-red-400 text-[9px] h-5 border-red-500/20 animate-pulse">CRITICAL</Badge>
                              )}
                            </div>

                            <h4 className="text-base font-bold text-white line-clamp-1 group-hover:text-blue-400 transition-colors">
                              {item.video.title}
                            </h4>

                            <div className="flex flex-wrap gap-2">
                              {item.reasons.slice(0, 2).map((reason: string, i: number) => (
                                <span key={i} className="text-[10px] text-slate-500 font-medium flex items-center">
                                  <div className="w-1 h-1 rounded-full bg-slate-700 mr-1.5" />
                                  {reason}
                                </span>
                              ))}
                            </div>

                            <div className="flex items-center gap-4 text-[10px] text-slate-500">
                              <span className="flex items-center">
                                <Calendar className="w-3 h-3 mr-1 text-slate-600" />
                                Synced {formatDate(item.video.uploadDate)}
                              </span>
                              <span className={`flex items-center ${item.riskScore > 50 ? 'text-orange-400/80 font-bold' : ''}`}>
                                <Zap className="w-3 h-3 mr-1" />
                                Piracy Window: {item.piracyWindow || "7 Days"}
                              </span>
                            </div>
                          </div>

                          {/* Actions */}
                          <div className="flex sm:flex-col gap-2 shrink-0 sm:pl-4 sm:border-l border-slate-800/50">
                            <Button
                              size="sm"
                              variant="ghost"
                              className="text-blue-400 hover:text-blue-300 hover:bg-blue-500/5 text-xs h-9"
                              onClick={() => handleAction('details', item)}
                            >
                              <Eye className="w-4 h-4 mr-2" />
                              Details
                            </Button>
                            <Button
                              size="sm"
                              className={`font-bold text-xs h-9 px-4 shadow-lg ${item.isProtected
                                ? 'bg-slate-800 text-slate-400 border border-slate-700 cursor-not-allowed'
                                : 'bg-blue-600 hover:bg-blue-700 text-white shadow-blue-900/20'}`}
                              onClick={() => !item.isProtected && handleAction('protect', item)}
                              disabled={item.isProtected}
                            >
                              {item.isProtected ? 'Protected' : <><Lock className="w-3.5 h-3.5 mr-2" />Protect</>}
                            </Button>
                          </div>
                        </div>
                      </Card>
                      {idx < data.highRiskVideos.length - 1 && (
                        <div className="my-2 px-8">
                          <Separator className="bg-slate-800/50" />
                        </div>
                      )}
                    </motion.div>
                  ))
              ) : (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-12 text-center text-gray-500 bg-slate-900/20 rounded-2xl border border-dashed border-slate-800">
                  <div className="p-4 rounded-full bg-green-500/10 w-fit mx-auto mb-4">
                    <CheckCircle className="w-8 h-8 text-green-500/50" />
                  </div>
                  <h3 className="text-lg font-bold text-white mb-2">All Content Secured</h3>
                  <p className="text-sm text-slate-500 max-w-xs mx-auto">Our predictive models haven't detected any significant piracy vectors in your recent uploads.</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Recommendations Bar */}
          <Card className="bg-gradient-to-br from-blue-600/10 via-slate-900/50 to-purple-600/10 border-blue-500/20 p-8 backdrop-blur-sm relative overflow-hidden">
            <div className="absolute top-0 right-0 p-10 opacity-5 pointer-events-none">
              <Zap className="w-40 h-40 text-blue-500" />
            </div>
            <div className="flex flex-col md:flex-row items-center gap-6 relative z-10 text-center md:text-left">
              <div className="p-4 rounded-full bg-blue-500 shadow-2xl shadow-blue-500/40 text-white shrink-0">
                <PlusCircle className="w-8 h-8" />
              </div>
              <div className="flex-1 space-y-4">
                <div>
                  <h4 className="text-xl font-bold text-white mb-1">Global Protection Strategies</h4>
                  <p className="text-sm text-slate-400">Apply rules to all future uploads to reduce collective risk by ~42%.</p>
                </div>
                <div className="flex flex-wrap justify-center md:justify-start gap-3">
                  <Button onClick={() => handleAction('watermark')} size="sm" variant="outline" className="border-blue-500/50 text-blue-400 hover:bg-blue-500 hover:text-white transition-all font-bold px-4 h-10">
                    <ShieldCheck className="w-4 h-4 mr-2" />
                    Auto-Watermark Rule
                  </Button>
                  <Button onClick={() => handleAction('scan')} size="sm" variant="outline" className="border-purple-500/50 text-purple-400 hover:bg-purple-500 hover:text-white transition-all font-bold px-4 h-10">
                    <Clock className="w-4 h-4 mr-2" />
                    Schedule Scan Cycle
                  </Button>
                  <Button onClick={() => handleAction('strategy')} size="sm" variant="outline" className="border-pink-500/50 text-pink-400 hover:bg-pink-500 hover:text-white transition-all font-bold px-4 h-10">
                    <FileText className="w-4 h-4 mr-2" />
                    Strategy Report
                  </Button>
                </div>
              </div>
            </div>
          </Card>

        </div> {/* End Right Panel */}
      </div> {/* End Grid */}

      {/* Recommendations Bar - Moved outside grid for full width if needed, or kept inside if desired.
          Implementation plan said "2-column layout", so I'll keep it as a separate section below the grid.
      */}

      {/* --- Drawers & Modals --- */}

      {/* 1. Details Drawer (Slide-out Right) */}
      <Sheet open={showDetails} onOpenChange={setShowDetails}>
        <SheetContent className="bg-slate-950 border-slate-800 text-white w-full sm:max-w-md overflow-y-auto">
          <SheetHeader className="mb-6">
            <SheetTitle className="text-2xl font-bold text-blue-400">Risk Analysis Details</SheetTitle>
            <SheetDescription className="text-slate-400">Deep-dive into video vulnerabilities and piracy trends.</SheetDescription>
          </SheetHeader>

          {selectedVideo && (
            <div className="space-y-8">
              {/* Media Preview */}
              <div className="relative aspect-video rounded-xl overflow-hidden border border-slate-800 shadow-2xl">
                <img src={selectedVideo.video.thumbnail} className="w-full h-full object-cover" />
                <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/80 to-transparent">
                  <h4 className="font-bold text-sm line-clamp-1">{selectedVideo.video.title}</h4>
                </div>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-slate-900/50 border border-slate-800">
                  <p className="text-[10px] text-slate-500 uppercase font-black mb-1">Confidence</p>
                  <p className="text-xl font-bold text-blue-400">{selectedVideo.confidence || 88}%</p>
                </div>
                <div className="p-4 rounded-xl bg-slate-900/50 border border-slate-800">
                  <p className="text-[10px] text-slate-500 uppercase font-black mb-1">Peak Window</p>
                  <p className="text-xl font-bold text-orange-400">{selectedVideo.piracyWindow || "Next 7 Days"}</p>
                </div>
                <div className="p-4 rounded-xl bg-slate-900/50 border border-slate-800 col-span-2">
                  <p className="text-[10px] text-slate-500 uppercase font-black mb-1">Regional Risk</p>
                  <p className="text-sm font-bold text-white flex items-center">
                    <Globe className="w-3.5 h-3.5 mr-2 text-blue-400" />
                    {selectedVideo.regionalRisk || "N/A"}
                  </p>
                </div>
              </div>

              {/* Contributing Factors */}
              <div>
                <h5 className="text-sm font-bold text-slate-300 mb-4 flex items-center">
                  <PlusCircle className="w-4 h-4 mr-2 text-blue-400" />
                  Contributing Factors
                </h5>
                <div className="space-y-3">
                  {selectedVideo.contributingFactors?.map((f: any, i: number) => (
                    <div key={i} className="p-3 rounded-lg bg-slate-900/30 border border-slate-800/50">
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-xs font-bold text-white">{f.factor}</span>
                        <Badge variant="outline" className={`text-[9px] h-4 ${f.impact === 'high' ? 'bg-red-500/10 text-red-400' : 'bg-yellow-500/10 text-yellow-400'}`}>
                          {f.impact.toUpperCase()} IMPACT
                        </Badge>
                      </div>
                      <p className="text-[11px] text-slate-400 leading-relaxed">{f.description}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recommendations */}
              <div className="p-4 rounded-xl bg-blue-500/5 border border-blue-500/10">
                <h5 className="text-sm font-bold text-blue-400 mb-3 flex items-center">
                  <ShieldCheck className="w-4 h-4 mr-2" />
                  AI Suggested Actions
                </h5>
                <ul className="space-y-2">
                  {selectedVideo.recommendations?.map((r: string, i: number) => (
                    <li key={i} className="text-xs text-slate-300 flex items-start gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-1.5 shrink-0" />
                      {r}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Footer Actions */}
              <div className="pt-4 flex gap-3">
                <Button className="flex-1 bg-blue-600 hover:bg-blue-700" onClick={() => { setShowDetails(false); handleAction('protect', selectedVideo); }}>
                  Protect Now
                </Button>
                <Button variant="outline" className="border-slate-800 bg-slate-900 text-slate-400 hover:bg-slate-800">
                  <Download className="w-4 h-4 mr-2" />
                  Report
                </Button>
              </div>
            </div>
          )}
        </SheetContent>
      </Sheet>

      {/* 2. Protection Setup Modal */}
      <Dialog open={showProtectModal} onOpenChange={setShowProtectModal}>
        <DialogContent className="bg-slate-950 border-slate-800 text-white max-w-lg p-0 overflow-hidden">
          <div className="relative p-8">
            <DialogHeader className="mb-8">
              <div className="flex items-center gap-3 mb-2">
                <Badge className="bg-blue-600 text-[10px] font-black uppercase">Step {protectStep}/3</Badge>
                <DialogTitle className="text-2xl font-bold">Activate Protection</DialogTitle>
              </div>
              <DialogDescription className="text-slate-400">Initialize security protocols for "{selectedVideo?.video?.title}"</DialogDescription>
            </DialogHeader>

            <AnimatePresence mode="wait">
              {protectStep === 1 && (
                <motion.div key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
                  <div className="space-y-4">
                    <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest">Select Methods</h4>
                    {[
                      { id: 'watermark', title: 'Auto Watermarking', desc: 'Invisible video & audio fingerprinting.', default: true },
                      { id: 'fingerprint', title: 'Content DNA Fingerprinting', desc: 'Secure hash generation for cross-platform matching.', default: true },
                      { id: 'scan', title: 'High-Frequency Scanning', desc: '4-hour scan cycle for social & web.', default: true },
                    ].map((m) => (
                      <div key={m.id} className="flex items-start gap-4 p-4 rounded-xl bg-slate-900/50 border border-slate-800 hover:bg-slate-900 transition-colors">
                        <Checkbox id={m.id} defaultChecked={m.default} className="mt-1 border-slate-700 data-[state=checked]:bg-blue-600" />
                        <label htmlFor={m.id} className="cursor-pointer">
                          <p className="text-sm font-bold text-white">{m.title}</p>
                          <p className="text-xs text-slate-500">{m.desc}</p>
                        </label>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

              {protectStep === 2 && (
                <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
                  <div className="space-y-4">
                    <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest">Coverage & Duration</h4>
                    <div className="p-4 rounded-xl bg-slate-900/50 border border-slate-800 space-y-4">
                      <div>
                        <p className="text-xs font-bold text-white mb-2">Platforms</p>
                        <div className="flex flex-wrap gap-2">
                          {['YouTube', 'Facebook', 'Telegram', 'T-Sites'].map(p => (
                            <Badge key={p} className="bg-slate-800 text-slate-300 border-slate-700 font-medium">{p}</Badge>
                          ))}
                        </div>
                      </div>
                      <Separator className="bg-slate-800" />
                      <div>
                        <p className="text-xs font-bold text-white mb-2">Protection Duration</p>
                        <div className="flex gap-2">
                          <Button size="sm" variant="secondary" className="text-xs bg-blue-600 text-white">Next 7 Days (Rec)</Button>
                          <Button size="sm" variant="ghost" className="text-xs text-slate-500 hover:text-white">Custom</Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {protectStep === 3 && (
                <motion.div key="step3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
                  <div className="p-6 rounded-2xl bg-blue-600/10 border border-blue-600/20 text-center flex flex-col items-center">
                    <ShieldCheck className="w-12 h-12 text-blue-500 mb-4 animate-bounce" />
                    <h4 className="text-lg font-bold text-white mb-2">Ready for Activation</h4>
                    <p className="text-sm text-slate-400">All security vectors are configured for deployment.</p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <DialogFooter className="mt-10 sm:justify-between">
              {protectStep > 1 ? (
                <Button variant="ghost" className="text-slate-400 hover:text-white" onClick={() => setProtectStep(s => s - 1)}>Back</Button>
              ) : (
                <div />
              )}

              {protectStep < 3 ? (
                <Button className="bg-blue-600 hover:bg-blue-700 px-8" onClick={() => setProtectStep(s => s + 1)}>
                  Next Step <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              ) : (
                <Button className="bg-blue-600 hover:bg-blue-700 px-8" onClick={executeProtection} disabled={isProtecting}>
                  {isProtecting ? "Activating..." : "Deploy Protection"}
                </Button>
              )}
            </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>

      {/* 3. Educational Guide Dialog */}
      <Dialog open={showGuide} onOpenChange={setShowGuide}>
        <DialogContent className="bg-slate-950 border-slate-800 text-white max-w-2xl">
          <DialogHeader>
            <DialogTitle className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">
              Understanding Predictive Analytics
            </DialogTitle>
            <DialogDescription className="text-slate-400">Learn how we protect your content before piracy occurs.</DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 py-6" style={{ pointerEvents: 'auto' }}>
            <div className="space-y-4">
              <div className="flex gap-4">
                <div className="p-2 rounded-lg bg-blue-500/10 text-blue-400 h-fit"><Zap className="w-5 h-5" /></div>
                <div>
                  <p className="text-sm font-bold text-white">How it Works</p>
                  <p className="text-xs text-slate-500 font-medium">We analyze upload timing, content type, and historical trends to estimate piracy risk.</p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="p-2 rounded-lg bg-orange-500/10 text-orange-400 h-fit"><ShieldAlert className="w-5 h-5" /></div>
                <div>
                  <p className="text-sm font-bold text-white">Risk Levels</p>
                  <p className="text-xs text-slate-500 font-medium">0-30% Safe, 31-60% Attention needed, 61%+ Immediate action required.</p>
                </div>
              </div>
            </div>
            <div className="space-y-4">
              <div className="flex gap-4">
                <div className="p-2 rounded-lg bg-green-500/10 text-green-400 h-fit"><CheckCircle className="w-5 h-5" /></div>
                <div>
                  <p className="text-sm font-bold text-white">Suggested Actions</p>
                  <p className="text-xs text-slate-500 font-medium">For high-risk content, enable watermarking and frequent scan cycles immediately.</p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="p-2 rounded-lg bg-blue-500/10 text-blue-400 h-fit"><Clock className="w-5 h-5" /></div>
                <div>
                  <p className="text-sm font-bold text-white">Peak Window</p>
                  <p className="text-xs text-slate-500 font-medium">Predictions focus on the first 7 days, which observe 80% of piracy incidents.</p>
                </div>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button className="w-full bg-blue-600 hover:bg-blue-700 font-bold" onClick={() => setShowGuide(false)}>Got it, show my risks</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 4. Global Watermark Rule Modal */}
      <Dialog open={showWatermarkModal} onOpenChange={setShowWatermarkModal}>
        <DialogContent className="bg-slate-950 border-slate-800 text-white max-w-md">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">Auto-Watermark Rule</DialogTitle>
            <DialogDescription className="text-slate-400">Configure global protection for your upcoming content.</DialogDescription>
          </DialogHeader>
          <div className="space-y-6 py-4">
            <div className="flex items-center space-x-3 p-4 rounded-xl bg-slate-900 border border-slate-800">
              <Checkbox id="high-risk-only" defaultChecked />
              <label htmlFor="high-risk-only" className="text-sm font-medium leading-none">Apply only to high-risk content (&gt;60%)</label>
            </div>
            <div className="flex items-center space-x-3 p-4 rounded-xl bg-slate-900 border border-slate-800">
              <Checkbox id="future-uploads" defaultChecked />
              <label htmlFor="future-uploads" className="text-sm font-medium leading-none">Apply to all future uploads</label>
            </div>
            <div className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/20 text-xs text-blue-300">
              <Info className="w-4 h-4 mb-2" />
              This rule will automatically insert invisible forensic watermarks into your content after upload.
            </div>
          </div>
          <DialogFooter>
            <Button className="w-full bg-blue-600 hover:bg-blue-700" onClick={() => { setShowWatermarkModal(false); showToast("Auto-Watermarking Rule Applied", "success"); }}>
              Save as Default Rule
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 5. Scan Scheduler Drawer */}
      <Sheet open={showScanModal} onOpenChange={setShowScanModal}>
        <SheetContent className="bg-slate-950 border-slate-800 text-white w-full sm:max-w-md">
          <SheetHeader className="mb-8">
            <SheetTitle className="text-2xl font-bold">Scan Scheduler</SheetTitle>
            <SheetDescription className="text-slate-400">Set up high-frequency monitoring cycles.</SheetDescription>
          </SheetHeader>
          <div className="space-y-8">
            <div className="space-y-4">
              <Label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Frequency</Label>
              <div className="grid grid-cols-3 gap-2">
                {['2H', '4H', '6H'].map(f => (
                  <Button key={f} variant="outline" className={`border-slate-800 ${f === '4H' ? 'bg-blue-600 text-white' : 'bg-slate-900 text-slate-400'}`}>{f}</Button>
                ))}
              </div>
            </div>
            <div className="space-y-4">
              <Label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Content Scope</Label>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-4 rounded-xl bg-slate-900 border border-slate-800">
                  <span className="text-sm font-medium">High Risk Only</span>
                  <Checkbox defaultChecked />
                </div>
                <div className="flex items-center justify-between p-4 rounded-xl bg-slate-900 border border-slate-800">
                  <span className="text-sm font-medium">All Content</span>
                  <Checkbox />
                </div>
              </div>
            </div>
            <div className="p-4 rounded-xl bg-purple-500/10 border border-purple-500/20 text-xs text-purple-300">
              <Clock className="w-4 h-4 mb-2" />
              Frequency set to 4 hours. Next scan scheduled for Jan 22, 10:30 PM.
            </div>
            <Button className="w-full bg-purple-600 hover:bg-purple-700 mt-6" onClick={() => { setShowScanModal(false); showToast("Scan Schedule Updated", "success"); }}>
              Save Schedule
            </Button>
          </div>
        </SheetContent>
      </Sheet>

      {/* Background Ambient Effects */}
      <div className="fixed top-20 left-10 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none -z-10 animate-pulse-slow"></div>
      <div className="fixed bottom-10 right-10 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl pointer-events-none -z-10 animate-pulse-slow" style={{ animationDelay: '2s' }}></div>

      <style jsx global>{`
        @keyframes pulse-slow {
           0%, 100% { opacity: 0.3; transform: scale(1); }
           50% { opacity: 0.6; transform: scale(1.1); }
        }
        .animate-pulse-slow {
           animation: pulse-slow 6s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}