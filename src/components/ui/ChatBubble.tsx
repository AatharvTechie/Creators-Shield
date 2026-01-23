
import React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { ThumbsUp, ThumbsDown, RefreshCw, Copy } from 'lucide-react';

const chatBubbleVariants = cva(
  'relative px-6 py-4 rounded-2xl max-w-xl break-words shadow-lg transition-all duration-300 hover:shadow-xl',
  {
    variants: {
      variant: {
        user: 'bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-br-lg hover:from-blue-600 hover:to-purple-700 shadow-blue-500/20',
        bot: 'bg-gradient-to-r from-gray-700/90 to-gray-600/90 dark:from-gray-800/90 dark:to-gray-700/90 text-gray-100 rounded-bl-lg border border-gray-600/50 dark:border-gray-500/50 backdrop-blur-sm hover:from-gray-600/90 hover:to-gray-500/90',
      },
    },
    defaultVariants: {
      variant: 'bot',
    },
  }
);

export interface ChatBubbleProps extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof chatBubbleVariants> {
  message: string;
  timestamp?: string;
  avatar?: string;
}

const ChatBubble = React.forwardRef<HTMLDivElement, ChatBubbleProps>(
  ({ className, variant, message, timestamp, avatar, ...props }, ref) => {
    const [showActions, setShowActions] = React.useState(false);
    const [copied, setCopied] = React.useState(false);

    const handleCopy = async () => {
      try {
        await navigator.clipboard.writeText(message);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } catch (err) {
        console.error('Failed to copy text:', err);
      }
    };

    return (
      <div className={cn('flex items-start gap-4 group', variant === 'user' ? 'justify-end' : 'justify-start', 'w-full animate-fade-in')}>
        {variant === 'bot' && (
          <div className="relative flex-shrink-0">
            <div className="w-12 h-12 rounded-full bg-gradient-to-r from-green-400 via-blue-500 to-purple-500 flex items-center justify-center shadow-lg border-2 border-white/20">
              <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
                <span className="text-white font-bold text-sm">AI</span>
              </div>
            </div>
            <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white animate-pulse"></div>
          </div>
        )}
        <div className="flex flex-col gap-2 w-full max-w-xl">
            <div 
              ref={ref} 
              className={cn(chatBubbleVariants({ variant }), className, 'group-hover:scale-[1.02] transition-transform duration-200')} 
              onMouseEnter={() => setShowActions(true)}
              onMouseLeave={() => setShowActions(false)}
              {...props}
            >
                <p className="text-base leading-relaxed whitespace-pre-wrap">{message}</p>
                {variant === 'bot' && (
                  <div className="absolute -top-2 -right-2 w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center opacity-80">
                    <div className="w-2 h-2 bg-white rounded-full animate-ping"></div>
                  </div>
                )}
            </div>
            <div className={cn("flex items-center gap-3 transition-all duration-300", variant === 'user' ? 'justify-end' : 'justify-start', showActions ? 'opacity-100' : 'opacity-60')}>
                <p className="text-xs text-gray-400 font-medium">{timestamp}</p>
                {variant === 'bot' && (
                    <div className={cn("flex items-center gap-1 transition-all duration-300", showActions ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2')}>
                        <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-green-500/20 hover:text-green-400 transition-colors">
                            <ThumbsUp className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-red-500/20 hover:text-red-400 transition-colors">
                            <ThumbsDown className="w-4 h-4" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-8 w-8 hover:bg-blue-500/20 hover:text-blue-400 transition-colors"
                          onClick={handleCopy}
                        >
                            <Copy className={cn("w-4 h-4 transition-transform", copied && "scale-110")} />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-purple-500/20 hover:text-purple-400 transition-colors">
                            <RefreshCw className="w-4 h-4" />
                        </Button>
                    </div>
                )}
                {copied && (
                  <span className="text-xs text-green-400 font-medium animate-fade-in">Copied!</span>
                )}
            </div>
        </div>
        {variant === 'user' && (
          <div className="relative flex-shrink-0">
            <div className="w-12 h-12 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center shadow-lg border-2 border-white/20">
              <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
                <span className="text-white font-bold text-sm">You</span>
              </div>
            </div>
            <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-blue-500 rounded-full border-2 border-white"></div>
          </div>
        )}
      </div>
    );
  }
);

ChatBubble.displayName = 'ChatBubble';

export { ChatBubble, chatBubbleVariants };
