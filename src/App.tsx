/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  CheckSquare, 
  FileText, 
  Calendar as CalendarIcon, 
  Clock, 
  TrendingUp, 
  Compass, 
  Search, 
  FileDown, 
  Sparkles, 
  LogOut, 
  User, 
  Sliders, 
  Eye, 
  Compass as GlobeIcon, 
  CheckCircle2, 
  Terminal,
  RefreshCw,
  FolderOpen,
  Plus,
  Bell
} from "lucide-react";

import { Task, Note, Notebook, CalendarEvent, Reminder, Shortcut, WorkspaceConfig } from "./types";
import { playChimeSound, playAlertSound } from "./utils/audio";

// Sub-components
import { TaskTracker } from "./components/TaskTracker";
import { NotesSystem } from "./components/NotesSystem";
import { CalendarSchedule } from "./components/CalendarSchedule";
import { ReminderTimers } from "./components/ReminderTimers";
import { ProgressAnalytics } from "./components/ProgressAnalytics";
import { ShortcutHub } from "./components/ShortcutHub";
import { GlobalSearch } from "./components/GlobalSearch";
import { PrintPDFReport } from "./components/PrintPDFReport";

// Standard Preset Hub Shortcuts
const DEFAULT_SHORTCUTS: Shortcut[] = [
  { id: "1", title: "YouTube Studio", url: "https://studio.youtube.com", iconName: "Youtube", category: "Creator Tools", isFavorite: true },
  { id: "2", title: "ChatGPT Console", url: "https://chat.openai.com", iconName: "Cpu", category: "AI Models", isFavorite: true },
  { id: "3", title: "Claude AI", url: "https://claude.ai", iconName: "Cpu", category: "AI Models", isFavorite: true },
  { id: "4", title: "Gemini AI Studio", url: "https://aistudio.google.com", iconName: "Cpu", category: "AI Models", isFavorite: true },
  { id: "5", title: "Canva Design Studio", url: "https://canva.com", iconName: "Compass", category: "Creator Tools", isFavorite: false },
  { id: "6", title: "Premiere Cloud Panel", url: "https://adobe.com", iconName: "Video", category: "Creator Tools", isFavorite: false },
  { id: "7", title: "Workspace Notion", url: "https://notion.so", iconName: "FileText", category: "General Workspace", isFavorite: true },
  { id: "8", title: "Google Drive File System", url: "https://drive.google.com", iconName: "FileText", category: "General Workspace", isFavorite: false },
  { id: "9", title: "Discord Hub Portal", url: "https://discord.com", iconName: "MessageSquare", category: "Creator Tools", isFavorite: true }
];

// Standard Preset Task List
const DEFAULT_TASKS: Task[] = [
  { id: "task-1", title: "Color grade cinematic assembly cut of final intro vlog", completed: false, priority: "High", category: "Editing", dueDate: "2026-05-25", estimatedMin: 90 },
  { id: "task-2", title: "Analyze and organize deep-learning architecture homework summary logs", completed: false, priority: "High", category: "Study", dueDate: "2026-05-23", estimatedMin: 120 },
  { id: "task-3", title: "Review brand sponsorships agreements guidelines draft docs", completed: true, priority: "Medium", category: "Business", dueDate: "2026-05-21", estimatedMin: 45, completedAt: "2026-05-21T08:00:00Z" },
  { id: "task-4", title: "Design custom visual thumbnails variations inside Canva panel", completed: false, priority: "Low", category: "YouTube", dueDate: "2026-05-28", estimatedMin: 40 }
];

// Standard Preset notebooks & notes
const DEFAULT_NOTEBOOKS: Notebook[] = [
  { id: "nb-1", name: "YouTube Production Logs", icon: "Folder" },
  { id: "nb-2", name: "Academic Research", icon: "Folder" },
  { id: "nb-3", name: "Business & Client Sprints", icon: "Folder" }
];

const DEFAULT_NOTES: Note[] = [
  {
    id: "note-1",
    title: "Premiere Pro Fast Keyboard Sequences",
    content: "Speed parameters for active assemblies cut:\n- Ripple delete: Alt + Q / Alt + W\n- Nesting channels: Shift + N\n- Render in-to-out sequences for seamless timeline playback without lag.",
    notebookId: "nb-1",
    tags: ["Premiere", "Workflow", "Editing"],
    pinned: true,
    createdAt: "2026-05-20T10:00:00.000Z",
    updatedAt: "2026-05-20T10:30:00.000Z",
    summaryData: {
      summary: "This note aggregates high-performance keyboard sequences to double timeline cutting velocity inside Adobe Premiere Pro.",
      takeaways: ["Understand target parameters for custom Ripple selections", "Enable nested nesting workflows safely", "Compile in/out render frames to keep processing zero lag"],
      suggestedTags: ["Editing", "Hotkey", "Premiere"],
      readingTimeEstimate: "1 min read"
    }
  },
  {
    id: "note-2",
    title: "Deep-Learning Algorithms Exam Outline",
    content: "Core topics covered:\n1. Circadian convolutional activation filters.\n2. Recurrent LSTM gating math pipelines.\n3. Vector weights balancing and backpropagation equations.",
    notebookId: "nb-2",
    tags: ["Algorithms", "AI", "Exam-Prep"],
    pinned: false,
    createdAt: "2026-05-19T14:00:00.000Z",
    updatedAt: "2026-05-19T15:00:00.000Z"
  }
];

// Standard Preset Schedule events
const DEFAULT_EVENTS: CalendarEvent[] = [
  { id: "ev-1", title: "Vlog B-Roll Cinematic Shoot", date: "2026-05-22", startTime: "07:30", endTime: "09:30", category: "Shoot", notes: "Capture early morning natural soft lighting on street scenes", color: "rose" },
  { id: "ev-2", title: "Video assembly timeline lock review session", date: "2026-05-25", startTime: "14:00", endTime: "16:00", category: "Editing", notes: "Color LUT audit on studio grade monitor outputs", color: "orange" },
  { id: "ev-3", title: "Advanced Machine Learning Lecture and Q&A", date: "2026-05-23", startTime: "10:30", endTime: "12:30", category: "Study", notes: "Submit homework logs to professor Portal", color: "indigo" }
];

// Standard Preset system reminders
const DEFAULT_REMINDERS: Reminder[] = [
  { id: "rem-1", text: "Lock color presets grading and export draft cuts preview", time: "18:00", priority: "High", completed: false, recurring: "daily", date: "2026-05-22" },
  { id: "rem-2", text: "Stand / stretch posture exercises beside desk assembly", time: "11:30", priority: "Low", completed: false, recurring: "none", date: "2026-05-18" }
];

const DEFAULT_CONFIG: WorkspaceConfig = {
  theme: "crm-cyber-fusion",
  username: "Creator Scholar",
  editingTargetHours: 35,
  studyTargetHours: 25,
  workspaceName: "Personal Dashboard"
};

