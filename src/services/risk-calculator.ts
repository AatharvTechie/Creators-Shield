// risk-calculator.ts
// Runtime risk calculation logic for predictive analytics

export function calculateRiskScore(video: any, violations: any[]): number {
  // Compute a 0-100 risk score based on:
  // Violation frequency, video type, audio reuse, upload→violation delay, match score trends
  let score = 0;
  if (!video || !violations) return score;

  // Example logic (customize as needed):
  const violationCount = violations.length;
  if (violationCount > 0) score += 30;
  if (video.isShort) score += 20;
  // Add more logic for audio reuse, delay, match trends...
  // Clamp score
  return Math.min(100, score);
}

export function getRiskLabel(score: number): string {
  if (score <= 33) return '🟢 Low';
  if (score <= 66) return '🟡 Medium';
  return '🔴 High';
}

export function identifyHighRiskVideos(videos: any[], violations: Record<string, any[]>): any[] {
  // Sort and return top 3-5 risky videos
  const scored = videos.map((v: any) => ({
    ...v,
    riskScore: calculateRiskScore(v, violations[v.id] || [])
  }));
  scored.sort((a: any, b: any) => b.riskScore - a.riskScore);
  return scored.slice(0, 5);
}

export function generateRecommendations(video: any, riskScore: number): string[] {
  // Generate runtime AI suggestions (examples)
  const recs: string[] = [];
  if (riskScore > 66) recs.push('Add watermark');
  if (riskScore > 50) recs.push('Enable auto-scan');
  if (riskScore > 33) recs.push('Schedule review');
  return recs;
}

export function calculateConfidence(violations: any[]): number {
  // Confidence based on number of similar past cases
  const count = violations.length;
  if (count > 20) return 90;
  if (count > 10) return 74;
  if (count > 5) return 60;
  return 40;
}
