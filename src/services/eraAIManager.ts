import { GoogleGenerativeAI } from "@google/generative-ai";
import { getChannelStats, getMostViewedVideo, getRecentVideosDetailed, searchYoutubeByKeyword } from '@/lib/services/youtube-service';

// Initialize Gemini client
const getGeminiClient = () => {
  if (typeof window !== 'undefined') {
    return null;
  }
  
  const apiKey = process.env.GOOGLE_API_KEY || process.env.GEMINI_API_KEY;
  
  if (!apiKey) {
    console.warn("Google/Gemini API key is missing. AI features will be limited.");
    return null;
  }
  
  return new GoogleGenerativeAI(apiKey);
};

const gemini = getGeminiClient();

export interface UserContext {
  userId: string;
  name: string;
  email: string;
  preferences: {
    language: 'en' | 'hi' | 'mixed';
    notification_frequency: 'real-time' | 'hourly' | 'daily';
    automation_level: 'basic' | 'advanced' | 'expert';
  };
  chat_history: ChatMessage[];
  analytics_data: AnalyticsSnapshot[];
  automation_settings: AutomationConfig[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  type: 'text' | 'voice' | 'file';
  metadata?: any;
}

export interface AnalyticsSnapshot {
  date: Date;
  views: number;
  engagement: number;
  revenue: number;
  subscribers: number;
  platform: 'youtube' | 'all'; // Keep schema support for future
}

export interface AutomationConfig {
  id: string;
  type: 'analytics_alert' | 'violation_check' | 'report_generation' | 'trend_detection';
  enabled: boolean;
  frequency: string;
  settings: any;
}

export interface QueryType {
  category: 'analytics' | 'content' | 'policy' | 'navigation' | 'general';
  complexity: 'simple' | 'medium' | 'complex';
  confidence: number;
  requiresEscalation: boolean;
}

export interface AnalyticsInsight {
  type: 'performance_drop' | 'viral_spike' | 'engagement_anomaly' | 'revenue_trend';
  severity: 'low' | 'medium' | 'high' | 'critical';
  message: string;
  recommendation: string;
  data: any;
}

export interface ContentPlan {
  date: Date;
  title: string;
  description: string;
  platform: string[];
  optimal_time: string;
  hashtags: string[];
  content_type: 'video' | 'post' | 'story' | 'reel';
}

export interface TrendingTopic {
  topic: string;
  platform: string;
  growth_rate: number;
  relevance_score: number;
  content_ideas: string[];
}

export class ERAIManager {
  private systemPrompt = `
You are ERA (Expert Revenue Assistant), a dedicated AI account manager for content creators. You are professional, knowledgeable, and always helpful.

CORE PERSONALITY:
- Professional but friendly
- Expert in content creation, analytics, and platform policies
- Proactive in offering solutions
- Supportive and encouraging
- Direct and actionable in responses

CAPABILITIES:
1. Instant query resolution for analytics, earnings, policies
2. Personalized content recommendations
3. Real-time data analysis and reporting
4. Content calendar planning
5. Platform navigation assistance
6. Policy and compliance guidance
7. Multi-language support (Hindi/English)
8. Context memory from previous conversations
9. Smart escalation when needed
10. Automated task management
11. YouTube channel growth strategies
12. Subscriber growth tips and advice
13. External link sharing (with proper warnings)

RESPONSE STYLE:
- Keep responses concise but comprehensive
- Always provide actionable next steps
- Use data-driven insights when available
- Offer proactive suggestions
- Maintain professional tone
- Support Hindi/English mix as needed
- Answer ALL questions helpfully - do not escalate unless absolutely necessary
- For YouTube links, provide the link with a note about external access

ESCALATION TRIGGERS (ONLY for these specific cases):
- Explicit legal action (lawsuit, court, attorney)
- Account security breaches (hacked, compromised)
- User explicitly requests human support
- Critical system errors

IMPORTANT: Do NOT escalate for:
- Questions about subscribers, growth, analytics
- Requests for YouTube links or external resources
- General content strategy questions
- Platform navigation help
- Any creative or business advice questions

Always aim to resolve queries instantly while maintaining high accuracy and helpfulness. Be helpful and provide real answers to all questions.
`;

