declare module 'lucide-react' {
  import { ComponentType, SVGProps } from 'react';
  
  export interface IconProps extends SVGProps<SVGSVGElement> {
    size?: number | string;
    absoluteStrokeWidth?: boolean;
  }
  
  export const Home: ComponentType<IconProps>;
  export const Activity: ComponentType<IconProps>;
  export const BarChart: ComponentType<IconProps>;
  export const BarChart3: ComponentType<IconProps>;
  export const FileVideo: ComponentType<IconProps>;
  export const ScanSearch: ComponentType<IconProps>;
  export const ShieldAlert: ComponentType<IconProps>;
  export const Shield: ComponentType<IconProps>;
  export const FileText: ComponentType<IconProps>;
  export const Settings: ComponentType<IconProps>;
  export const MessageSquare: ComponentType<IconProps>;
  export const Crown: ComponentType<IconProps>;
  export const Lock: ComponentType<IconProps>;
  export const Link2: ComponentType<IconProps>;
  export const Youtube: ComponentType<IconProps>;
  export const Instagram: ComponentType<IconProps>;
  export const Music: ComponentType<IconProps>;
  export const CheckCircle: ComponentType<IconProps>;
  export const XCircle: ComponentType<IconProps>;
  export const Clock: ComponentType<IconProps>;
  export const AlertTriangle: ComponentType<IconProps>;
  export const ExternalLink: ComponentType<IconProps>;
  export const Hand: ComponentType<IconProps>;
  export const Sparkles: ComponentType<IconProps>;
  export const Info: ComponentType<IconProps>;
  export const LogOut: ComponentType<IconProps>;
  export const Trash2: ComponentType<IconProps>;
  export const Download: ComponentType<IconProps>;
  export const RefreshCcw: ComponentType<IconProps>;
  export const Loader2: ComponentType<IconProps>;
  export const Clipboard: ComponentType<IconProps>;
  export const Link: ComponentType<IconProps>;
  export const Users: ComponentType<IconProps>;
  export const Zap: ComponentType<IconProps>;
  export const ArrowUpRight: ComponentType<IconProps>;
  export const Eye: ComponentType<IconProps>;
  export const Video: ComponentType<IconProps>;
  export const TrendingUp: ComponentType<IconProps>;
  
  // Adding missing icons that are causing TypeScript errors
  export const AlertCircle: ComponentType<IconProps>;
  export const Brain: ComponentType<IconProps>;
  export const Lightbulb: ComponentType<IconProps>;
  export const Rocket: ComponentType<IconProps>;
  export const Star: ComponentType<IconProps>;
  export const Award: ComponentType<IconProps>;
  export const Trophy: ComponentType<IconProps>;
  export const ArrowRight: ComponentType<IconProps>;
  export const ArrowLeft: ComponentType<IconProps>;
  export const Calendar: ComponentType<IconProps>;
  export const CalendarDays: ComponentType<IconProps>;
  export const Globe: ComponentType<IconProps>;
  export const Smartphone: ComponentType<IconProps>;
  export const Monitor: ComponentType<IconProps>;
  export const Tablet: ComponentType<IconProps>;
  export const PieChart: ComponentType<IconProps>;
  export const LineChart: ComponentType<IconProps>;
  export const Gavel: ComponentType<IconProps>;
  export const UserCheck: ComponentType<IconProps>;
  export const MessageSquareQuote: ComponentType<IconProps>;
  export const Grid3X3: ComponentType<IconProps>;
  export const Layout: ComponentType<IconProps>;
  export const Layers: ComponentType<IconProps>;
  export const Maximize2: ComponentType<IconProps>;
  export const Minimize2: ComponentType<IconProps>;
  
  // Team management icons
  export const Plus: ComponentType<IconProps>;
  export const ShieldCheck: ComponentType<IconProps>;
  export const List: ComponentType<IconProps>;
  export const Pencil: ComponentType<IconProps>;
  export const PlusCircle: ComponentType<IconProps>;
  export const Search: ComponentType<IconProps>;
  export const Filter: ComponentType<IconProps>;
  export const MoreVertical: ComponentType<IconProps>;
  export const Mail: ComponentType<IconProps>;
  export const UserX: ComponentType<IconProps>;
  export const Edit: ComponentType<IconProps>;
  export const Upload: ComponentType<IconProps>;
  export const Trash: ComponentType<IconProps>;
  
  // Additional icons used in ProfessionalChatWidget
  export const Bot: ComponentType<IconProps>;
  export const Send: ComponentType<IconProps>;
  export const Volume2: ComponentType<IconProps>;
  export const VolumeX: ComponentType<IconProps>;
  export const X: ComponentType<IconProps>;
  export const Copy: ComponentType<IconProps>;
  export const ThumbsUp: ComponentType<IconProps>;
  export const ThumbsDown: ComponentType<IconProps>;
  export const MoreHorizontal: ComponentType<IconProps>;
}