export default function App() {
  // Loading animations state
  const [booting, setBooting] = useState(true);
  const [bootLog, setBootLog] = useState<string[]>([]);

  // Workspace datasets states (Loading from localStorage dynamically or presets)
  const [tasks, setTasks] = useState<Task[]>(() => {
    const local = localStorage.getItem("aether_tasks");
    return local ? JSON.parse(local) : DEFAULT_TASKS;
  });

  const [notes, setNotes] = useState<Note[]>(() => {
    const local = localStorage.getItem("aether_notes");
    return local ? JSON.parse(local) : DEFAULT_NOTES;
  });

  const [notebooks, setNotebooks] = useState<Notebook[]>(() => {
    const local = localStorage.getItem("aether_notebooks");
    return local ? JSON.parse(local) : DEFAULT_NOTEBOOKS;
  });

  const [events, setEvents] = useState<CalendarEvent[]>(() => {
    const local = localStorage.getItem("aether_events");
    return local ? JSON.parse(local) : DEFAULT_EVENTS;
  });

  const [reminders, setReminders] = useState<Reminder[]>(() => {
    const local = localStorage.getItem("aether_reminders");
    return local ? JSON.parse(local) : DEFAULT_REMINDERS;
  });

  const [shortcuts, setShortcuts] = useState<Shortcut[]>(() => {
    const local = localStorage.getItem("aether_shortcuts");
    return local ? JSON.parse(local) : DEFAULT_SHORTCUTS;
  });

  const [config, setConfig] = useState<WorkspaceConfig>(() => {
    const local = localStorage.getItem("aether_config");
    return local ? JSON.parse(local) : DEFAULT_CONFIG;
  });

  // Navigation Panel Views: "dashboard" | "tasks" | "notes" | "calendar" | "timers" | "analytics" | "shortcuts" | "settings"
  const [activeTab, setActiveTab ] = useState<"dashboard" | "tasks" | "notes" | "calendar" | "timers" | "analytics" | "shortcuts" | "settings">("dashboard");

  // Focus Modes State
  const [activeFocusMode, setActiveFocusMode] = useState(false);

  // Search Commands Overlays
  const [searchOpen, setSearchOpen] = useState(false);

  // Print Review Dialog overlays
  const [printOpen, setPrintOpen] = useState(false);

  // Quick reminder input state on the dashboard
  const [quickReminderText, setQuickReminderText] = useState("");

  // AI loading and datasets placeholders
  const [aiLoading, setAiLoading] = useState(false);
  const [aiRecommendations, setAiRecommendations] = useState<any[]>([]);
  const [aiInsight, setAiInsight] = useState<string>("");
  const [aiFocusTip, setAiFocusTip] = useState<string>("");
  const [aiTimeline, setAiTimeline] = useState<any[]>([]);
  const [aiRationale, setAiRationale] = useState<string>("");
  const [aiMusicFocus, setAiMusicFocus] = useState<string>("");

  // Console ticker boot sequence simulation
  useEffect(() => {
    const logs = [
      "► [AETHER_SYS] Initiating personal high-performance bento OS kernel...",
      "► [AETHER_SYS] Reading device local storage logs successfully...",
      "► [AETHER_SYS] Authenticating secure sandbox frameworks...",
      "► [AETHER_SYS] Loading Google Gemini model codex: gemini-3.5-flash AI engine...",
      "► [AETHER_SYS] Resolving sound oscillators synthesizers components...",
      "► [AETHER_SYS] Welcome, Creator Scholar. Systems compiled fully online."
    ];

    let currentLogIndex = 0;
    const ticker = setInterval(() => {
      if (currentLogIndex < logs.length) {
        setBootLog((prev) => [...prev, logs[currentLogIndex]]);
        currentLogIndex++;
      } else {
        clearInterval(ticker);
        setTimeout(() => setBooting(false), 800);
      }
    }, 380);

    return () => clearInterval(ticker);
  }, []);

  // Save states to LocalStorage onChange
  useEffect(() => {
    localStorage.setItem("aether_tasks", JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem("aether_notes", JSON.stringify(notes));
  }, [notes]);

  useEffect(() => {
    localStorage.setItem("aether_notebooks", JSON.stringify(notebooks));
  }, [notebooks]);

  useEffect(() => {
    localStorage.setItem("aether_events", JSON.stringify(events));
  }, [events]);

  useEffect(() => {
    localStorage.setItem("aether_reminders", JSON.stringify(reminders));
  }, [reminders]);

  useEffect(() => {
    localStorage.setItem("aether_shortcuts", JSON.stringify(shortcuts));
  }, [shortcuts]);

  useEffect(() => {
    localStorage.setItem("aether_config", JSON.stringify(config));
  }, [config]);

  // Global search selector jumper focus actions
  const handleGlobalSearchAction = (type: "task" | "note" | "calendar" | "reminder" | "pomodoro", id?: string) => {
    if (type === "task") {
      setActiveTab("tasks");
    } else if (type === "note") {
      setActiveTab("notes");
    } else if (type === "calendar") {
      setActiveTab("calendar");
    } else if (type === "reminder" || type === "pomodoro") {
      setActiveTab("timers");
    }
  };

  // --- AI HANDLERS calling our Fullstack server endpoints! ---

  // AI Task Recommendations handler
  const handleGetAiRecommendations = async (category: string) => {
    setAiLoading(true);
    try {
      const response = await fetch("/api/ai/recommend-tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tasks, category }),
      });
      const data = await response.json();
      
      if (data.recommendations) {
        setAiRecommendations(data.recommendations);
      }
      if (data.productivityInsight) {
        setAiInsight(data.productivityInsight);
      }
      if (data.dailyFocusTip) {
        setAiFocusTip(data.dailyFocusTip);
      }
      playChimeSound();
    } catch (err) {
      console.error(err);
      setAiInsight("Unable to load strategic AI recommendations. Please verify the Gemini API Key is populated under the secrets panel.");
    } finally {
      setAiLoading(false);
    }
  };

  // AI Summarize Note Handler
  const handleSummarizeNote = async (noteId: string) => {
    const targetNote = notes.find((n) => n.id === noteId);
    if (!targetNote || !targetNote.content) return;

    setAiLoading(true);
    try {
      const response = await fetch("/api/ai/summarize-note", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ noteText: targetNote.content, noteTitle: targetNote.title }),
      });
      const data = await response.json();
      
      if (data.summary) {
        setNotes((prevNotes) =>
          prevNotes.map((n) =>
            n.id === noteId
              ? {
                  ...n,
                  summaryData: {
                    summary: data.summary,
                    takeaways: data.takeaways || [],
                    suggestedTags: data.suggestedTags || [],
                    readingTimeEstimate: data.readingTimeEstimate || "1 min read"
                  },
                  updatedAt: new Date().toISOString()
                }
              : n
          )
        );
        playChimeSound();
      }
    } catch (err) {
      console.error(err);
      alert("Note summary failed. Ensure server systems are initialized and online.");
    } finally {
      setAiLoading(false);
    }
  };

  // AI Optimize Schedule Handler
  const handleOptimizeSchedule = async () => {
    setAiLoading(true);
    try {
      const response = await fetch("/api/ai/optimize-schedule", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ events, tasks }),
      });
      const data = await response.json();
      
      if (data.timeline) {
        setAiTimeline(data.timeline);
      }
      if (data.rationale) {
        setAiRationale(data.rationale);
      }
      if (data.focusMusicSuggestion) {
        setAiMusicFocus(data.focusMusicSuggestion);
      }
      playChimeSound();
    } catch (err) {
      console.error(err);
      setAiRationale("Could not optimize schedule timeline. Verify network endpoints configurations.");
    } finally {
      setAiLoading(false);
    }
  };

  // State utility callbacks (Crud logic passes down directly)
  const handleAddTask = (taskDetails: Omit<Task, "id">) => {
    const newTask: Task = {
      ...taskDetails,
      id: `task-${Date.now()}`
    };
    setTasks((prev) => [newTask, ...prev]);
  };

  const handleToggleComplete = (id: string) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === id ? { ...t, completed: !t.completed, completedAt: !t.completed ? new Date().toISOString() : undefined } : t
      )
    );
  };

  const handleQuickReminderSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickReminderText.trim()) return;
    const newRem: Reminder = {
      id: `rem-${Date.now()}`,
      text: quickReminderText.trim(),
      time: "12:00",
      priority: "High",
      completed: false,
      recurring: "none"
    };
    setReminders((prev) => [newRem, ...prev]);
    setQuickReminderText("");
    playChimeSound();
  };

  return (
    <div className={`min-h-screen text-white relative transition-colors duration-500 overflow-x-hidden ${
      config.theme === "neon-cyberpunk" 
        ? "bg-zinc-950 selection:bg-purple-500/30 selection:text-white" 
        : config.theme === "warm-terracotta" 
        ? "bg-[#161413] selection:bg-amber-600/20 selection:text-white"
        : config.theme === "minimalist-alabaster"
        ? "bg-[#faf9f6]/95 text-zinc-900 selection:bg-zinc-200 selection:text-black line-zinc"
        : config.theme === "frosted-glass"
        ? "bg-[#06070a] selection:bg-blue-500/30 selection:text-white"
        : config.theme === "crm-cyber-fusion"
        ? "bg-[#080914] selection:bg-pink-500/30 selection:text-white"
        : "bg-zinc-950 selection:bg-indigo-500/30 selection:text-white"
    }`}>
      
      {(config.theme === "frosted-glass" || config.theme === "crm-cyber-fusion") && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
          <div className={`absolute top-[-150px] right-[-150px] w-[500px] h-[500px] blur-[120px] rounded-full ${
            config.theme === "crm-cyber-fusion" ? "bg-purple-600/10" : "bg-indigo-600/15"
          }`} />
          <div className={`absolute bottom-[-150px] left-[-150px] w-[500px] h-[500px] blur-[120px] rounded-full ${
            config.theme === "crm-cyber-fusion" ? "bg-cyan-600/10" : "bg-purple-600/15"
          }`} />
          <div className={`absolute top-[40%] left-[20%] w-[400px] h-[400px] blur-[130px] rounded-full ${
            config.theme === "crm-cyber-fusion" ? "bg-purple-500/5" : "bg-blue-600/10"
          }`} />
        </div>
      )}
      
      {/* 1. Cinematic Loading Experience */}
      <AnimatePresence>
        {booting && (
          <motion.div 
            className="fixed inset-0 z-50 bg-[#0c0c0d] flex flex-col justify-center items-center p-6 text-xs font-mono select-none"
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="w-full max-w-lg space-y-6">
              <div className="flex items-center gap-3">
                <div className="w-2.5 h-2.5 bg-indigo-500 rounded-full animate-ping" />
                <span className="text-zinc-400 text-sm tracking-widest font-black uppercase">BOOTING AETHER CORES OS...</span>
              </div>

              <div className="bg-zinc-900/40 border border-white/5 rounded-xl p-5 font-mono text-[11px] text-zinc-400 space-y-1.5 max-h-[250px] overflow-hidden">
                {bootLog.map((log, index) => (
                  <div key={index} className="animate-pulse">{log}</div>
                ))}
              </div>

              <div className="text-[10px] text-zinc-500 text-center uppercase tracking-widest">
                Aether Design Operating System &bull; Powered by Google Gemini
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Core View Layout */}
      {!booting && (
        <div className="flex h-screen overflow-hidden">          {/* Main Workspace Sidebar - Hidden entirely when print screen or Focus Mode Active */}
          {!activeFocusMode && (
            <div className={`w-64 max-w-[260px] border-r hidden md:flex flex-col justify-between p-5 shrink-0 z-10 transition-all duration-300 ${
              config.theme === "frosted-glass"
                ? "bg-white/[0.03] border-white/10 backdrop-blur-2xl"
                : config.theme === "crm-cyber-fusion"
                ? "bg-[#090a15] border-white/5 shadow-2xl shadow-black/40"
                : config.theme === "minimalist-alabaster" 
                ? "bg-white border-zinc-200/80" 
                : "bg-zinc-950 border-white/10"
            }`}>
                 {/* BRAND IDENT */}
              <div className="space-y-6 text-zinc-300">
                <div className="flex items-center gap-3">
                  <div className={`p-2 h-9 w-9 rounded-xl flex items-center justify-center font-black text-sm text-white shadow backdrop-blur-xl ${
                    config.theme === "crm-cyber-fusion"
                      ? "bg-gradient-to-br from-[#bb5be5] to-[#785bfa] shadow-purple-500/10"
                      : "bg-gradient-to-br from-blue-500/80 to-purple-600/80 shadow-blue-500/20"
                  }`}>
                    Æ
                  </div>
                  <div>
                    <h1 className={`text-xs font-black tracking-widest uppercase ${
                      config.theme === "minimalist-alabaster" 
                        ? "text-black" 
                        : config.theme === "frosted-glass"
                        ? "text-white/90 font-sans"
                        : config.theme === "crm-cyber-fusion"
                        ? "text-white/95 font-sans font-black tracking-widest"
                        : "text-white"
                    }`}>
                      {config.workspaceName || "Personal Dashboard"}
                    </h1>
                    <span className={`text-[10px] font-mono tracking-wider ${
                      config.theme === "frosted-glass" || config.theme === "crm-cyber-fusion" ? "text-white/30" : "text-zinc-500"
                    }`}>v4.1 ACTIVE</span>
                  </div>
                </div>

                {/* SPOTLIGHT BUTTON TRIGGERS */}
                <button
                  onClick={() => setSearchOpen(true)}
                  className={`w-full flex items-center justify-between p-2 rounded-xl text-xs transition group ${
                    config.theme === "minimalist-alabaster" 
                      ? "bg-zinc-100 border border-zinc-200 hover:bg-zinc-200 text-zinc-600" 
                      : config.theme === "frosted-glass"
                      ? "bg-white/[0.04] border border-white/10 hover:bg-white/[0.08] text-white/70 hover:text-white"
                      : config.theme === "crm-cyber-fusion"
                      ? "bg-white/[0.02] border border-white/5 hover:bg-white/[0.06] text-white/70 hover:text-white"
                      : "bg-zinc-900/60 border border-white/5 hover:bg-zinc-900 text-zinc-400 hover:text-white"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Search className="w-3.5 h-3.5" />
                    <span>Spotlight Search</span>
                  </div>
                  <kbd className={`text-[9px] px-1.5 py-0.5 rounded font-mono uppercase shrink-0 transition ${
                    config.theme === "frosted-glass" || config.theme === "crm-cyber-fusion"
                      ? "bg-white/10 border border-white/5 text-white/40 group-hover:text-white/70"
                      : "bg-zinc-950 border border-white/5 text-zinc-500 group-hover:border-white/10"
                  }`}>⌘K</kbd>
                </button>

                {/* NAVIGATION LIST */}
                <nav className="space-y-1">
                  <span className={`text-[10px] font-mono tracking-widest uppercase px-2 font-bold block mb-2 ${
                    config.theme === "crm-cyber-fusion"
                      ? "text-pink-500 font-bold"
                      : config.theme === "frosted-glass" ? "text-white/30" : "text-zinc-500"
                  }`}>{config.theme === "crm-cyber-fusion" ? "CRM CATEGORIES" : "Workspace widgets"}</span>
                  {[
                    { id: "dashboard", label: "Dashboard Hub", icon: Compass, color: "text-indigo-400" },
                    { id: "tasks", label: "Sprint Task List", icon: CheckSquare, color: "text-emerald-400" },
                    { id: "notes", label: "Archived Notes", icon: FileText, color: "text-purple-400" },
                    { id: "calendar", label: "Timeline Planner", icon: CalendarIcon, color: "text-amber-400" },
                    { id: "timers", label: "Concentration Center", icon: Clock, color: "text-rose-400" },
                    { id: "analytics", label: "Editing Progress", icon: TrendingUp, color: "text-sky-400" },
                    { id: "shortcuts", label: "Global Shortcuts", icon: GlobeIcon, color: "text-emerald-400" },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id as any)}
                      className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs text-left font-semibold transition relative overflow-hidden ${
                        activeTab === tab.id
                          ? config.theme === "minimalist-alabaster"
                            ? "bg-zinc-100 text-black border border-zinc-200"
                            : config.theme === "crm-cyber-fusion"
                            ? "bg-[#1e1435] border-l-2 border-pink-500 text-white font-bold"
                            : config.theme === "frosted-glass"
                            ? "bg-white/10 text-white border border-white/15 font-bold shadow-sm shadow-black/10"
                            : "bg-white/10 text-white border border-white/10 font-bold"
                          : config.theme === "minimalist-alabaster"
                          ? "text-zinc-600 hover:bg-zinc-50 hover:text-black"
                          : config.theme === "crm-cyber-fusion"
                          ? "text-white/55 hover:bg-[#1e1435]/40 hover:text-white"
                          : config.theme === "frosted-glass"
                          ? "text-white/50 hover:bg-white/[0.04] hover:text-white"
                          : "text-zinc-400 hover:text-white"
                      }`}
                    >
                      <tab.icon className={`w-4 h-4 shrink-0 transition-all ${
                        activeTab === tab.id ? "scale-110" : "opacity-80"
                      } ${
                        config.theme === "crm-cyber-fusion" && activeTab === tab.id
                          ? "text-pink-400"
                          : tab.color
                      }`} />
                      <span>{tab.label}</span>
                    </button>
                  ))}
                </nav>
              </div>
 
              {/* USER PROFILE INFO AND PDF EXPORT TRIGGER */}
              <div className={`space-y-4 pt-4 print:hidden border-t ${
                config.theme === "frosted-glass" || config.theme === "crm-cyber-fusion" ? "border-white/5" : "border-white/10"
              }`}>
                <button
                  onClick={() => setPrintOpen(true)}
                  className={`w-full flex items-center justify-center gap-2 py-2 px-3 text-xs font-bold rounded-xl shadow-lg active:scale-95 transition ${
                    config.theme === "minimalist-alabaster" 
                      ? "bg-black hover:bg-zinc-800 text-white" 
                      : config.theme === "frosted-glass"
                      ? "bg-gradient-to-r from-blue-500/70 to-indigo-600/70 hover:from-blue-500/80 hover:to-indigo-600/80 border border-white/10 text-white shadow shadow-indigo-500/10"
                      : config.theme === "crm-cyber-fusion"
                      ? "bg-gradient-to-r from-[#bb5be5] to-[#785bfa] hover:opacity-90 border border-white/5 text-white shadow-xl shadow-[#785bfa]/10"
                      : "bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-600/10"
                  }`}
                >
                  <FileDown className="w-4 h-4" />
                  <span>Download PDF Report</span>
                </button>

                <div className="flex items-center gap-3 px-1">
                  <div className={`p-1 h-9 w-9 rounded-lg flex items-center justify-center border ${
                    config.theme === "frosted-glass" || config.theme === "crm-cyber-fusion"
                      ? "bg-white/5 border-white/10 text-white/80"
                      : "bg-zinc-850 border-white/5 text-zinc-400"
                  }`}>
                    <User className="w-4 h-4" />
                  </div>
                  <div>
                    <span className={`text-xs font-bold block ${
                      config.theme === "minimalist-alabaster" 
                        ? "text-black" 
                        : config.theme === "frosted-glass" || config.theme === "crm-cyber-fusion"
                        ? "text-white/85"
                        : "text-white"
                    }`}>
                      {config.username}
                    </span>
                    <button 
                      onClick={() => setActiveTab("settings")}
                      className={`text-[10px] font-mono transition ${
                        config.theme === "frosted-glass"
                          ? "text-white/40 hover:text-white"
                          : "text-zinc-500 hover:text-indigo-400"
                      }`}
                    >
                      Workspace Prefs
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

           {/* MAIN PAGE CANVAS VIEW AREA */}
          <div className="flex-1 overflow-y-auto flex flex-col justify-between" id="active-panel-stage">
            
            {/* Top Toolbar Header */}
            <div className={`p-4 px-6 border-b flex justify-between items-center z-10 transition-all duration-300 ${
              config.theme === "minimalist-alabaster" 
                ? "bg-white border-zinc-200" 
                : config.theme === "frosted-glass"
                ? "bg-white/[0.02] border-white/10 backdrop-blur-md"
                : "bg-zinc-950/80 border-white/10 backdrop-blur-md"
            }`}>
              <div className="flex items-center gap-3">
                {activeFocusMode && (
                  <button
                    onClick={() => setActiveFocusMode(false)}
                    className="p-1.5 px-3 rounded-lg text-[10px] font-mono font-bold bg-white/5 border border-white/10 hover:bg-white/10 text-white transition mr-2"
                  >
                    ← Exit Focus
                  </button>
                )}
                <h2 className={`font-black text-xs uppercase tracking-widest ${
                  config.theme === "minimalist-alabaster" 
                    ? "text-black font-sans" 
                    : config.theme === "frosted-glass"
                    ? "text-white/90 font-sans font-bold"
                    : "text-white"
                }`}>
                  {activeTab === "dashboard" && "Aether Orchestration Dashboard"}
                  {activeTab === "tasks" && "Sprint Accomplishment Board"}
                  {activeTab === "notes" && "Archived Codex Notes"}
                  {activeTab === "calendar" && "Cinematic Timeline Planner"}
                  {activeTab === "timers" && "Active Concentration Center"}
                  {activeTab === "analytics" && "Editing Progress & Heatmap"}
                  {activeTab === "shortcuts" && "Global Shortcut Hub"}
                  {activeTab === "settings" && "Workspace Customization"}
                </h2>
              </div>
              
              {/* Removed UTM TIME widget */}
            </div>

            {/* Stage Screen content panels */}
            <div className="p-6 flex-1 space-y-6 z-10">
              
               {/* VIEW: 1. Dashboard HOMEPAGE view widgets layout */}
              {activeTab === "dashboard" && (
                <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
                  <div className="w-full select-none">

                           {/* SCHEDULE & REMINDERS INTERACTIVE HUB */}
                  {(() => {
                    const nextAppEvent = [...events].sort((a, b) => {
                      const dateCompare = a.date.localeCompare(b.date);
                      if (dateCompare !== 0) return dateCompare;
                      return a.startTime.localeCompare(b.startTime);
                    })[0];
                    const totalUpcomingEvents = events.length;
                    const activeDashboardReminders = reminders.filter(r => !r.completed);
                    const topReminder = activeDashboardReminders[0];

                    return (
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {/* Card 1: Next Schedule Lock */}
                        <div 
                          onClick={() => setActiveTab("calendar")}
                          className={`p-5 rounded-3xl relative overflow-hidden flex flex-col justify-between h-[115px] transition-all duration-350 cursor-pointer hover:scale-[1.01] ${
                            config.theme === "crm-cyber-fusion"
                              ? "bg-gradient-to-br from-[#bb5be5] to-[#785bfa] shadow-lg shadow-[#785bfa]/20 text-white"
                              : config.theme === "frosted-glass"
                              ? "bg-white/[0.03] border border-white/10 text-white"
                              : config.theme === "minimalist-alabaster"
                              ? "bg-white border border-zinc-200 text-zinc-900 shadow-sm"
                              : "bg-zinc-900/60 border border-white/5 text-white"
                          }`}
                        >
                          <span className={`text-[10px] font-mono tracking-wider uppercase font-bold block ${config.theme === "minimalist-alabaster" ? "text-zinc-500" : "text-white/80"}`}>
                            Next Schedule Lock
                          </span>
                          {nextAppEvent ? (
                            <div className="z-10 min-w-0 pr-4">
                              <span className="text-sm font-black tracking-tight block truncate">
                                {nextAppEvent.title}
                              </span>
                              <span className="text-[10px] opacity-90 block font-mono mt-0.5">
                                {nextAppEvent.startTime} • {nextAppEvent.date}
                              </span>
                            </div>
                          ) : (
                            <div className="z-10">
                              <span className="text-sm font-black tracking-tight block">
                                No Scheduled Sessions
                              </span>
                              <span className="text-[10px] opacity-70 block font-mono mt-0.5">
                                Log a session in Calendar &rarr;
                              </span>
                            </div>
                          )}
                          <div className={`absolute right-[-10px] bottom-[-10px] ${config.theme === "minimalist-alabaster" ? "opacity-5" : "opacity-10"}`}>
                            <CalendarIcon className="w-20 h-20 stroke-1" />
                          </div>
                        </div>

                        {/* Card 3: Top Reminder checklist */}
                        <div className={`p-5 rounded-3xl border flex items-center justify-between h-[115px] relative overflow-hidden transition-all duration-350 ${
                          config.theme === "crm-cyber-fusion"
                            ? "bg-[#0f1126] border-white/5 text-white"
                            : config.theme === "frosted-glass"
                            ? "bg-white/[0.03] border border-white/10 text-white"
                            : config.theme === "minimalist-alabaster"
                            ? "bg-white border border-zinc-200 text-zinc-900 shadow-sm"
                            : "bg-zinc-900/60 border border-white/5 text-white"
                        }`}>
                          <div className="space-y-1 z-10 w-full">
                            <span className={`text-[10px] font-mono tracking-wider uppercase block font-bold ${
                              config.theme === "minimalist-alabaster" ? "text-zinc-500" : "text-zinc-400"
                            }`}>
                              Target Reminder
                            </span>
                            {topReminder ? (
                              <div className="flex items-center gap-3 mt-1.5">
                                <button 
                                  onClick={() => {
                                    setReminders(prev => prev.map(r => r.id === topReminder.id ? { ...r, completed: true } : r));
                                    playChimeSound();
                                  }}
                                  className={`p-1.5 rounded-xl border flex items-center justify-center transition-all cursor-pointer ${
                                    config.theme === "minimalist-alabaster"
                                      ? "bg-zinc-50 hover:bg-zinc-200 border-zinc-300 text-zinc-800"
                                      : "bg-pink-500/10 hover:bg-pink-500/20 border-pink-500/20 text-pink-500"
                                  }`}
                                  title="Complete this reminder"
                                >
                                  <CheckSquare className="w-4 h-4 cursor-pointer" />
                                </button>
                                <div className="min-w-0 flex-1">
                                  <span className={`text-xs font-bold block truncate leading-tight ${
                                    config.theme === "minimalist-alabaster" ? "text-zinc-800" : "text-white"
                                  }`} title={topReminder.text}>
                                    {topReminder.text}
                                  </span>
                                  <span className="text-[9px] text-zinc-500 font-mono tracking-tight block mt-0.5">
                                    Due: {topReminder.time} • Priority: {topReminder.priority}
                                  </span>
                                </div>
                              </div>
                            ) : (
                              <div className="space-y-0.5 mt-1.5">
                                <span className={`text-xs font-bold block leading-tight ${
                                  config.theme === "minimalist-alabaster" ? "text-emerald-700" : "text-emerald-400"
                                }`}>
                                  All Caught Up!
                                </span>
                                <span className="text-[9px] text-zinc-500 font-mono block">
                                  No pending reminders
                                </span>
                              </div>
                            )}
                          </div>
                          <div className={`absolute right-[-10px] bottom-[-10px] ${config.theme === "minimalist-alabaster" ? "opacity-5" : "opacity-10"}`}>
                            <Bell className="w-20 h-20 stroke-1" />
                          </div>
                        </div>

                        {/* Card 4: Quick-Insert Reminder */}
                        <div className={`p-5 rounded-3xl border flex items-center justify-between h-[115px] relative overflow-hidden transition-all duration-350 ${
                          config.theme === "crm-cyber-fusion"
                            ? "bg-[#0f1126] border-white/5 text-white"
                            : config.theme === "frosted-glass"
                            ? "bg-white/[0.03] border border-white/10 text-white"
                            : config.theme === "minimalist-alabaster"
                            ? "bg-white border border-zinc-200 text-zinc-900 shadow-sm"
                            : "bg-zinc-900/60 border border-white/5 text-white"
                        }`}>
                          <div className="space-y-1 z-10 w-full">
                            <span className={`text-[10px] font-mono tracking-wider uppercase block font-bold ${
                              config.theme === "minimalist-alabaster" ? "text-zinc-500" : "text-zinc-400"
                            }`}>
                              Quick-Insert Reminder
                            </span>
                            <form onSubmit={handleQuickReminderSubmit} className="space-y-1.5 w-full mt-1">
                              <div className="flex items-center gap-1.5">
                                <input
                                  type="text"
                                  value={quickReminderText}
                                  onChange={(e) => setQuickReminderText(e.target.value)}
                                  placeholder="Stretching reminder..."
                                  className={`text-xs px-2.5 py-1.5 rounded-xl block w-full focus:outline-none transition-all duration-300 ${
                                    config.theme === "minimalist-alabaster"
                                      ? "bg-zinc-100 text-zinc-900 border border-zinc-200 placeholder-zinc-400 focus:border-zinc-900"
                                      : "bg-white/5 text-white border border-white/5 placeholder-white/30 focus:border-pink-500"
                                  }`}
                                />
                                <button
                                  type="submit"
                                  className={`p-1.5 rounded-xl border flex items-center justify-center transition-all cursor-pointer ${
                                    config.theme === "minimalist-alabaster"
                                      ? "bg-zinc-100 border-zinc-200 text-zinc-900 hover:bg-zinc-200"
                                      : "bg-pink-500/10 border-pink-500/20 text-pink-500 hover:bg-pink-500/20"
                                  }`}
                                >
                                  <Plus className="w-3.5 h-3.5" />
                                </button>
                              </div>
                              <span className="text-[9px] text-zinc-500 font-mono block">
                                Press Enter or + to save reminder
                              </span>
                            </form>
                          </div>
                        </div>
                      </div>
                    );
                  })()}
                </div>

                  {/* Widgets Row (To-dos, Shortcut grids, Timers, Notes summary previews) */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
                    {/* Sprint Board Preview Widget */}
                    <div className={`border rounded-2xl p-5 backdrop-blur-md flex flex-col justify-between h-[280px] transition-all duration-300 ${
                      config.theme === "crm-cyber-fusion"
                        ? "bg-[#0f1126]/90 border-white/5 shadow-2xl shadow-black/20 text-white/90"
                        : config.theme === "frosted-glass"
                        ? "bg-white/[0.03] border-white/10 shadow-lg shadow-black/10 text-white/90"
                        : "bg-zinc-900/40 border-white/10 text-zinc-200"
                    }`}>
                      <div className="space-y-3">
                        <div className="flex justify-between items-center">
                          <span className={`text-xs font-bold uppercase tracking-wider ${config.theme === "frosted-glass" || config.theme === "crm-cyber-fusion" ? "text-white/80" : "text-white"}`}>Sprint Priorities</span>
                          <button onClick={() => setActiveTab("tasks")} className={`text-[10px] font-mono font-bold hover:underline ${config.theme === "crm-cyber-fusion" ? "text-pink-500" : "text-blue-400"}`}>Manage Board &rarr;</button>
                        </div>

                        <div className="space-y-2 overflow-y-auto max-h-[170px]" id="dashboard-task-priorities">
                          {tasks.slice(0, 3).map((t) => (
                            <div key={t.id} className={`flex justify-between items-center p-2.5 rounded-xl border text-xs truncate transition-all duration-300 ${
                              config.theme === "crm-cyber-fusion"
                                ? "bg-[#070811] border-white/5 text-white/80 hover:bg-[#12142d]"
                                : config.theme === "frosted-glass"
                                ? "bg-white/[0.02] border-white/5 text-white/80 hover:bg-white/[0.06]"
                                : "bg-zinc-950/60 border-white/5 text-zinc-300"
                            }`}>
                              <span className={`truncate leading-snug ${t.completed ? "line-through text-zinc-500 opacity-60" : ""}`}>{t.title}</span>
                              <span className={`text-[9px] uppercase font-mono font-bold px-1.5 py-0.5 rounded ml-1 ${
                                t.priority === "High" ? "bg-rose-500/10 text-rose-400" : "bg-zinc-800 text-zinc-500"
                              }`}>{t.priority}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className={`text-[9px] font-mono tracking-wide ${config.theme === "frosted-glass" || config.theme === "crm-cyber-fusion" ? "text-white/30" : "text-zinc-600"}`}>
                        Tasks persist safely in device local storage database
                      </div>
                    </div>

                    {/* Timeline Next Up Widget */}
                    <div className={`border rounded-2xl p-5 backdrop-blur-md flex flex-col justify-between h-[280px] transition-all duration-300 ${
                      config.theme === "crm-cyber-fusion"
                        ? "bg-[#0f1126]/90 border-white/5 shadow-2xl shadow-black/20 text-white/90"
                        : config.theme === "frosted-glass"
                        ? "bg-white/[0.03] border-white/10 shadow-lg shadow-black/10 text-white/90"
                        : "bg-zinc-900/40 border-white/10 text-zinc-100"
                    }`}>
                      <div className="space-y-3">
                        <div className="flex justify-between items-center">
                          <span className={`text-xs font-bold uppercase tracking-wider ${config.theme === "frosted-glass" || config.theme === "crm-cyber-fusion" ? "text-white/80" : "text-white"}`}>Next Scheduled Locks</span>
                          <button onClick={() => setActiveTab("calendar")} className={`text-[10px] font-mono font-bold hover:underline ${config.theme === "crm-cyber-fusion" ? "text-pink-500" : "text-blue-400"}`}>Full calendar &rarr;</button>
                        </div>

                        <div className="space-y-2 overflow-y-auto max-h-[170px]">
                          {events.slice(0, 2).map((ev) => (
                            <div key={ev.id} className={`p-2.5 rounded-xl border text-xs flex flex-col gap-1 transition-all duration-300 ${
                              config.theme === "crm-cyber-fusion"
                                ? "bg-[#070811] border-white/5 text-white/80"
                                : config.theme === "frosted-glass"
                                ? "bg-white/[0.02] border-white/5 text-white/80"
                                : "bg-zinc-950/60 border-white/5 text-zinc-300"
                            }`}>
                              <span className="font-bold text-white shrink-0 truncate">{ev.title}</span>
                              <div className="flex justify-between items-center text-[10px] font-mono text-zinc-500">
                                <span>Time: {ev.startTime}</span>
                                <span className={`uppercase font-bold ${config.theme === "crm-cyber-fusion" ? "text-pink-400" : "text-blue-400"}`}>{ev.category}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className={`text-[9px] font-mono tracking-wide ${config.theme === "frosted-glass" || config.theme === "crm-cyber-fusion" ? "text-white/30" : "text-zinc-600"}`}>
                        Daily schedules mapping aligned with analytics graphs
                      </div>
                    </div>
                  </div>

                  {/* REAL-TIME PROGRESS METRICS HUD */}
                  <div className={`border rounded-3xl p-6 backdrop-blur-md space-y-6 transition-all duration-300 ${
                    config.theme === "crm-cyber-fusion"
                      ? "bg-[#0f1126]/90 border-white/5 shadow-2xl shadow-black/20"
                      : config.theme === "frosted-glass"
                      ? "bg-white/[0.03] border-white/10 shadow-lg shadow-black/10"
                      : "bg-zinc-900/40 border-white/10"
                  }`}>
                    <div>
                      <h2 className={`text-sm font-black uppercase tracking-wider ${
                        config.theme === "minimalist-alabaster" ? "text-zinc-900" : "text-white"
                      }`}>
                        🧬 Real-Time Workspace Metrics & Editing Progress HUD
                      </h2>
                      <p className={`text-[10px] ${
                        config.theme === "minimalist-alabaster" ? "text-zinc-500" : "text-zinc-400"
                      }`}>
                        Continuous real-time telemetry synchronized with your active tasks, calendar schedules, and reminders
                      </p>
                    </div>

                    <ProgressAnalytics
                      tasks={tasks}
                      events={events}
                      reminders={reminders}
                      theme={config.theme}
                      isDashboardPreview={true}
                    />
                  </div>

                  {/* Core Hub panel section rendering */}
                  <ShortcutHub
                    shortcuts={shortcuts}
                    onAddShortcut={(sh) => setShortcuts((prev) => [...prev, { ...sh, id: `${Date.now()}` }])}
                    onToggleFavorite={(id) => setShortcuts((prev) => prev.map((s) => s.id === id ? { ...s, isFavorite: !s.isFavorite } : s))}
                    onDeleteShortcut={(id) => setShortcuts((prev) => prev.filter((s) => s.id !== id))}
                  />
                </div>
              )}

              {/* VIEW: 2. Sprint tasks board */}
              {activeTab === "tasks" && (
                <TaskTracker
                  tasks={tasks}
                  onAddTask={handleAddTask}
                  onToggleComplete={handleToggleComplete}
                  onDeleteTask={(id) => setTasks((prev) => prev.filter((t) => t.id !== id))}
                  aiLoading={aiLoading}
                  onGetAiRecommendations={handleGetAiRecommendations}
                  aiRecommendations={aiRecommendations}
                  aiInsight={aiInsight}
                  focusTip={aiFocusTip}
                />
              )}

              {/* VIEW: 3. Rich text Notes */}
              {activeTab === "notes" && (
                <NotesSystem
                  notes={notes}
                  notebooks={notebooks}
                  onAddNote={(note) => {
                    const newNote: Note = {
                      ...note,
                      id: `note-${Date.now()}`,
                      createdAt: new Date().toISOString(),
                      updatedAt: new Date().toISOString()
                    };
                    setNotes((prev) => [newNote, ...prev]);
                  }}
                  onUpdateNote={(id, updates) => {
                    setNotes((prev) =>
                      prev.map((n) =>
                        n.id === id ? { ...n, ...updates, updatedAt: new Date().toISOString() } : n
                      )
                    );
                  }}
                  onDeleteNote={(id) => setNotes((prev) => prev.filter((n) => n.id !== id))}
                  onAddNotebook={(name, icon) => {
                    setNotebooks((prev) => [...prev, { id: `nb-${Date.now()}`, name, icon }]);
                  }}
                  aiLoading={aiLoading}
                  onSummarizeNote={handleSummarizeNote}
                />
              )}

              {/* VIEW: 4. Calendar events scheduling */}
              {activeTab === "calendar" && (
                <CalendarSchedule
                  events={events}
                  tasks={tasks}
                  onAddEvent={(ev) => setEvents((prev) => [...prev, { ...ev, id: `ev-${Date.now()}` }])}
                  onDeleteEvent={(id) => setEvents((prev) => prev.filter((e) => e.id !== id))}
                  aiLoading={aiLoading}
                  onOptimizeSchedule={handleOptimizeSchedule}
                  aiTimeline={aiTimeline}
                  aiRationale={aiRationale}
                  aiMusicFocus={aiMusicFocus}
                />
              )}

              {/* VIEW: 5. Concentration timers & Reminders */}
              {activeTab === "timers" && (
                <ReminderTimers
                  reminders={reminders}
                  onAddReminder={(rem) => setReminders((prev) => [{ ...rem, id: `rem-${Date.now()}` }, ...prev])}
                  onToggleReminder={(id) => setReminders((prev) => prev.map((r) => r.id === id ? { ...r, completed: !r.completed } : r))}
                  onDeleteReminder={(id) => setReminders((prev) => prev.filter((r) => r.id !== id))}
                  activeFocusMode={activeFocusMode}
                  onToggleFocusMode={setActiveFocusMode}
                />
              )}

              {/* VIEW: 6. Full visual analytics progress progress */}
              {activeTab === "analytics" && (
                <ProgressAnalytics
                  tasks={tasks}
                  events={events}
                  reminders={reminders}
                  theme={config.theme}
                />
              )}

              {/* VIEW: 7. Shortcuts full deck */}
              {activeTab === "shortcuts" && (
                <ShortcutHub
                  shortcuts={shortcuts}
                  onAddShortcut={(sh) => setShortcuts((prev) => [...prev, { ...sh, id: `${Date.now()}` }])}
                  onToggleFavorite={(id) => setShortcuts((prev) => prev.map((s) => s.id === id ? { ...s, isFavorite: !s.isFavorite } : s))}
                  onDeleteShortcut={(id) => setShortcuts((prev) => prev.filter((s) => s.id !== id))}
                />
              )}
 
               {/* VIEW: 8. Workspace Custom settings */}
              {activeTab === "settings" && (
                <div className={`border rounded-2xl p-6 backdrop-blur-xl space-y-6 max-w-2xl animate-in fade-in slide-in-from-bottom-2 duration-300 transition-all duration-300 ${
                  config.theme === "frosted-glass"
                    ? "bg-white/[0.03] border-white/10 shadow-xl shadow-black/20"
                    : "bg-zinc-900/40 border-white/10"
                }`}>
                  <div>
                    <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
                      <Sliders className={`w-5 h-5 ${config.theme === "frosted-glass" ? "text-blue-400" : "text-indigo-400"}`} />
                      <span>Workspace Customization Control</span>
                    </h2>
                    <p className={`text-xs ${config.theme === "frosted-glass" ? "text-white/50" : "text-zinc-400"}`}>Configure theme profiles, usernames, and daily hours targets parameters</p>
                  </div>

                  <div className="space-y-4">
                    {/* Multi-theme Presets selections */}
                    <div className="space-y-2">
                      <label className={`block text-xs font-mono uppercase ${config.theme === "frosted-glass" || config.theme === "crm-cyber-fusion" ? "text-white/40" : "text-zinc-400"}`}>Cinematic Color Profiles</label>
                      <div className="grid grid-cols-2 md:grid-cols-6 gap-2.5">
                        {[
                          { id: "crm-cyber-fusion", label: "🧬 Cyber Fusion", desc: "Premium CRM" },
                          { id: "frosted-glass", label: "✨ Frosted Glass", desc: "Ice Light" },
                          { id: "cosmic-dark", label: "🪐 Cosmic Dark", desc: "Sleek Carbon" },
                          { id: "neon-cyberpunk", label: "👾 Cyber Magenta", desc: "Synthwave" },
                          { id: "warm-terracotta", label: "🏺 Terracotta", desc: "Warm Clay" },
                          { id: "minimalist-alabaster", label: "⛰️ Alabaster", desc: "Light Steel" }
                        ].map((thm) => (
                          <button
                            key={thm.id}
                            onClick={() => setConfig({ ...config, theme: thm.id as any })}
                            className={`p-2.5 rounded-xl border text-left flex flex-col gap-0.5 transition-all duration-350 cursor-pointer ${
                              config.theme === thm.id 
                                ? config.theme === "frosted-glass" || config.theme === "crm-cyber-fusion"
                                  ? "bg-white/10 border-pink-500 shadow shadow-pink-500/10 text-white font-bold"
                                  : "bg-white/10 border-indigo-500 shadow shadow-indigo-500/10 text-white font-bold" 
                                : config.theme === "frosted-glass" || config.theme === "crm-cyber-fusion"
                                ? "bg-white/[0.02] border-white/5 text-white/50 hover:text-white"
                                : "bg-transparent border-white/5 text-zinc-400 hover:text-white"
                            }`}
                          >
                            <span className="text-xs font-bold block truncate">{thm.label}</span>
                            <span className="text-[10px] text-zinc-500 block leading-tight truncate">{thm.desc}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Username and Brand Input Settings */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-3">
                      <div>
                        <label className={`block text-xs font-mono uppercase mb-1 ${config.theme === "frosted-glass" ? "text-white/40" : "text-zinc-400"}`}>User Profile Identity</label>
                        <input
                          type="text"
                          className={`w-full px-3 py-2 text-xs border rounded-lg outline-none font-bold transition-all duration-300 ${
                            config.theme === "frosted-glass"
                              ? "bg-white/5 border-white/10 text-white focus:border-blue-500"
                              : "bg-zinc-950 border-white/10 text-white focus:border-indigo-500"
                          }`}
                          value={config.username}
                          onChange={(e) => setConfig({ ...config, username: e.target.value })}
                        />
                      </div>

                      <div>
                        <label className={`block text-xs font-mono uppercase mb-1 ${config.theme === "frosted-glass" ? "text-white/40" : "text-zinc-400"}`}>Workspace branding title</label>
                        <input
                          type="text"
                          className={`w-full px-3 py-2 text-xs border rounded-lg outline-none font-bold transition-all duration-300 ${
                            config.theme === "frosted-glass"
                              ? "bg-white/5 border-white/10 text-white focus:border-blue-500"
                              : "bg-zinc-950 border-white/10 text-white focus:border-indigo-500"
                          }`}
                          value={config.workspaceName || ""}
                          onChange={(e) => setConfig({ ...config, workspaceName: e.target.value })}
                          placeholder="e.g. Personal Dashboard"
                        />
                      </div>

                      <div>
                        <label className={`block text-xs font-mono uppercase mb-1 ${config.theme === "frosted-glass" ? "text-white/40" : "text-zinc-400"}`}>Video Edit hours metrics Goal</label>
                        <input
                          type="number"
                          className={`w-full px-3 py-2 text-xs border rounded-lg outline-none transition-all duration-300 ${
                            config.theme === "frosted-glass"
                              ? "bg-white/5 border-white/10 text-white focus:border-blue-500"
                              : "bg-zinc-950 border-white/10 text-white focus:border-indigo-500"
                          }`}
                          value={config.editingTargetHours}
                          onChange={(e) => setConfig({ ...config, editingTargetHours: Number(e.target.value) })}
                        />
                      </div>

                      <div>
                        <label className={`block text-xs font-mono uppercase mb-1 ${config.theme === "frosted-glass" ? "text-white/40" : "text-zinc-400"}`}>Academic Study target hours</label>
                        <input
                          type="number"
                          className={`w-full px-3 py-2 text-xs border rounded-lg outline-none transition-all duration-300 ${
                            config.theme === "frosted-glass"
                              ? "bg-white/5 border-white/10 text-white focus:border-blue-500"
                              : "bg-zinc-950 border-white/10 text-white focus:border-indigo-500"
                          }`}
                          value={config.studyTargetHours}
                          onChange={(e) => setConfig({ ...config, studyTargetHours: Number(e.target.value) })}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Backup / Restore controls */}
                  <div className="border-t border-white/5 pt-5 space-y-3">
                    <span className="text-xs font-mono uppercase text-zinc-400 block font-bold">Database Backup & Recovery Control</span>
                    <p className="text-[10px] text-zinc-500 leading-normal">
                      Instantly archive your complete settings, checklists, summaries, notebook contents, and shortcuts into a raw JSON record data segment. Download, migrate, or fetch logs safely.
                    </p>

                    <div className="flex gap-2 text-xs font-semibold">
                      <button
                        onClick={() => {
                          const state = { tasks, notes, notebooks, events, reminders, shortcuts, config };
                          const jsonStr = JSON.stringify(state, null, 2);
                          const blob = new Blob([jsonStr], { type: "application/json" });
                          const url = URL.createObjectURL(blob);
                          const link = document.createElement("a");
                          link.href = url;
                          link.download = `AetherOS_Dashboard_Backup_${new Date().toISOString().split("T")[0]}.json`;
                          link.click();
                        }}
                        className="p-2.5 px-4 bg-zinc-950 border border-white/10 hover:border-white/20 text-zinc-300 hover:text-white rounded-xl transition font-mono text-[11px]"
                      >
                        📤 Export Backup File (.json)
                      </button>

                      <label className="p-2.5 px-4 bg-zinc-950 border border-white/10 hover:border-white/20 text-zinc-300 hover:text-white rounded-xl transition cursor-pointer font-mono text-[11px]">
                        📥 Import Backup File (.json)
                        <input
                          type="file"
                          accept=".json"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;

                            const reader = new FileReader();
                            reader.onload = (event) => {
                              try {
                                const parsed = JSON.parse(event.target?.result as string);
                                if (parsed.tasks) setTasks(parsed.tasks);
                                if (parsed.notes) setNotes(parsed.notes);
                                if (parsed.notebooks) setNotebooks(parsed.notebooks);
                                if (parsed.events) setEvents(parsed.events);
                                if (parsed.reminders) setReminders(parsed.reminders);
                                if (parsed.shortcuts) setShortcuts(parsed.shortcuts);
                                if (parsed.config) setConfig(parsed.config);
                                alert("Database log metrics restored successfully!");
                              } catch (err) {
                                alert("Error parsing database JSON record.");
                              }
                            };
                            reader.readAsText(file);
                          }}
                        />
                      </label>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Micro details bar */}
            <div className={`p-4 border-t border-white/5 text-[10px] text-zinc-600 font-mono text-center flex justify-between px-6 ${
              config.theme === "minimalist-alabaster" ? "bg-white text-zinc-400 border-zinc-200" : ""
            }`}>
              <span>ÆTHER PERSONAL OS KERNEL v4.1.2_ACTIVE</span>
              <span>UTM CLOCK: 2026-05-21 08:48:52Z</span>
            </div>
          </div>
        </div>
      )}

      {/* Global Interactive Overlays */}
      
      {/* Search Spotlights */}
      <GlobalSearch
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
        tasks={tasks}
        notes={notes}
        events={events}
        reminders={reminders}
        onSelectAction={handleGlobalSearchAction}
      />

      {/* Print PDF Review Overlays */}
      <PrintPDFReport
        isOpen={printOpen}
        onClose={() => setPrintOpen(false)}
        tasks={tasks}
        notes={notes}
        events={events}
        reminders={reminders}
        config={config}
      />
    </div>
  );
}