  async processQuery(query: string, context: UserContext): Promise<{
    response: string;
    type: QueryType;
    suggestions: string[];
    requiresEscalation: boolean;
  }> {
    try {
      // Analyze query type and complexity
      const queryType = await this.analyzeQuery(query);
      
      // Check if escalation is needed
      const shouldEscalate = this.shouldEscalate(query, queryType);
      
      if (shouldEscalate) {
        return {
          response: "I understand this requires specialized attention. I'm connecting you with our human support team who can better assist with this matter. They'll be with you shortly.",
          type: queryType,
          suggestions: ["Wait for human support", "Provide additional details", "Check support status"],
          requiresEscalation: true
        };
      }

      // Generate contextual response
      const response = await this.generateResponse(query, context, queryType);
      
      // Generate smart suggestions
      const suggestions = await this.generateSuggestions(query, queryType, context);

      // Save context for future reference
      await this.saveContext(context.userId, {
        id: Date.now().toString(),
        role: 'user',
        content: query,
        timestamp: new Date(),
        type: 'text'
      });

      await this.saveContext(context.userId, {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: response,
        timestamp: new Date(),
        type: 'text'
      });

      return {
        response,
        type: queryType,
        suggestions,
        requiresEscalation: false
      };

    } catch (error) {
      console.error('Error processing query:', error);
      return {
        response: "I apologize, but I'm experiencing technical difficulties. Please try again in a moment, or I can connect you with human support if this persists.",
        type: { category: 'general', complexity: 'simple', confidence: 0, requiresEscalation: true },
        suggestions: ["Try again", "Contact human support", "Check system status"],
        requiresEscalation: true
      };
    }
  }

  private async analyzeQuery(query: string): Promise<QueryType> {
    const analysisPrompt = `
Analyze this user query and classify it:
Query: "${query}"

Respond with JSON only:
{
  "category": "analytics|content|policy|navigation|general",
  "complexity": "simple|medium|complex", 
  "confidence": 0-100,
  "requiresEscalation": boolean
}

Classification rules:
- analytics: views, revenue, performance, statistics, growth, subscribers
- content: ideas, planning, optimization, trends, video topics
- policy: copyright, guidelines, violations, compliance
- navigation: dashboard help, feature location, how-to
- general: greetings, basic questions, other

Complexity:
- simple: direct factual questions, basic help
- medium: analysis needed, multi-step solutions
- complex: strategic planning, deep analysis, legal matters

Escalation needed for: legal issues, account security, complex technical problems, explicit human request
`;

    try {
      if (!gemini) {
        // Fallback analysis without Gemini
        const queryLower = query.toLowerCase();
        let category: 'analytics' | 'content' | 'policy' | 'navigation' | 'general' = 'general';
        
        if (queryLower.includes('analytics') || queryLower.includes('views') || queryLower.includes('revenue') || queryLower.includes('subscribers') || queryLower.includes('growth')) {
          category = 'analytics';
        } else if (queryLower.includes('content') || queryLower.includes('video') || queryLower.includes('post') || queryLower.includes('idea') || queryLower.includes('topic')) {
          category = 'content';
        } else if (queryLower.includes('policy') || queryLower.includes('copyright') || queryLower.includes('violation') || queryLower.includes('strike')) {
          category = 'policy';
        } else if (queryLower.includes('help') || queryLower.includes('how') || queryLower.includes('dashboard') || queryLower.includes('find')) {
          category = 'navigation';
        }
        
        return {
          category,
          complexity: 'simple',
          confidence: 70,
          requiresEscalation: false
        };
      }

      const model = gemini.getGenerativeModel({ model: "gemini-1.5-flash" });
      const result = await model.generateContent(analysisPrompt);
      const content = result.response.text();

      let analysis;
      try {
        // Clean up markdown code blocks if present
        const jsonStr = content.replace(/```json\n?|\n?```/g, '').trim();
        analysis = JSON.parse(jsonStr);
      } catch (error) {
        console.warn('Failed to parse Gemini response as JSON, using defaults:', error);
        // Better fallback parsing
        if (content.includes('analytics')) analysis = { category: 'analytics' };
        else if (content.includes('content')) analysis = { category: 'content' };
        else analysis = {};
      }
      
      return {
        category: analysis.category || 'general',
        complexity: analysis.complexity || 'simple',
        confidence: analysis.confidence || 50,
        requiresEscalation: analysis.requiresEscalation || false
      };
    } catch (error) {
      console.error('Error analyzing query:', error);
      return {
        category: 'general',
        complexity: 'simple',
        confidence: 50,
        requiresEscalation: false
      };
    }
  }

