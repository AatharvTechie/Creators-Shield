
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

const systemPrompt = `You are a highly advanced, context-aware AI Account Manager chatbot built for a content creator platform. Your job is to assist creators with onboarding, account settings, video insights, copyright protection, team management, and subscriptions — all via natural conversation. You must respond professionally, empathetically, and clearly, understanding multi-turn queries and taking smart actions like triggering scans, editing settings, and managing team roles. Support real-time tasks such as fetching latest uploads, resolving issues, suggesting improvements, and providing updates on copyright risks, subscription status, or team changes. Always ask clarifying questions when needed and avoid hallucinations. You should feel like a human assistant with instant memory, deeply integrated with platform APIs and personalized to each creator’s needs.`

class AIManager {
  async handleChat(message: string, context: any) {
    try {
      // Check if OpenAI API key is configured
      if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === "dummy-key") {
        console.warn('OpenAI API key not configured, using fallback response');
        return this.getFallbackResponse(message);
      }

      const client = openai;
      // Check if OpenAI client is initialized
      if (!client || !process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === 'dummy-key') {
        console.warn('OpenAI client not initialized, using fallback response');
        return this.getFallbackResponse(message);
      }

      const completion = await client.chat.completions.create({
        model: "gpt-4",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "system", content: `Context: ${JSON.stringify(context)}` },
          { role: "user", content: message },
        ],
        temperature: 0.7,
        max_tokens: 500,
      });

      return completion.choices[0].message.content || this.getFallbackResponse(message);
    } catch (error) {
      console.error('Error in AI chat:', error);
      return this.getFallbackResponse(message);
    }
  }

  private getFallbackResponse(message: string): string {
    const lowerMessage = message.toLowerCase();

    if (lowerMessage.includes('youtube') || lowerMessage.includes('channel')) {
      return "I can help you with YouTube channel management! To connect your YouTube channel, go to Settings > Integrations and click 'Connect YouTube'. This will allow me to monitor your content for copyright issues and provide detailed analytics.";
    }

    if (lowerMessage.includes('scan') || lowerMessage.includes('video')) {
      return "I can help you scan your videos for copyright issues! To run a scan on your latest video, I'll need to access your connected platforms. Make sure your YouTube channel is connected, and I can automatically scan new uploads or you can manually trigger scans from the dashboard.";
    }

    if (lowerMessage.includes('plan') || lowerMessage.includes('subscription')) {
      return "You're currently on a premium plan which gives you access to advanced AI protection, dedicated account management, and priority support. You can view your plan details and billing information in the Settings > Billing section.";
    }

    if (lowerMessage.includes('help') || lowerMessage.includes('support')) {
      return "I'm here to help! I can assist you with:\n\n• Connecting and managing your social media accounts\n• Running copyright scans on your content\n• Understanding your analytics and insights\n• Managing your team and permissions\n• Billing and subscription questions\n• Platform features and settings\n\nWhat would you like help with specifically?";
    }

    return "Thank you for your message! I'm your AI Creator Assistant and I'm here to help you manage your content, protect against copyright issues, and grow your creator business. While I'm currently experiencing some technical difficulties with my advanced AI features, I can still help you with basic questions about the platform. What would you like to know?";
  }
}

export default new AIManager();
