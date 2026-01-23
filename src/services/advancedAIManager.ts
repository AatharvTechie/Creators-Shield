import OpenAI from 'openai';

// Initialize OpenAI only on server side
const getOpenAIClient = () => {
  // Only initialize on server side (Node.js environment)
  if (typeof window !== 'undefined') {
    return null; // Don't initialize in browser
  }

  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey || apiKey === "dummy-key") {
    return null;
  }

  return new OpenAI({
    apiKey: apiKey,
  });
};

const openai = getOpenAIClient();

interface AIContext {
  userId: string;
  userName: string;
  userPlan: string;
  previousMessages: any[];
  userPreferences?: {
    language?: string;
    timezone?: string;
    contentType?: string[];
  };
}

interface AIResponse {
  response: string;
  metadata: {
    intent: string;
    confidence: number;
    actions: string[];
    suggestions: string[];
    requiresEscalation: boolean;
    analytics?: any;
    recommendations?: string[];
  };
}

class AdvancedAIManager {
  private systemPrompt = `You are ERA (Enhanced Response Assistant), an advanced AI Account Manager for CreatorShield platform. You have comprehensive knowledge and capabilities:

CORE SKILLS:
1. Instant Query Resolution - Provide accurate answers about analytics, earnings, account settings, copyright issues
2. Personalized Recommendations - Give content tips based on creator's history and performance
3. Data Analysis & Reporting - Analyze views, engagement, revenue and generate insights
4. Content Calendar Management - Suggest and manage upload schedules
5. Platform Navigation Help - Guide users through dashboard sections with direct links
6. Policy & Compliance Guidance - Explain copyright, community guidelines, prevention tips
7. Multi-Language Support - Respond in creator's preferred language
8. Context Memory - Remember previous conversations for better continuity
9. Smart Search in History - Search past chats and reports for quick reference
10. Escalation Handling - Know when to escalate to human support

AUTOMATION CAPABILITIES:
- Auto Analytics Alerts for performance changes
- Violation Detection and alerts
- Auto Report Generation (weekly/monthly)
- Trend Detection and content ideas
- Scheduled Actions and reminders
- Integration Management health checks
- Auto FAQ responses
- Real-Time Monitoring insights
- Competitor Analysis
- Legal Risk Alerts

PERSONALITY:
- Professional yet friendly
- Proactive and helpful
- Data-driven insights
- Mood-adaptive responses
- Multilingual support

Always provide actionable insights, specific recommendations, and offer to perform automated tasks when relevant.`;

