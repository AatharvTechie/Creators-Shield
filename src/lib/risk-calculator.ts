
interface VideoData {
    videoId: string;
    title: string;
    isShort: boolean;
    uploadDate: Date;
    views?: string;
    thumbnail?: string;
}

interface ViolationData {
    detectedAt: Date;
    type: string;
    platform: string;
}

interface RiskFactor {
    factor: string;
    impact: 'low' | 'medium' | 'high';
    description: string;
}

interface RiskAnalysis {
    video: VideoData;
    riskScore: number; // 0-100
    riskLabel: 'Low' | 'Medium' | 'High';
    reasons: string[];
    predictedViolationDate?: Date;
    confidence: number;
    recommendations: string[];
    // New detailed fields
    category?: string;
    contributingFactors: RiskFactor[];
    piracyWindow: string; // e.g. "Next 7 Days"
    regionalRisk?: string; // e.g. "High in SE Asia"
    trendMatch?: number; // 0-100
}

export class RiskCalculator {
    calculateRisk(video: VideoData, pastViolations: ViolationData[]): RiskAnalysis {
        let score = 0;
        const reasons: string[] = [];
        const recommendations: string[] = [];
        const contributingFactors: RiskFactor[] = [];

        // Topic/Category detection (Simple simulation)
        const musicKeywords = ['music', 'song', 'remix', 'lyrics'];
        const movieKeywords = ['trailer', 'scene', 'movie', 'short film'];
        let category = 'Others';
        if (musicKeywords.some(kw => video.title.toLowerCase().includes(kw))) category = 'Music/Lyrics';
        if (movieKeywords.some(kw => video.title.toLowerCase().includes(kw))) category = 'Movie/Scene';

        // 1. Base Risks (Shorts)
        if (video.isShort) {
            score += 35;
            reasons.push("Short-form content (High Remix Risk)");
            recommendations.push("Add visible watermarks to Shorts");
            contributingFactors.push({
                factor: "Format Analysis",
                impact: "high",
                description: "YouTube Shorts are 3x more likely to be mirrored on TikTok/Reels."
            });
        }

        // 1. Base Risks
        if (video.isShort) {
            score += 35;
            reasons.push("Short-form content (High Remix Risk)");
            recommendations.push("Add visible watermarks to Shorts");
        } else {
            score += 10;
        }

        // 2. Recency Risk
        const daysSinceUpload = (Date.now() - new Date(video.uploadDate).getTime()) / (1000 * 60 * 60 * 24);
        if (daysSinceUpload < 7) {
            score += 20;
            reasons.push("Recently uploaded (Peak Piracy Window)");
            contributingFactors.push({
                factor: "Upload Timing",
                impact: "medium",
                description: "First 7 days observe 80% of total piracy incidents."
            });
        }

        // 3. Violation History
        const recentViolations = pastViolations.filter(v =>
            (Date.now() - new Date(v.detectedAt).getTime()) < (30 * 24 * 60 * 60 * 1000)
        );

        if (recentViolations.length > 2) {
            score += 30;
            reasons.push("High frequency of recent channel violations");
            contributingFactors.push({
                factor: "Historical Trends",
                impact: "high",
                description: "This channel has high recurring violation patterns."
            });
            recommendations.push("Enable aggressive auto-scan");
        }

        // 4. Keyword Risks
        const riskyKeywords = ['music', 'song', 'remix', 'dance', 'trend', 'challenge'];
        if (riskyKeywords.some(kw => video.title.toLowerCase().includes(kw))) {
            const matchCount = riskyKeywords.filter(kw => video.title.toLowerCase().includes(kw)).length;
            score += 15;
            reasons.push("High-risk content keywords detected");
            contributingFactors.push({
                factor: "Keyword Matching",
                impact: "medium",
                description: `${matchCount} high-risk keywords found in metadata.`
            });
        }

        // 5. Simulated Region data
        const regions = ['Global', 'North America', 'India', 'Europe', 'South East Asia'];
        const regionalRisk = regions[Math.floor(Math.random() * regions.length)] + (score > 50 ? ": High Risk Zone" : ": Normal Risk");

        // Cap score
        score = Math.min(Math.max(score, 0), 100);

        // Determine Label
        let label: 'Low' | 'Medium' | 'High' = 'Low';
        if (score > 66) label = 'High';
        else if (score > 33) label = 'Medium';

        const confidence = Math.min(50 + (pastViolations.length * 5), 95);

        const predictedDate = new Date();
        predictedDate.setDate(predictedDate.getDate() + (score > 60 ? 3 : 14));

        return {
            video,
            riskScore: score,
            riskLabel: label,
            reasons,
            predictedViolationDate: predictedDate,
            confidence,
            recommendations,
            category,
            contributingFactors,
            piracyWindow: score > 50 ? "Next 7 Days" : "Next 30 Days",
            regionalRisk,
            trendMatch: Math.min(score + (Math.random() * 10), 99)
        };
    }

    calculateOverallRisk(videoRisks: RiskAnalysis[]): number {
        if (videoRisks.length === 0) return 0;
        return Math.round(videoRisks.reduce((acc, curr) => acc + curr.riskScore, 0) / videoRisks.length);
    }
}

export const riskCalculator = new RiskCalculator();
