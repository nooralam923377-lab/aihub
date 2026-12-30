import {
  Bot, ImagePlus, Wand2, PenLine, Languages, FileText, Mic, Video, Sparkles,
} from 'lucide-react';
import type { ToolDef } from './types';

export const tools: ToolDef[] = [
  { id: 'chat', title: 'AI Chat', tagline: 'Talk to AI in any language', icon: 'chat', accent: 'from-emerald-400 to-teal-500', badge: 'Popular' },
  { id: 'image', title: 'AI Image Generator', tagline: 'Turn words into art', icon: 'image', accent: 'from-sky-400 to-cyan-500', badge: 'New' },
  { id: 'photo', title: 'AI Photo Editor', tagline: 'Enhance photos instantly', icon: 'photo', accent: 'from-fuchsia-400 to-pink-500' },
  { id: 'writer', title: 'AI Writer', tagline: 'Blogs, emails & stories', icon: 'writer', accent: 'from-amber-400 to-orange-500' },
  { id: 'translator', title: 'AI Translator', tagline: '15+ languages, instant', icon: 'translator', accent: 'from-violet-400 to-purple-500' },
  { id: 'pdf', title: 'AI PDF Assistant', tagline: 'Chat with your documents', icon: 'pdf', accent: 'from-rose-400 to-red-500' },
  { id: 'voice', title: 'AI Voice Assistant', tagline: 'Speak and get answers', icon: 'voice', accent: 'from-teal-400 to-emerald-500' },
  { id: 'video', title: 'AI Video Tools', tagline: 'Auto-edit like a pro', icon: 'video', accent: 'from-indigo-400 to-blue-500', badge: 'Beta' },
];

export const extraTools: ToolDef[] = [
  { id: 'writer', title: 'Resume Builder', tagline: 'Stand out to recruiters', icon: 'resume', accent: 'from-slate-400 to-gray-500' },
  { id: 'translator', title: 'Code Explainer', tagline: 'Understand any snippet', icon: 'code', accent: 'from-lime-400 to-green-500' },
  { id: 'image', title: 'AI Avatar Maker', tagline: 'Your stylized portrait', icon: 'avatar', accent: 'from-pink-400 to-rose-500' },
  { id: 'chat', title: 'Study Buddy', tagline: 'Learn anything faster', icon: 'study', accent: 'from-cyan-400 to-sky-500' },
  { id: 'photo', title: 'Background Remover', tagline: 'Clean cutouts in a tap', icon: 'bg', accent: 'from-orange-400 to-amber-500' },
  { id: 'writer', title: 'SEO Assistant', tagline: 'Rank higher on search', icon: 'seo', accent: 'from-emerald-400 to-teal-500' },
  { id: 'pdf', title: 'Summarizer', tagline: 'Long text, short summary', icon: 'sum', accent: 'from-blue-400 to-indigo-500' },
  { id: 'voice', title: 'Speech Coach', tagline: 'Practice speaking clearly', icon: 'coach', accent: 'from-teal-400 to-cyan-500' },
];

export const iconMap: Record<string, typeof Bot> = {
  chat: Bot,
  image: ImagePlus,
  photo: Wand2,
  writer: PenLine,
  translator: Languages,
  pdf: FileText,
  voice: Mic,
  video: Video,
  resume: FileText,
  code: Sparkles,
  avatar: ImagePlus,
  study: PenLine,
  bg: Wand2,
  seo: Sparkles,
  sum: FileText,
  coach: Mic,
};
