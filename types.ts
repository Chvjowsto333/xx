
export interface Category {
  name: string;
  icon: string; // Name of the Lucide icon
  color: string; // Tailwind color class or hex
}

export const DEFAULT_CATEGORIES: Category[] = [
  { name: 'Family', icon: 'Heart', color: '#f43f5e' },
  { name: 'Finance', icon: 'DollarSign', color: '#22c55e' },
  { name: 'Career', icon: 'Briefcase', color: '#3b82f6' },
  { name: 'Health', icon: 'Activity', color: '#ef4444' },
  { name: 'Social', icon: 'Users', color: '#a855f7' },
  { name: 'Travel', icon: 'Plane', color: '#0ea5e9' },
  { name: 'Education', icon: 'BookOpen', color: '#f59e0b' },
  { name: 'Life', icon: 'User', color: '#94a3b8' }
];

export interface LifeEvent {
  id: string;
  timestamp: string; // ISO date
  title: string;
  description: string;
  category: string;
  sentiment: number; // -1 to 1
  significance: number; // 1 to 10
  originalInput: string;
}

export interface AIAnalysisResponse {
  title: string;
  date: string; // YYYY-MM-DD
  category: string;
  sentiment: number;
  significance: number;
  summary: string;
}

export interface UserProfile {
  name: string;
  location: string;
  occupation: string;
  bio: string;
  contextMarkers: string[]; // e.g. ["Wife: Anna", "Son: Leo", "Hobby: Photography"]
}