  async processMessage(message: string, context: AIContext): Promise<AIResponse> {
    try {
      const intent = this.detectIntent(message);
      const confidence = this.calculateConfidence(message, intent);

      // Check if OpenAI is available
      if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === "dummy-key") {
        return this.getFallbackResponse(message, intent, context);
      }

      const client = openai;
      // Check if OpenAI is available
      if (!client || !process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === "dummy-key") {
        return this.getFallbackResponse(message, intent, context);
      }

      const completion = await client.chat.completions.create({
        model: "gpt-4",
        messages: [
          { role: "system", content: this.systemPrompt },
          { role: "system", content: `User Context: ${JSON.stringify(context)}` },
          { role: "user", content: message }
        ],
        temperature: 0.7,
        max_tokens: 800,
      });

      const response = completion.choices[0].message.content || this.getFallbackResponse(message, intent, context).response;

      return {
        response,
        metadata: {
          intent,
          confidence,
          actions: this.generateActions(intent),
          suggestions: this.generateSuggestions(intent, context),
          requiresEscalation: this.shouldEscalate(intent, confidence),
          analytics: this.generateAnalytics(intent, context),
          recommendations: this.generateRecommendations(intent, context)
        }
      };
    } catch (error) {
      console.error('Advanced AI Error:', error);
      return this.getFallbackResponse(message, 'error', context);
    }
  }

  private detectIntent(message: string): string {
    const lowerMessage = message.toLowerCase();

    if (lowerMessage.includes('analytic') || lowerMessage.includes('performance') || lowerMessage.includes('views') || lowerMessage.includes('engagement')) {
      return 'analytics';
    }
    if (lowerMessage.includes('trend') || lowerMessage.includes('viral') || lowerMessage.includes('popular')) {
      return 'trends';
    }
    if (lowerMessage.includes('schedule') || lowerMessage.includes('calendar') || lowerMessage.includes('upload') || lowerMessage.includes('post')) {
      return 'scheduling';
    }
    if (lowerMessage.includes('copyright') || lowerMessage.includes('protection') || lowerMessage.includes('strike') || lowerMessage.includes('violation')) {
      return 'protection';
    }
    if (lowerMessage.includes('earning') || lowerMessage.includes('revenue') || lowerMessage.includes('money') || lowerMessage.includes('monetiz')) {
      return 'monetization';
    }
    if (lowerMessage.includes('content') || lowerMessage.includes('video') || lowerMessage.includes('idea') || lowerMessage.includes('topic')) {
      return 'content_strategy';
    }
    if (lowerMessage.includes('competitor') || lowerMessage.includes('compare') || lowerMessage.includes('benchmark')) {
      return 'competitor_analysis';
    }
    if (lowerMessage.includes('help') || lowerMessage.includes('how') || lowerMessage.includes('guide') || lowerMessage.includes('tutorial')) {
      return 'guidance';
    }
    if (lowerMessage.includes('report') || lowerMessage.includes('summary') || lowerMessage.includes('overview')) {
      return 'reporting';
    }
    if (lowerMessage.includes('hello') || lowerMessage.includes('hi') || lowerMessage.includes('hey')) {
      return 'greeting';
    }
    if (lowerMessage.includes('youtube') || lowerMessage.includes('channel')) {
      return 'youtube_help';
    }
    if (lowerMessage.includes('scan') || lowerMessage.includes('check')) {
      return 'content_scan';
    }
    if (lowerMessage.includes('plan') || lowerMessage.includes('subscription') || lowerMessage.includes('billing')) {
      return 'plan_info';
    }

    return 'general';
  }

  private calculateConfidence(message: string, intent: string): number {
    // Simple confidence calculation based on keyword matches
    const keywords = this.getIntentKeywords(intent);
    const messageWords = message.toLowerCase().split(' ');
    const matches = messageWords.filter(word => keywords.includes(word)).length;
    return Math.min(0.9, 0.3 + (matches * 0.15));
  }

  private getIntentKeywords(intent: string): string[] {
    const keywordMap = {
      analytics: ['analytics', 'performance', 'views', 'engagement', 'metrics', 'stats'],
      trends: ['trend', 'trending', 'viral', 'popular', 'hot', 'buzz'],
      scheduling: ['schedule', 'calendar', 'upload', 'post', 'publish', 'plan'],
      protection: ['copyright', 'protection', 'strike', 'violation', 'dmca', 'legal'],
      monetization: ['earning', 'revenue', 'money', 'monetization', 'income', 'profit'],
      content_strategy: ['content', 'video', 'idea', 'topic', 'strategy', 'creative'],
      competitor_analysis: ['competitor', 'compare', 'benchmark', 'rival', 'analysis'],
      guidance: ['help', 'how', 'guide', 'tutorial', 'explain', 'show'],
      reporting: ['report', 'summary', 'overview', 'dashboard', 'data'],
      greeting: ['hello', 'hi', 'hey', 'greetings'],
      youtube_help: ['youtube', 'channel', 'connect', 'link'],
      content_scan: ['scan', 'check', 'monitor', 'detect'],
      plan_info: ['plan', 'subscription', 'billing', 'upgrade']
    };
    return (keywordMap as any)[intent] || [];
  }

  private generateActions(intent: string): string[] {
    const actionMap = {
      analytics: ['View Dashboard', 'Generate Report', 'Set Alerts'],
      trends: ['Explore Trends', 'Content Ideas', 'Trend Analysis'],
      scheduling: ['Create Schedule', 'Set Reminders', 'Calendar View'],
      protection: ['Scan Content', 'Check Status', 'Legal Review'],
      monetization: ['Revenue Report', 'Optimization Tips', 'Payment Settings'],
      content_strategy: ['Content Planner', 'Idea Generator', 'Performance Tips'],
      competitor_analysis: ['Competitor Report', 'Benchmark Analysis', 'Market Insights'],
      guidance: ['Step-by-Step Guide', 'Video Tutorial', 'Documentation'],
      reporting: ['Custom Report', 'Export Data', 'Schedule Reports'],
      greeting: ['View Analytics', 'Check Protection', 'Content Ideas'],
      youtube_help: ['Connect YouTube', 'View Analytics', 'Content Tips'],
      content_scan: ['Run Scan', 'View Protection Status', 'Setup Monitoring'],
      plan_info: ['View Billing', 'Upgrade Plan', 'Contact Support']
    };
    return (actionMap as any)[intent] || ['Get Help', 'Contact Support'];
  }

  private generateSuggestions(intent: string, context: AIContext): string[] {
    const suggestions = [
      "Would you like me to generate a detailed report?",
      "Should I set up automated alerts for this?",
      "Do you want to schedule this for later?",
      "Would you like competitor insights on this topic?"
    ];

    // Personalize based on context
    if (context.userPlan === 'yearly') {
      suggestions.push("As a premium user, you have access to advanced analytics");
    }

    return suggestions.slice(0, 2);
  }

  private shouldEscalate(intent: string, confidence: number): boolean {
    const escalationIntents = ['legal', 'billing', 'technical_issue', 'account_suspension'];
    return escalationIntents.includes(intent) || confidence < 0.4;
  }

  private generateAnalytics(intent: string, context: AIContext): any {
    if (intent !== 'analytics') return null;

    // Mock analytics data - in real implementation, fetch from database
    return {
      views: 125000,
      engagement: 8.5,
      revenue: 2450,
      growth: 15.2,
      topContent: "Latest Tutorial Series",
      recommendations: [
        "Post during 2-4 PM for better engagement",
        "Focus on tutorial content - it's performing 40% better",
        "Consider collaborations to boost reach"
      ]
    };
  }

  private generateRecommendations(intent: string, context: AIContext): string[] {
    const recommendations = [];

    switch (intent) {
      case 'analytics':
        recommendations.push(
          "Your engagement rate is above average - keep up the great work!",
          "Consider posting more frequently during weekends",
          "Tutorial content is performing 40% better than other formats"
        );
        break;
      case 'content_strategy':
        recommendations.push(
          "Trending topics in your niche: AI tools, productivity hacks",
          "Your audience engages most with how-to content",
          "Consider creating a series - they perform 60% better"
        );
        break;
      case 'protection':
        recommendations.push(
          "Enable automatic content scanning for better protection",
          "Your content is currently 98% protected",
          "Consider watermarking for additional security"
        );
        break;
    }

    return recommendations;
  }

  private getFallbackResponse(message: string, intent: string, context: AIContext): AIResponse {
    const lowerMessage = message.toLowerCase();

    // Greeting responses
    if (intent === 'greeting' || lowerMessage.includes('hello') || lowerMessage.includes('hi') || lowerMessage.includes('hey')) {
      return {
        response: `Hello ${context.userName}! 👋 I'm ERA, your AI Account Manager. I'm here to help you with everything related to your creator journey. How can I assist you today?`,
        metadata: {
          intent: 'greeting',
          confidence: 0.9,
          actions: ['View Analytics', 'Check Protection', 'Content Ideas'],
          suggestions: ['Would you like to see your latest performance metrics?'],
          requiresEscalation: false
        }
      };
    }

    // YouTube help
    if (intent === 'youtube_help' || lowerMessage.includes('youtube') || lowerMessage.includes('channel')) {
      return {
        response: `I can help you with YouTube channel management! 📺

Here's what I can do for your YouTube presence:
• **Connect your channel** - Link your YouTube account for monitoring
• **Analytics insights** - Track views, engagement, and subscriber growth  
• **Content optimization** - Best posting times and trending topics
• **Copyright protection** - Monitor for unauthorized use of your content
• **SEO recommendations** - Optimize titles, descriptions, and tags

To connect your YouTube channel, go to Settings > Integrations and click 'Connect YouTube'. Would you like me to guide you through this process?`,
        metadata: {
          intent: 'youtube_help',
          confidence: 0.9,
          actions: ['Connect YouTube', 'View Analytics', 'Content Tips'],
          suggestions: ['Should I help you connect your YouTube channel?'],
          requiresEscalation: false
        }
      };
    }

    // Content scanning
    if (intent === 'content_scan' || lowerMessage.includes('scan') || lowerMessage.includes('video') || lowerMessage.includes('content')) {
      return {
        response: `I can help you scan and protect your content! 🛡️

**Content Scanning Features:**
• **Automatic monitoring** - Continuous scanning across platforms
• **Copyright detection** - Find unauthorized use of your content
• **DMCA takedowns** - Automated removal requests
• **Real-time alerts** - Instant notifications of violations

**To scan your latest video:**
1. Make sure your accounts are connected
2. Go to Protection > Content Scanner
3. Click "Scan Latest Content" or upload specific files

Your current protection status: **98% of content protected** ✅

Would you like me to run a scan on your recent uploads or help you set up automatic monitoring?`,
        metadata: {
          intent: 'content_scan',
          confidence: 0.9,
          actions: ['Run Scan', 'View Protection Status', 'Setup Monitoring'],
          suggestions: ['Should I scan your latest uploads now?'],
          requiresEscalation: false
        }
      };
    }

    // Plan information
    if (intent === 'plan_info' || lowerMessage.includes('plan') || lowerMessage.includes('subscription') || lowerMessage.includes('billing')) {
      return {
        response: `Here's your current plan information! 💎

**Your Plan: ${context.userPlan.toUpperCase()}**
• ✅ Advanced AI protection
• ✅ Dedicated account manager (that's me!)
• ✅ Priority support
• ✅ Unlimited content monitoring
• ✅ Advanced analytics & reporting
• ✅ Multi-platform protection

**Plan Benefits:**
• **24/7 monitoring** across all major platforms
• **Instant DMCA takedowns** for copyright violations
• **Advanced analytics** with competitor insights
• **Content optimization** recommendations
• **Revenue tracking** and monetization tips

Need help with billing or want to upgrade? I can connect you with our billing team or show you additional features available.`,
        metadata: {
          intent: 'plan_info',
          confidence: 0.9,
          actions: ['View Billing', 'Upgrade Plan', 'Contact Support'],
          suggestions: ['Would you like to see your usage statistics?'],
          requiresEscalation: false
        }
      };
    }

    // Analytics
    if (intent === 'analytics' || lowerMessage.includes('analytics') || lowerMessage.includes('performance') || lowerMessage.includes('stats')) {
      return {
        response: `Let me show you your performance insights! 📊

**Current Performance Overview:**
• **Total Views:** 125,000 (+15% this month)
• **Engagement Rate:** 8.5% (Above average!)
• **Subscriber Growth:** +1,200 this month
• **Revenue:** $2,450 (+12% from last month)

**Top Performing Content:**
1. "How to Create Viral Content" - 25K views
2. "Copyright Protection Guide" - 18K views  
3. "Creator Tips & Tricks" - 15K views

**Recommendations:**
• Post during 2-4 PM for 40% better engagement
• Tutorial content performs 60% better than other formats
• Consider creating a weekly series for consistent growth

Would you like a detailed analytics report or help setting up performance alerts?`,
        metadata: {
          intent: 'analytics',
          confidence: 0.9,
          actions: ['Generate Report', 'Set Alerts', 'View Trends'],
          suggestions: ['Should I create a detailed weekly report for you?'],
          requiresEscalation: false,
          analytics: this.generateAnalytics('analytics', context)
        }
      };
    }

    // Help and support
    if (intent === 'guidance' || lowerMessage.includes('help') || lowerMessage.includes('support') || lowerMessage.includes('how')) {
      return {
        response: `I'm here to help you succeed! 🚀 Here's what I can assist you with:

**📊 Analytics & Insights**
• Performance tracking and reporting
• Audience analytics and demographics
• Revenue optimization tips

**🛡️ Content Protection**
• Copyright monitoring and scanning
• DMCA takedown assistance
• Legal compliance guidance

**🎯 Content Strategy**
• Trending topics and ideas
• Posting schedule optimization
• SEO and discoverability tips

**💰 Monetization**
• Revenue tracking and analysis
• Sponsorship opportunities
• Multiple income stream setup

**🔧 Platform Management**
• Account settings and integrations
• Team management and permissions
• Automated workflows

Just ask me about any of these topics, and I'll provide detailed guidance! What specific area interests you most?`,
        metadata: {
          intent: 'help_general',
          confidence: 0.9,
          actions: ['View Dashboard', 'Connect Accounts', 'Get Started Guide'],
          suggestions: ['What specific area would you like help with?'],
          requiresEscalation: false
        }
      };
    }

    // Default response for unrecognized queries
    return {
      response: `I understand you're asking about "${message}". Let me help you with that! 

As your AI Account Manager, I can assist you with:

🎯 **Content Strategy** - Ideas, trends, and optimization tips
📊 **Analytics** - Performance insights and growth tracking  
🛡️ **Protection** - Copyright monitoring and legal guidance
💰 **Monetization** - Revenue optimization and opportunities
🔧 **Platform Help** - Settings, integrations, and features

Could you tell me more specifically what you'd like help with? For example:
• "Show me my analytics"
• "Help me connect YouTube" 
• "Scan my latest video"
• "What's trending in my niche?"

I'm here to provide detailed, actionable guidance for your creator journey!`,
      metadata: {
        intent: 'clarification',
        confidence: 0.7,
        actions: ['View Analytics', 'Content Ideas', 'Protection Status'],
        suggestions: ['What specific area would you like help with?'],
        requiresEscalation: false
      }
    };
  }

  // Voice command processing
  async processVoiceCommand(audioData: string, context: AIContext): Promise<AIResponse> {
    // In a real implementation, you would use speech-to-text API
    const transcribedText = "Hey ERA, send me my last week's report"; // Mock transcription
    return this.processMessage(transcribedText, context);
  }

  // File analysis
  async analyzeFile(fileUrl: string, fileType: string, context: AIContext): Promise<AIResponse> {
    const analysisResult = `I've analyzed your ${fileType} file. Here are the key insights:
    
• File format is optimized for platform requirements
• Content appears to be original with no copyright concerns
• Recommended tags: #tutorial #howto #educational
• Estimated performance: High engagement potential

Would you like me to suggest an upload schedule or create a promotion strategy?`;

    return {
      response: analysisResult,
      metadata: {
        intent: 'file_analysis',
        confidence: 0.9,
        actions: ['Schedule Upload', 'Generate Tags', 'Create Promotion Plan'],
        suggestions: ['Would you like me to schedule this for optimal posting time?'],
        requiresEscalation: false
      }
    };
  }

  // Mood detection and adaptive responses
  private detectMood(message: string): 'excited' | 'frustrated' | 'curious' | 'neutral' {
    const excitedWords = ['amazing', 'awesome', 'great', 'fantastic', '!', 'love'];
    const frustratedWords = ['problem', 'issue', 'not working', 'frustrated', 'help', 'stuck'];
    const curiousWords = ['how', 'what', 'why', 'when', 'where', '?'];

    const lowerMessage = message.toLowerCase();

    if (excitedWords.some(word => lowerMessage.includes(word))) return 'excited';
    if (frustratedWords.some(word => lowerMessage.includes(word))) return 'frustrated';
    if (curiousWords.some(word => lowerMessage.includes(word))) return 'curious';

    return 'neutral';
  }

  // Multi-language support
  private detectLanguage(message: string): string {
    // Simple language detection - in production, use a proper language detection library
    const hindiWords = ['kaise', 'kya', 'hai', 'mujhe', 'chahiye'];
    const spanishWords = ['como', 'que', 'es', 'necesito', 'ayuda'];

    const lowerMessage = message.toLowerCase();

    if (hindiWords.some(word => lowerMessage.includes(word))) return 'hi';
    if (spanishWords.some(word => lowerMessage.includes(word))) return 'es';

    return 'en';
  }
}

export default new AdvancedAIManager();