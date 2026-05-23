export type TaskCategory = "YouTube" | "Editing" | "Study" | "Personal" | "Business";
export type PriorityLevel = "High" | "Medium" | "Low";

export interface Task {
  id: string;
  title: string;
  completed: boolean;
  priority: PriorityLevel;
  category: TaskCategory;
  dueDate: string; // YYYY-MM-DD
  estimatedMin: number;
  completedAt?: string; // YYYY-MM-DDTHH:mm:ss.sssZ
}

export interface Shortcut {
  id: string;
  title: string;
  url: string;
  iconName: string; // lucide class string
  category: string;
  isFavorite: boolean;
}

export interface NoteSummary {
  summary: string;
  takeaways: string[];
  suggestedTags: string[];
  readingTimeEstimate: string;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  notebookId: string;
  tags: string[];
  pinned: boolean;
  createdAt: string;
  updatedAt: string;
  summaryData?: NoteSummary;
}

export interface Notebook {
  id: string;
  name: string;
  icon: string;
}

export interface Reminder {
  id: string;
  text: string;
  time: string; // HH:MM
  priority: "High" | "Medium" | "Low";
  completed: boolean;
  recurring: "none" | "daily" | "weekly";
  date?: string; // YYYY-MM-DD
}

export interface CalendarEvent {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:MM
  endTime: string; // HH:MM
  category: "Study" | "Editing" | "Shoot" | "Meeting" | "Personal";
  notes?: string;
  color: string; // Tailwind hex or class prefix
}

export interface WeeklyInsight {
  weeklySummary: string;
  streaksEvaluation: string;
  strategicSlogan: string;
  dailyTargetAdjustments: {
    recommendedStudyHours: number;
    recommendedEditingHours: number;
    recommendedSleep: number;
  };
  focusScore: number;
}

export interface WorkspaceConfig {
  theme: "cosmic-dark" | "neon-cyberpunk" | "warm-terracotta" | "minimalist-alabaster" | "frosted-glass" | "crm-cyber-fusion";
  username: string;
  avatarUrl?: string;
  editingTargetHours: number;
  studyTargetHours: number;
  workspaceName?: string;
}
