export type Screen =
  | 'dashboard'
  | 'chat'
  | 'image'
  | 'photo'
  | 'writer'
  | 'translator'
  | 'pdf'
  | 'voice'
  | 'video'
  | 'tools'
  | 'premium'
  | 'profile'
  | 'settings'
  | 'admin';

export type Plan = 'free' | 'premium';

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  text: string;
}

export interface GeneratedImage {
  id: string;
  url: string;
  prompt: string;
}

export interface ToolDef {
  id: Screen;
  title: string;
  tagline: string;
  icon: string;
  accent: string;
  badge?: string;
}
