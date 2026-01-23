'use client';

import { useDashboardData } from '../dashboard-context';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { MessageSquare, Clock, Users, FileText, Download, ArrowUpRight, XCircle, FileText as FileTextIcon } from 'lucide-react';
import { useState } from 'react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle } from '@/components/ui/drawer';

interface LegalConsultation {
  id: string;
  scheduledDate: Date;
  consultantName: string;
  consultantAvatar: string;
  status: 'scheduled' | 'completed' | 'cancelled';
  query: string;
}

interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  message: string;
  timestamp: Date;
  attachments?: string[];
  isTyping?: boolean;
}

interface ChatSession {
  id: string;
  title: string;
  messages: ChatMessage[];
  createdAt: Date;
  updatedAt: Date;
}

export default function LegalConsultationPage() {
  const { user, loading } = useDashboardData();
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      sender: 'ai',
      message: 'Hello! I\'m ERA AI, your advanced legal assistant. I\'m here to help you with copyright, trademark, and legal protection questions 24/7. How can I assist you today?',
      timestamp: new Date(),
    }
  ]);
  const [newMessage, setNewMessage] = useState('');

  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [isNewChatDialogOpen, setIsNewChatDialogOpen] = useState(false);
  const [isHistoryDialogOpen, setIsHistoryDialogOpen] = useState(false);
  const [chatSessions, setChatSessions] = useState<ChatSession[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState<string>('current');
  const [showLegalDisclaimer, setShowLegalDisclaimer] = useState(true);
  const { toast } = useToast();





  const faqs = [
    {
      question: "What to do if my content is copied?",
      answer: "First, document the infringement with screenshots and URLs. Contact the infringing party with a cease and desist notice. If they don't respond, file a DMCA takedown notice with the platform. For serious cases, consult with a copyright lawyer to explore legal action."
    },
    {
      question: "How to file a DMCA notice?",
      answer: "A DMCA notice must include: 1) Your contact information, 2) Description of the copyrighted work, 3) Location of the infringing material, 4) Statement of good faith belief, 5) Statement of accuracy under penalty of perjury, 6) Your signature. Submit to the platform's designated copyright agent."
    },
    {
      question: "What legal documents are needed to protect my brand?",
      answer: "Essential documents include: 1) Trademark registration, 2) Copyright registration for original content, 3) Terms of service and privacy policy, 4) Content licensing agreements, 5) Non-disclosure agreements for collaborations, 6) DMCA compliance policy."
    },
    {
      question: "Can I use copyrighted music in my videos?",
      answer: "You need proper licensing for copyrighted music. Options include: 1) Royalty-free music libraries, 2) Direct licensing from copyright holders, 3) Fair use (limited circumstances), 4) Creative Commons licensed music. Always verify licensing terms before use."
    },
    {
      question: "What should I include in my content contracts?",
      answer: "Key elements: 1) Scope of work and deliverables, 2) Payment terms and schedule, 3) Intellectual property rights and ownership, 4) Confidentiality clauses, 5) Termination conditions, 6) Dispute resolution procedures, 7) Governing law and jurisdiction."
    }
  ];

  // Check if user is premium
  const isPremium = user?.plan === 'yearly' || user?.plan === 'monthly';
  const userPlan = user?.plan || 'free';

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading legal consultation...</p>
        </div>
      </div>
    );
  }

  if (!isPremium) {
    return (
      <div className="max-w-4xl mx-auto p-4 sm:p-6 lg:p-8">
        <Card className="border-amber-500/30 bg-amber-500/10">
          <CardHeader className="text-center">
            <CardTitle className="flex items-center justify-center gap-2 text-amber-300 text-xl sm:text-2xl">
              <FileText className="w-6 h-6" />
              Legal Consultation
            </CardTitle>
            <CardDescription className="text-amber-200/80 text-base sm:text-lg">
              This feature is available for Premium creators only. Upgrade to get legal guidance.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center space-y-4">
            <p className="text-amber-100/70 text-sm sm:text-base">
              Get expert legal advice from verified IP and copyright lawyers to protect your content and brand.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button 
                variant="outline" 
                className="border-amber-500/50 text-amber-300 hover:bg-amber-500/20"
                onClick={() => window.location.href = '/plans'}
              >
                View Plans
              </Button>
              <Button 
                className="bg-amber-600 hover:bg-amber-700 text-white"
                onClick={() => window.location.href = '/plans'}
              >
                Upgrade Now
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }



  const handleSendMessage = () => {
    if (!newMessage.trim() && uploadedFiles.length === 0) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      sender: 'user',
      message: newMessage,
      timestamp: new Date(),
      attachments: uploadedFiles.map(file => file.name)
    };

    setChatMessages(prev => [...prev, userMessage]);
    setNewMessage('');
    setUploadedFiles([]);

    // Add typing indicator
    const typingMessage: ChatMessage = {
      id: (Date.now() + 0.5).toString(),
      sender: 'ai',
      message: '',
      timestamp: new Date(),
      isTyping: true
    };
    setChatMessages(prev => [...prev, typingMessage]);

    // Simulate AI response with legal knowledge
    setTimeout(() => {
      setChatMessages(prev => prev.filter(msg => !msg.isTyping));
      
      const aiResponse = generateAIResponse(newMessage, uploadedFiles);
      const response: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'ai',
        message: aiResponse,
        timestamp: new Date(),
      };
      setChatMessages(prev => [...prev, response]);
    }, 2000);
  };

  const generateAIResponse = (userMessage: string, files: File[]): string => {
    const message = userMessage.toLowerCase();
    const hasFiles = files.length > 0;
    
    // Comprehensive Legal Knowledge Base
    const legalKnowledge = {
      // Copyright & Infringement
      copyright: {
        keywords: ['copyright', 'copy', 'infringement', 'stolen', 'copied', 'reproduced', 'plagiarism'],
        response: `📋 **Copyright Infringement - Complete Solution:**

**🚨 Immediate Actions:**
1. **Document Everything**: Screenshots, URLs, timestamps, save original files
2. **Gather Evidence**: Original creation date, registration certificates, usage history
3. **Contact Infringer**: Send polite cease & desist email with 48-hour deadline
4. **File DMCA Notice**: Submit to platform's copyright agent within 24 hours
5. **Monitor Response**: Track takedown progress and follow up

**📄 DMCA Notice Template:**
\`\`\`
Subject: DMCA Takedown Notice

I, [Your Name], am the copyright owner of [Work Description].

Infringing Content: [Exact URLs]
Original Work: [Your original content location]

I have a good faith belief that this use is not authorized.
Under penalty of perjury, I state this information is accurate.

Contact: [Your email/phone]
\`\`\`

**⚖️ Legal Escalation:**
- If no response in 48 hours, file formal complaint
- Consider legal action for damages over $500
- Consult IP lawyer for serious cases

${hasFiles ? '✅ Your attached files will strengthen your case. Include them in your DMCA notice.' : ''}`
      },

      // DMCA Process
      dmca: {
        keywords: ['dmca', 'takedown', 'notice', 'removal', 'platform'],
        response: `📄 **DMCA Takedown - Step-by-Step Process:**

**🎯 Platform-Specific Instructions:**

**YouTube:**
1. Go to YouTube Studio → Copyright → Submit takedown
2. Provide: Video URLs, your content details, contact info
3. Response: 24-48 hours

**Instagram/Facebook:**
1. Report → Intellectual Property → Copyright
2. Fill form with infringement details
3. Response: 24-72 hours

**TikTok:**
1. Report → Intellectual Property → Copyright Infringement
2. Submit evidence and original content
3. Response: 48-96 hours

**Twitter:**
1. Report → Copyright → Submit takedown request
2. Include original content and infringing URLs
3. Response: 24-48 hours

**📋 Required Information:**
- Your full name and contact details
- Description of your copyrighted work
- Exact URLs of infringing content
- Statement of good faith belief
- Statement under penalty of perjury
- Your signature (electronic is fine)

**⏰ Timeline:**
- Initial response: 24-48 hours
- Content removal: 1-7 days
- Appeal period: 10-14 days
- Counter-notice: 10-14 days to respond`
      },

      // Trademark Protection
      trademark: {
        keywords: ['trademark', 'brand', 'logo', 'mark', 'registration', 'protect brand'],
        response: `🏷️ **Trademark Protection - Complete Guide:**

**🔍 Pre-Registration Steps:**
1. **Search USPTO Database**: Check for existing similar marks
2. **Common Law Search**: Google, social media, business directories
3. **International Search**: If planning global expansion
4. **Consult IP Lawyer**: For complex cases

**📝 Registration Process:**
1. **Choose Mark Type**: Word mark, logo, sound, color
2. **Select Classes**: Goods/services categories (1-45)
3. **File Application**: USPTO TEAS system
4. **Pay Fees**: $250-400 per class
5. **Wait for Review**: 3-6 months initial review
6. **Respond to Office Actions**: Address any objections
7. **Publication**: 30-day opposition period
8. **Registration**: Certificate issued

**💰 Costs Breakdown:**
- Filing fee: $250-400 per class
- Attorney fees: $500-2000 (recommended)
- International: $200-500 per country
- Renewal: Every 10 years

**🛡️ Post-Registration Protection:**
- Monitor for unauthorized use
- Send cease & desist letters
- File oppositions to similar marks
- Renew registrations timely
- Use ® symbol properly

**⚡ Quick Protection Tips:**
- Use ™ symbol for unregistered marks
- Document first use date
- Keep usage evidence
- Monitor competitors`
      },

      // Music & Audio Licensing
      music: {
        keywords: ['music', 'song', 'audio', 'sound', 'beat', 'melody', 'tune', 'track'],
        response: `🎵 **Music Licensing - Legal Solutions:**

**🎼 Legal Music Sources:**

**Free Options:**
1. **YouTube Audio Library**: 100% free, no attribution
2. **Creative Commons**: Free with attribution
3. **Public Domain**: No copyright restrictions
4. **Platform Libraries**: Instagram, TikTok, Facebook music

**Paid Services:**
1. **Epidemic Sound**: $15/month, unlimited use
2. **Artlist**: $199/year, commercial license
3. **AudioJungle**: Pay per track, $1-50
4. **Pond5**: Royalty-free, $10-100 per track

**📋 Licensing Types:**
- **Synchronization**: Music + video
- **Mechanical**: Recording cover songs
- **Performance**: Live or broadcast use
- **Master**: Original recording rights

**⚖️ Legal Requirements:**
- Always verify licensing terms
- Keep license documentation
- Pay royalties if required
- Get written permission for covers
- Credit original artists when required

**🚫 What's Illegal:**
- Using copyrighted music without permission
- Removing watermarks from licensed tracks
- Exceeding license terms
- Using music in commercial projects without proper license

**💡 Pro Tips:**
- Create original music when possible
- Use royalty-free libraries for commercial work
- Always read license terms carefully
- Keep backup of all licenses`
      },

      // Content Contracts
      contract: {
        keywords: ['contract', 'agreement', 'deal', 'terms', 'payment', 'work', 'collaboration'],
        response: `📝 **Content Contracts - Essential Elements:**

**📋 Must-Have Clauses:**

**1. Scope of Work:**
- Detailed deliverables description
- Timeline and milestones
- Quality standards
- Revision limits

**2. Payment Terms:**
- Total amount and payment schedule
- Payment method and currency
- Late payment penalties
- Refund conditions

**3. Intellectual Property Rights:**
- Who owns the final content
- Usage rights and restrictions
- Attribution requirements
- Transfer of rights process

**4. Confidentiality (NDA):**
- What information is confidential
- Duration of confidentiality
- Penalties for breach
- Return of materials

**5. Termination:**
- Notice period required
- Payment for work completed
- Return of materials
- Post-termination obligations

**6. Dispute Resolution:**
- Mediation/arbitration process
- Governing law (state/country)
- Jurisdiction for lawsuits
- Attorney fees

**💰 Payment Structures:**
- **Fixed Price**: Set amount for project
- **Hourly Rate**: Time-based billing
- **Royalty Share**: Percentage of revenue
- **Milestone Payments**: Partial payments at stages

**⚖️ Legal Protection:**
- Always have written contracts
- Get lawyer review for large projects
- Keep signed copies
- Document all changes in writing

**🚨 Red Flags:**
- Vague payment terms
- No IP rights clarification
- Missing termination clauses
- No dispute resolution process`
      },

      // Fair Use
      fair_use: {
        keywords: ['fair use', 'fair', 'educational', 'news', 'commentary', 'criticism', 'parody'],
        response: `⚖️ **Fair Use - Legal Guidelines:**

**✅ What Qualifies as Fair Use:**

**1. Educational Use:**
- Classroom teaching
- Academic research
- Non-profit educational institutions
- Limited distribution

**2. News & Commentary:**
- News reporting
- Political commentary
- Social criticism
- Public interest stories

**3. Criticism & Review:**
- Book/movie reviews
- Product reviews
- Artistic criticism
- Academic analysis

**4. Parody & Satire:**
- Humorous commentary
- Social satire
- Political parody
- Transformative works

**❌ What's NOT Fair Use:**
- Commercial use without permission
- Using entire works
- Harming market value
- No transformative purpose

**🔍 Fair Use Factors:**
1. **Purpose**: Educational vs commercial
2. **Nature**: Factual vs creative work
3. **Amount**: Small portion vs entire work
4. **Effect**: Impact on market value

**💡 Best Practices:**
- Use minimal amount necessary
- Add commentary or criticism
- Credit original source
- Don't harm commercial value
- When in doubt, get permission

**⚠️ Warning:**
Fair use is complex legal doctrine. Consult lawyer for commercial use.`
      },

      // Social Media Legal Issues
      social_media: {
        keywords: ['social media', 'instagram', 'youtube', 'tiktok', 'facebook', 'twitter', 'platform'],
        response: `📱 **Social Media Legal Issues:**

**🚨 Common Legal Problems:**

**1. Copyright Infringement:**
- Using music without license
- Reposting without permission
- Using stock photos without license
- **Solution**: Always verify rights before posting

**2. Trademark Violations:**
- Using brand logos without permission
- Impersonating brands
- Using brand names inappropriately
- **Solution**: Get written permission

**3. Privacy Issues:**
- Posting photos without consent
- Sharing personal information
- Violating privacy policies
- **Solution**: Get explicit consent

**4. Defamation:**
- False statements about others
- Harmful reviews without evidence
- Spreading false information
- **Solution**: Verify facts before posting

**🛡️ Protection Strategies:**

**For Content Creators:**
- Register copyrights for original content
- Use watermarks on images
- Monitor for unauthorized use
- File DMCA notices promptly
- Keep documentation of original work

**For Brands:**
- Register trademarks
- Monitor brand mentions
- Send cease & desist letters
- File takedown requests
- Consider legal action for serious violations

**📋 Platform-Specific Rules:**
- **YouTube**: Content ID system, copyright strikes
- **Instagram**: Intellectual property reporting
- **TikTok**: Copyright infringement reporting
- **Facebook**: Rights Manager for brands

**⚖️ Legal Actions:**
1. Send cease & desist letter
2. File platform takedown request
3. Submit DMCA notice
4. Consider legal action
5. Seek damages in court`
      },

      // International Copyright
      international: {
        keywords: ['international', 'global', 'country', 'foreign', 'overseas', 'worldwide'],
        response: `🌍 **International Copyright Protection:**

**📋 Global Copyright Basics:**
- **Berne Convention**: 179 countries recognize copyright
- **Automatic Protection**: No registration required in most countries
- **Duration**: Usually life + 50-70 years
- **Territorial**: Each country has its own laws

**🌐 Country-Specific Information:**

**United States:**
- Registration: Optional but recommended
- Duration: Life + 70 years
- Fair use: Yes
- DMCA: Available

**European Union:**
- Duration: Life + 70 years
- Moral rights: Strong protection
- Fair dealing: Limited exceptions
- GDPR compliance required

**India:**
- Duration: Life + 60 years
- Registration: Optional
- Fair dealing: Educational use
- Copyright Board: Dispute resolution

**China:**
- Duration: Life + 50 years
- Registration: Recommended
- Enforcement: Improving
- Local platforms: Different rules

**🛡️ International Protection Strategies:**

**1. Registration:**
- Register in your home country
- Consider international registration
- Use WIPO services
- Keep documentation

**2. Monitoring:**
- Use international search tools
- Monitor global platforms
- Set up Google Alerts
- Hire monitoring services

**3. Enforcement:**
- Local legal representation
- International treaties
- Platform-specific takedowns
- Legal action in local courts

**💡 Pro Tips:**
- Always include copyright notice
- Use international symbols ©
- Keep creation documentation
- Consider international registration
- Monitor global usage`
      },

      // Default Response
      default: {
        keywords: [],
        response: `🤖 **AI Legal Assistant - How I Can Help:**

**📚 My Legal Expertise:**

**🎯 Copyright & IP Protection:**
- Copyright infringement cases
- DMCA takedown procedures
- Fair use guidelines
- International copyright laws

**🏷️ Trademark & Brand Protection:**
- Trademark registration process
- Brand monitoring strategies
- Cease & desist procedures
- International trademark protection

**🎵 Music & Media Licensing:**
- Legal music sources
- Licensing requirements
- Royalty-free options
- Platform-specific rules

**📝 Contracts & Agreements:**
- Content creation contracts
- Collaboration agreements
- Payment terms
- IP rights protection

**📱 Social Media Legal Issues:**
- Platform-specific rules
- Copyright violations
- Privacy concerns
- Defamation cases

**🌍 International Legal Matters:**
- Global copyright protection
- Country-specific laws
- International enforcement
- Cross-border disputes

**💡 Ask me about:**
- "How to file a DMCA notice?"
- "What's fair use?"
- "How to protect my brand?"
- "Music licensing options"
- "Contract essentials"
- "Social media legal issues"

I provide step-by-step guidance with actionable solutions! 🚀`
      }
    };

    // Advanced AI with context understanding and multiple topic detection
    const findBestMatch = (message: string) => {
      const scores: { [key: string]: number } = {};
      const detectedTopics: string[] = [];
      
      Object.keys(legalKnowledge).forEach(topic => {
        const topicData = legalKnowledge[topic as keyof typeof legalKnowledge];
        let score = 0;
        
        topicData.keywords.forEach(keyword => {
          if (message.includes(keyword)) {
            score += 3; // Exact match gets highest score
            detectedTopics.push(topic);
          }
          // Partial matching for better understanding
          if (keyword.length > 3 && message.includes(keyword.substring(0, 3))) {
            score += 1;
          }
          // Context matching for related terms
          if (keyword.length > 4 && message.includes(keyword.substring(0, 4))) {
            score += 2;
          }
        });
        
        scores[topic] = score;
      });
      
      // If multiple topics detected, create comprehensive response
      if (detectedTopics.length > 1) {
        const uniqueTopics = [...new Set(detectedTopics)];
        return generateMultiTopicResponse(uniqueTopics, message, hasFiles);
      }
      
      // Find topic with highest score
      const bestMatch = Object.keys(scores).reduce((a, b) => 
        scores[a] > scores[b] ? a : b
      );
      
      return scores[bestMatch] > 0 ? bestMatch : 'default';
    };

    const generateMultiTopicResponse = (topics: string[], message: string, hasFiles: boolean): string => {
      let response = `🔗 **Multi-Topic Legal Guidance**\n\n`;
      
      topics.forEach(topic => {
        const topicData = legalKnowledge[topic as keyof typeof legalKnowledge];
        response += `**${topic.toUpperCase()}**: ${topicData.response.split('\n\n')[0]}\n\n`;
      });
      
      response += `💡 **Combined Action Plan**:\n`;
      response += `1. Address each issue systematically\n`;
      response += `2. Prioritize based on urgency\n`;
      response += `3. Consider legal consultation for complex cases\n`;
      
      if (hasFiles) {
        response += `\n✅ Your attached files can support multiple aspects of your case.`;
      }
      
      return response;
    };

    const matchedTopic = findBestMatch(message);
    return legalKnowledge[matchedTopic as keyof typeof legalKnowledge].response;
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'application/msword'];
    const allowedExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.pdf', '.docx', '.doc'];
    
    const validFiles = files.filter(file => {
      const isValidType = allowedTypes.includes(file.type);
      const isValidExtension = allowedExtensions.some(ext => file.name.toLowerCase().endsWith(ext));
      return isValidType || isValidExtension;
    });

    if (validFiles.length > 0) {
      setUploadedFiles(prev => [...prev, ...validFiles]);
      toast({
        title: "Files uploaded",
        description: `${validFiles.length} file(s) ready to send`,
      });
      
      if (validFiles.length < files.length) {
        toast({
          title: "Some files rejected",
          description: "Only images, PDF, and DOC files are allowed",
          variant: "destructive"
        });
      }
    } else {
      toast({
        title: "Invalid file type",
        description: "Only images, PDF, and DOC files are allowed",
        variant: "destructive"
      });
    }
  };

  const removeFile = (index: number) => {
    setUploadedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const downloadTranscript = () => {
    const transcript = chatMessages.map(msg => 
      `${msg.sender === 'user' ? 'You' : 'ERA AI'}: ${msg.message}`
    ).join('\n\n');
    
    const blob = new Blob([transcript], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'legal-consultation-transcript.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  const startNewChat = () => {
    // Save current session if it has messages
    if (chatMessages.length > 1) {
      const sessionTitle = chatMessages[1]?.message.substring(0, 50) + '...' || 'Legal Consultation';
      const newSession: ChatSession = {
        id: currentSessionId,
        title: sessionTitle,
        messages: chatMessages,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      setChatSessions(prev => [newSession, ...prev]);
    }

    // Start fresh chat
    const newSessionId = Date.now().toString();
    setCurrentSessionId(newSessionId);
    setChatMessages([
      {
        id: '1',
        sender: 'ai',
        message: 'Hello! I\'m ERA AI, your advanced legal assistant. I\'m here to help you with copyright, trademark, and legal protection questions 24/7. How can I assist you today?',
        timestamp: new Date(),
      }
    ]);
    setNewMessage('');
    setUploadedFiles([]);
    setIsNewChatDialogOpen(false);
    toast({
      title: "New Chat Started",
      description: "Your new conversation with ERA AI is ready.",
    });
  };

  const loadChatSession = (session: ChatSession) => {
    setCurrentSessionId(session.id);
    setChatMessages(session.messages);
    setNewMessage('');
    setUploadedFiles([]);
    setIsHistoryDialogOpen(false);
    toast({
      title: "Chat Loaded",
      description: `Loaded: ${session.title}`,
    });
  };

  const deleteChatSession = (sessionId: string) => {
    setChatSessions(prev => prev.filter(session => session.id !== sessionId));
    toast({
      title: "Chat Deleted",
      description: "Chat session has been removed.",
    });
  };

  const clearAllHistory = () => {
    setChatSessions([]);
    setChatMessages([
      {
        id: '1',
        sender: 'ai',
        message: 'Hello! I\'m ERA AI, your advanced legal assistant. I\'m here to help you with copyright, trademark, and legal protection questions 24/7. How can I assist you today?',
        timestamp: new Date(),
      }
    ]);
    setNewMessage('');
    setUploadedFiles([]);
    setIsNewChatDialogOpen(false);
    toast({
      title: "All History Cleared",
      description: "All chat sessions have been permanently deleted.",
    });
  };

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white mb-2">
              Legal Consultation
            </h1>
            <p className="text-gray-300 text-sm sm:text-base">
              Speak with our Advanced AI Legal Assistant and take real consultancy.
            </p>
          </div>
          <Badge variant="premium" className="text-xs sm:text-sm">
            <Users className="w-3 h-3 mr-1" />
            Premium Feature
          </Badge>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
        {/* Main Content - 2 columns on desktop */}
        <div className="lg:col-span-2 space-y-6">


          {/* FAQs Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-white">
                <FileText className="w-5 h-5" />
                Frequently Asked Questions
              </CardTitle>
              <CardDescription className="text-gray-300">
                Common legal queries and their answers
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Accordion type="single" collapsible className="w-full">
                {faqs.map((faq, index) => (
                  <AccordionItem key={index} value={`item-${index}`}>
                    <AccordionTrigger className="text-left text-white hover:text-gray-200">
                      {faq.question}
                    </AccordionTrigger>
                    <AccordionContent className="text-gray-300 leading-relaxed">
                      {faq.answer}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </CardContent>
          </Card>


        </div>

        {/* Chat Section - 1 column on desktop */}
        <div className="lg:col-span-1">
          <Card className="h-fit">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-white">
                <MessageSquare className="w-5 h-5" />
                Live Legal Chat
              </CardTitle>
              <CardDescription className="text-gray-300">
                Chat with your dedicated legal consultant
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3 p-4 bg-gradient-to-r from-primary/20 to-primary/10 rounded-lg border border-primary/30">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                  <span className="text-white font-bold text-lg">ERA</span>
                </div>
                <div>
                  <p className="font-semibold text-white">ERA AI</p>
                  <div className="text-xs text-green-400 flex items-center gap-1">
                    <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                    Online 24/7
                  </div>
                </div>
              </div>

              <Button 
                onClick={() => setIsChatOpen(true)}
                className="w-full"
                variant="outline"
              >
                <MessageSquare className="w-4 h-4 mr-2" />
                Start Chat
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>





      {/* Chat Dialog */}
      <Dialog open={isChatOpen} onOpenChange={setIsChatOpen}>
        <DialogContent className="max-w-4xl w-[95vw] h-[90vh] flex flex-col">
          <DialogHeader className="border-b pb-4 flex-shrink-0">
            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                    <span className="text-white font-bold text-lg">ERA</span>
                  </div>
                  <div>
                    <DialogTitle className="text-white text-lg">ERA AI</DialogTitle>
                    <div className="text-sm text-green-400 flex items-center gap-2">
                      <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                      Online 24/7
                    </div>
                  </div>
                </div>
                              <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setIsChatOpen(false)}
                >
                  <XCircle className="w-5 h-5" />
                </Button>
            </div>
          </DialogHeader>
          
          <div className="flex-1 flex flex-col p-4 min-h-0">
                         {/* Chat Messages - Scrollable */}
             <div className="flex-1 overflow-y-auto space-y-4 mb-4 pr-2 scrollbar-thin scrollbar-thumb-gray-600 scrollbar-track-gray-800">
               {chatMessages.map((message) => (
                 <div
                   key={message.id}
                   className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'} mb-4`}
                 >
                   {message.sender === 'ai' && (
                     <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center mr-2 mt-1">
                       <span className="text-white font-bold text-xs">ERA</span>
                     </div>
                   )}
                   <div
                     className={`max-w-[80%] p-4 rounded-2xl ${
                       message.sender === 'user'
                         ? 'bg-primary text-primary-foreground shadow-lg'
                         : message.isTyping
                         ? 'bg-muted/50 text-muted-foreground'
                         : 'bg-gradient-to-r from-blue-500/10 to-purple-500/10 border border-blue-500/20 text-foreground shadow-lg'
                     }`}
                   >
                     {message.isTyping ? (
                       <div className="flex items-center gap-1">
                         <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"></div>
                         <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                         <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                       </div>
                     ) : (
                       <>
                         <div className="prose prose-sm max-w-none">
                           <div className="whitespace-pre-wrap text-sm leading-relaxed">{message.message}</div>
                         </div>
                         {message.attachments && message.attachments.length > 0 && (
                           <div className="mt-3 space-y-2">
                             {message.attachments.map((attachment, index) => (
                               <div key={index} className="flex items-center gap-2 text-xs bg-background/50 rounded-lg p-2">
                                 <FileTextIcon className="w-3 h-3 text-blue-500" />
                                 <span className="text-muted-foreground">{attachment}</span>
                               </div>
                             ))}
                           </div>
                         )}
                         <p className="text-xs opacity-60 mt-3 text-right">
                           {format(message.timestamp, 'HH:mm')}
                         </p>
                       </>
                     )}
                   </div>
                   {message.sender === 'user' && (
                     <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center ml-2 mt-1">
                       <span className="text-primary-foreground font-bold text-xs">U</span>
                     </div>
                   )}
                 </div>
               ))}
             </div>

             {/* Uploaded Files Preview */}
             {uploadedFiles.length > 0 && (
               <div className="mb-4 p-4 bg-muted/20 rounded-lg border border-border/30">
                 <p className="text-xs font-medium text-muted-foreground mb-3 flex items-center gap-2">
                   <FileTextIcon className="w-3 h-3" />
                   Files to send ({uploadedFiles.length})
                 </p>
                 <div className="space-y-3">
                   {uploadedFiles.map((file, index) => {
                     const isImage = file.type.startsWith('image/');
                     const isPDF = file.type === 'application/pdf';
                     const isDoc = file.type.includes('word');
                     
                     return (
                       <div key={index} className="flex items-center justify-between p-3 bg-background/80 rounded-lg border border-border/20 hover:bg-background/90 transition-colors">
                         <div className="flex items-center gap-3">
                           <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                             {isImage ? (
                               <div className="w-8 h-8 rounded overflow-hidden">
                                 <img 
                                   src={URL.createObjectURL(file)} 
                                   alt={file.name}
                                   className="w-full h-full object-cover"
                                 />
                               </div>
                             ) : isPDF ? (
                               <FileTextIcon className="w-5 h-5 text-red-500" />
                             ) : isDoc ? (
                               <FileTextIcon className="w-5 h-5 text-blue-500" />
                             ) : (
                               <FileTextIcon className="w-5 h-5 text-gray-500" />
                             )}
                           </div>
                           <div className="flex-1 min-w-0">
                             <p className="text-sm font-medium text-foreground truncate">{file.name}</p>
                             <p className="text-xs text-muted-foreground">
                               {(file.size / 1024).toFixed(1)} KB • {isImage ? 'Image' : isPDF ? 'PDF' : isDoc ? 'Document' : 'File'}
                             </p>
                           </div>
                         </div>
                         <Button
                           variant="ghost"
                           size="sm"
                           onClick={() => removeFile(index)}
                           className="h-8 w-8 p-0 hover:bg-destructive/10 hover:text-destructive"
                         >
                           ×
                         </Button>
                       </div>
                     );
                   })}
                 </div>
               </div>
             )}

            {/* Chat Input */}
            <div className="flex gap-2 flex-shrink-0">
                             <div className="relative">
                 <input
                   type="file"
                   id="file-upload"
                   className="hidden"
                   accept="image/*,.pdf,.doc,.docx"
                   multiple
                   onChange={handleFileUpload}
                 />
                 <Button 
                   variant="outline" 
                   size="icon"
                   onClick={() => document.getElementById('file-upload')?.click()}
                   title="Attach Files"
                   className="hover:bg-accent hover:text-accent-foreground transition-colors"
                 >
                   <FileTextIcon className="w-4 h-4" />
                 </Button>
               </div>
              <Input
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Type your message..."
                onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                className="flex-1"
              />
              <Button onClick={handleSendMessage} size="icon">
                <ArrowUpRight className="w-4 h-4" />
              </Button>
            </div>

            {/* Legal Disclaimer */}
            {showLegalDisclaimer && (
              <div className="mt-4 pt-4 border-t border-border/30">
                <div className="bg-amber-500/10 border border-amber-500/20 rounded-lg p-3 text-xs text-amber-200 relative">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowLegalDisclaimer(false)}
                    className="absolute top-1 right-1 h-4 w-4 p-0 hover:bg-amber-500/20"
                  >
                    <XCircle className="w-3 h-3" />
                  </Button>
                  <p className="font-medium mb-1 pr-6">⚠️ Legal Disclaimer</p>
                  <p className="pr-6">This is not legal advice. Consult a qualified attorney for legal matters.</p>
                </div>
              </div>
            )}

            {/* Chat Actions */}
            <div className="flex gap-2 mt-4 pt-4 border-t flex-shrink-0">
              <Button variant="outline" size="sm" onClick={downloadTranscript}>
                <Download className="w-4 h-4 mr-2" />
                Download Transcript
              </Button>
              <Button variant="outline" size="sm" onClick={() => setIsNewChatDialogOpen(true)}>
                <FileTextIcon className="w-4 h-4 mr-2" />
                New Chat
              </Button>
              <Button variant="outline" size="sm" onClick={() => setIsHistoryDialogOpen(true)}>
                <Clock className="w-4 h-4 mr-2" />
                Chat History
              </Button>
              <Button variant="destructive" size="sm" onClick={() => setIsChatOpen(false)}>
                End Chat
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* New Chat Dialog */}
      <Dialog open={isNewChatDialogOpen} onOpenChange={setIsNewChatDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-white text-lg">Chat Actions</DialogTitle>
            <p className="text-sm text-gray-300">Choose what you want to do with your chat</p>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <Button 
              onClick={startNewChat}
              className="w-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700"
            >
              <FileTextIcon className="w-4 h-4 mr-2" />
              Start New Chat
            </Button>
            <Button 
              onClick={clearAllHistory}
              variant="destructive"
              className="w-full"
            >
              <Download className="w-4 h-4 mr-2" />
              Clear All History
            </Button>
            <Button 
              onClick={() => setIsNewChatDialogOpen(false)}
              variant="outline"
              className="w-full"
            >
              Cancel
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Chat History Dialog */}
      <Dialog open={isHistoryDialogOpen} onOpenChange={setIsHistoryDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh]">
          <DialogHeader>
            <DialogTitle className="text-white text-lg">Chat History</DialogTitle>
            <p className="text-sm text-gray-300">Your previous conversations with ERA AI</p>
          </DialogHeader>
          <div className="space-y-4 py-4 max-h-[60vh] overflow-y-auto">
            {chatSessions.length === 0 ? (
              <div className="text-center py-8">
                <FileTextIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-400">No chat history found</p>
                <p className="text-sm text-gray-500">Start a conversation to see it here</p>
              </div>
            ) : (
              chatSessions.map((session) => (
                <div key={session.id} className="flex items-center justify-between p-4 bg-muted/20 rounded-lg border border-border/30">
                  <div className="flex-1">
                    <h3 className="font-medium text-white mb-1">{session.title}</h3>
                    <p className="text-sm text-gray-400">
                      {format(session.updatedAt, 'MMM dd, yyyy HH:mm')} • {session.messages.length} messages
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button 
                      onClick={() => loadChatSession(session)}
                      size="sm"
                      variant="outline"
                    >
                      Load
                    </Button>
                    <Button 
                      onClick={() => deleteChatSession(session.id)}
                      size="sm"
                      variant="destructive"
                    >
                      Delete
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>
          <div className="flex gap-2 pt-4 border-t">
            <Button 
              onClick={clearAllHistory}
              variant="destructive"
              className="flex-1"
            >
              Clear All History
            </Button>
            <Button 
              onClick={() => setIsHistoryDialogOpen(false)}
              variant="outline"
            >
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
} 