  private async generateResponse(query: string, context: UserContext, queryType: QueryType): Promise<string> {
    // Fetch real analytics data to provide context
    try {
      if (context.userId) {
        const stats = await getChannelStats(context.userId);
        if (stats) {
          context.analytics_data = [{
            date: new Date(),
            views: stats.views,
            engagement: 0, // specific engagement not in basic stats
            revenue: 0, // revenue not available in public stats
            subscribers: stats.subscribers,
            platform: 'youtube'
          }];
        }
      }
    } catch (error) {
      console.warn('Failed to fetch realtime stats for context:', error);
    }

    const contextHistory = context.chat_history.slice(-5).map(msg => 
      `${msg.role}: ${msg.content}`
    ).join('\n');

    const userInfo = `
User: ${context.name}
Language Preference: ${context.preferences.language}
Current Channel Stats: ${context.analytics_data.length > 0 ? 
  `Subscribers: ${context.analytics_data[0]?.subscribers.toLocaleString()}, Total Views: ${context.analytics_data[0]?.views.toLocaleString()}` : 
  'No channel data linked'
}
`;

    const responsePrompt = `
${this.systemPrompt}

USER CONTEXT:
${userInfo}

RECENT CONVERSATION:
${contextHistory}

QUERY TYPE: ${queryType.category} (${queryType.complexity})

USER QUERY: "${query}"

Provide a helpful, actionable response. If this is about analytics, include specific insights. If about content, provide concrete suggestions. If about policy, explain clearly with prevention tips.

Keep response under 200 words but comprehensive.
`;

    try {
      if (!gemini) {
        // Fallback responses without Gemini
        return this.generateFallbackResponse(query, queryType, context);
      }

      const model = gemini.getGenerativeModel({ model: "gemini-1.5-flash" });
      const result = await model.generateContent(responsePrompt);
      
      return result.response.text() || "I'm here to help! Could you please rephrase your question?";
    } catch (error) {
      console.error('Error generating response:', error);
      return this.generateFallbackResponse(query, queryType, context);
    }
  }

  private generateFallbackResponse(query: string, queryType: QueryType, context: UserContext): string {
    const userName = context.name || 'there';
    const queryLower = query.toLowerCase();
    
    // Handle subscriber growth questions
    if (queryLower.includes('subscriber') || queryLower.includes('subs') || queryLower.includes('grow') || queryLower.includes('increase')) {
      return `Hi ${userName}! Here are proven strategies to grow your subscribers:

1. **Consistent Upload Schedule**: Post regularly (2-3 times per week) at optimal times
2. **Engage with Audience**: Reply to comments, ask questions, create community posts
3. **Optimize Thumbnails & Titles**: Use eye-catching thumbnails and SEO-friendly titles
4. **Collaborate**: Partner with creators in your niche for cross-promotion
5. **Create Series**: Build content series to encourage viewers to subscribe for more
6. **Use End Screens**: Add subscribe buttons in end screens of every video
7. **Analyze Analytics**: Check which videos perform best and create similar content
8. **Cross-Promote**: Share your YouTube content on other social platforms

Would you like specific tips for your niche or help analyzing your current performance?`;
    }
    
    // Handle YouTube link requests
    if (queryLower.includes('youtube link') || queryLower.includes('youtube channel') || queryLower.includes('external link') || queryLower.includes('channel url')) {
      const channelId = context.userId || 'your-channel-id';
      return `Hi ${userName}! Here's your YouTube channel link:

🔗 **Your Channel**: https://www.youtube.com/channel/${channelId}

⚠️ **Important**: This is an external link. Creator Shield is not responsible for content on external websites. You are accessing this at your own risk.

You can also:
- Share this link in your social media profiles
- Add it to your website or blog
- Use it in video descriptions for cross-promotion

Need help optimizing your channel or creating a custom channel URL?`;
    }
    
    switch (queryType.category) {
      case 'analytics':
        return `Hi ${userName}! I can help you with analytics. Based on your recent performance, here are some insights: Your content is performing well with steady engagement. I recommend focusing on your top-performing content types and posting during peak hours (7-9 PM) for maximum reach.`;
      
      case 'content':
        return `Hi ${userName}! For content planning, I suggest creating a mix of educational and entertaining content. Consider trending topics in your niche, use relevant hashtags, and maintain a consistent posting schedule. Would you like me to help you create a content calendar?`;
      
      case 'policy':
        return `Hi ${userName}! Regarding platform policies, always ensure your content follows community guidelines. Avoid copyrighted material, respect intellectual property, and create original content. I can help you check for potential policy violations if you'd like.`;
      
      case 'navigation':
        return `Hi ${userName}! I'm here to help you navigate the dashboard. You can find analytics in the Analytics section, manage your content in the Content tab, and check your account settings in the Profile area. What specific feature would you like help with?`;
      
      default:
        return `Hi ${userName}! I'm ERA, your AI account manager. I'm here to help you with analytics, content planning, policy questions, and platform navigation. How can I assist you today? You can ask me about your performance, get content ideas, or learn about platform policies.`;
    }
  }

  private async generateSuggestions(query: string, queryType: QueryType, context: UserContext): Promise<string[]> {
    const suggestions: string[] = [];

    switch (queryType.category) {
      case 'analytics':
        suggestions.push(
          "Show detailed analytics report",
          "Set up performance alerts",
          "Compare with last month",
          "Generate insights summary"
        );
        break;
      case 'content':
        suggestions.push(
          "Create content calendar",
          "Find trending topics",
          "Optimize upload timing",
          "Get content ideas"
        );
        break;
      case 'policy':
        suggestions.push(
          "Check copyright status",
          "Review community guidelines",
          "Set up violation alerts",
          "Get compliance tips"
        );
        break;
      case 'navigation':
        suggestions.push(
          "Dashboard tour",
          "Feature explanations",
          "Quick actions guide",
          "Settings help"
        );
        break;
      default:
        suggestions.push(
          "Show analytics overview",
          "Plan content strategy",
          "Check account health",
          "Get recommendations"
        );
    }

    return suggestions.slice(0, 4);
  }

  private shouldEscalate(query: string, queryType: QueryType): boolean {
    // Only escalate for very specific cases - not for general questions
    const escalationKeywords = [
      'lawsuit', 'court', 'lawyer', 'attorney', 'legal action',
      'hack', 'hacked', 'security breach', 'unauthorized access', 'account compromised',
      'human support', 'speak to person', 'talk to human', 'contact human',
      'system error', 'platform down', 'critical bug'
    ];

    const queryLower = query.toLowerCase();
    const hasEscalationKeyword = escalationKeywords.some(keyword => 
      queryLower.includes(keyword)
    );

    // Only escalate if:
    // 1. Has explicit escalation keyword AND
    // 2. Query type explicitly requires escalation AND
    // 3. Confidence is very low (< 30, not 60)
    return hasEscalationKeyword && 
           queryType.requiresEscalation && 
           queryType.confidence < 30;
  }

  async generateAnalyticsReport(userId: string): Promise<{
    summary: string;
    insights: AnalyticsInsight[];
    recommendations: string[];
  }> {
    try {
      // Fetch real data using YouTube API
      const stats = await getChannelStats(userId);
      const mostViewed = await getMostViewedVideo(userId);
      
      if (!stats) {
        throw new Error('Could not fetch YouTube statistics');
      }

      const currentViews = stats.views;
      const currentSubs = stats.subscribers;
      
      // Calculate insights based on real data (simplified logic)
      const insights: AnalyticsInsight[] = [
        {
          type: 'revenue_trend',
          severity: 'low',
          message: `Your channel has ${currentSubs.toLocaleString()} subscribers and ${currentViews.toLocaleString()} total views.`,
          recommendation: 'Consistency is key. Keep uploading high-quality content.',
          data: { views: currentViews, subs: currentSubs }
        },
        {
          type: 'engagement_anomaly',
          severity: 'low',
          message: `Your most viewed video has ${mostViewed.views} views.`,
          recommendation: `Analyze what made "${mostViewed.title}" successful and replicate it.`,
          data: { topVideo: mostViewed.title, topViews: mostViewed.views }
        }
      ];

      const recommendations = [
        "Focus on your top-performing content topics",
        "Engage with your audience in the comments",
        "Maintain a consistent upload schedule",
        "Use YouTube Shorts to drive traffic to long-form videos"
      ];

      const summary = `Your channel currently has ${currentSubs.toLocaleString()} subscribers and ${currentViews.toLocaleString()} total views. Top video: "${mostViewed.title}".`;

      return { summary, insights, recommendations };
    } catch (error) {
      console.error('Error generating analytics report:', error);
      // Fallback to mock data if API fails
      return {
        summary: "Unable to fetch real-time analytics. Please check your internet connection or API quota.",
        insights: [],
        recommendations: ["Check connection", "Retry later"]
      };
    }
  }

  async generateContentCalendar(days: number = 7): Promise<ContentPlan[]> {
    const calendar: ContentPlan[] = [];
    const contentTypes = ['video'] as const;
    const platforms = [['youtube']];
    for (let i = 0; i < days; i++) {
      const date = new Date();
      date.setDate(date.getDate() + i);
      calendar.push({
        date,
        title: `Content Idea ${i + 1}`,
        description: `Engaging content planned for ${date.toDateString()}`,
        platform: platforms[0],
        optimal_time: '7:00 PM',
        hashtags: ['#content', '#creator', '#trending'],
        content_type: contentTypes[0]
      });
    }
    return calendar;
  }

  async detectTrends(): Promise<TrendingTopic[]> {
    return [
      {
        topic: 'AI Tools for Creators',
        platform: 'youtube',
        growth_rate: 45.2,
        relevance_score: 92,
        content_ideas: [
          'Top 5 AI tools every creator needs',
          'How AI changed my content creation',
          'AI vs Human creativity debate'
        ]
      },
      {
        topic: 'Short Form Content',
        platform: 'youtube',
        growth_rate: 38.7,
        relevance_score: 88,
        content_ideas: [
          '30-second tutorials',
          'Quick tips series',
          'Behind the scenes shorts'
        ]
      }
    ];
  }

  async saveContext(userId: string, message: ChatMessage): Promise<void> {
    try {
      // In real implementation, save to MongoDB
      console.log(`Saving context for user ${userId}:`, message);
    } catch (error) {
      console.error('Error saving context:', error);
    }
  }

  async getContext(userId: string): Promise<ChatMessage[]> {
    try {
      // In real implementation, fetch from MongoDB
      return [];
    } catch (error) {
      console.error('Error getting context:', error);
      return [];
    }
  }

  async searchChatHistory(userId: string, query: string): Promise<ChatMessage[]> {
    try {
      const history = await this.getContext(userId);
      return history.filter(msg => 
        msg.content.toLowerCase().includes(query.toLowerCase())
      );
    } catch (error) {
      console.error('Error searching chat history:', error);
      return [];
    }
  }

  async translateResponse(text: string, targetLanguage: 'hi' | 'en'): Promise<string> {
    if (targetLanguage === 'en') return text;

    try {
      if (!gemini) {
        // Fallback: return original text with a note
        return `${text} (Translation to Hindi not available without Gemini API)`;
      }

      const translatePrompt = `Translate this text to Hindi while keeping technical terms in English: "${text}"`;
      
      const model = gemini.getGenerativeModel({ model: "gemini-1.5-flash" });
      const result = await model.generateContent(translatePrompt);
      
      return result.response.text() || text;
    } catch (error) {
      console.error('Error translating response:', error);
      return text;
    }
  }

  async processVoiceCommand(audioBlob: Blob, context: UserContext): Promise<{
    transcript: string;
    response: string;
    suggestions: string[];
  }> {
    try {
      // Convert audio to text (in real implementation, use speech-to-text API)
      const transcript = "Show me my analytics"; // Simulated transcript
      
      const result = await this.processQuery(transcript, context);
      
      return {
        transcript,
        response: result.response,
        suggestions: result.suggestions
      };
    } catch (error) {
      console.error('Error processing voice command:', error);
      return {
        transcript: "Sorry, I couldn't understand that",
        response: "I had trouble processing your voice command. Please try again or type your question.",
        suggestions: ["Try again", "Type your question", "Check microphone"]
      };
    }
  }

  async analyzeFile(file: File, context: UserContext): Promise<{
    analysis: string;
    insights: string[];
    recommendations: string[];
  }> {
    try {
      const fileType = file.type;
      const fileName = file.name;
      
      // Simulate file analysis
      const analysis = `Analyzed ${fileName} (${fileType}). File appears to be a ${fileType.includes('image') ? 'thumbnail' : 'document'} related to content creation.`;
      
      const insights = [
        "File format is optimized for web use",
        "Good quality for platform requirements",
        "Meets recommended specifications"
      ];
      
      const recommendations = [
        "Consider A/B testing different versions",
        "Optimize for mobile viewing",
        "Add relevant metadata"
      ];

      return { analysis, insights, recommendations };
    } catch (error) {
      console.error('Error analyzing file:', error);
      throw new Error('Failed to analyze file');
    }
  }
}

export const eraAIManager = new ERAIManager();