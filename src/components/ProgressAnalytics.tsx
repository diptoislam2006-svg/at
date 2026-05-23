import React, { useState } from "react";
import { Sparkles, Calendar, TrendingUp, Award, Clock, ArrowDownRight, ArrowUpRight, ChevronLeft, ChevronRight, Sliders, Palette, Eye, Settings, Activity } from "lucide-react";
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  BarChart, 
  Bar 
} from "recharts";
import { Task, CalendarEvent, Reminder } from "../types";

interface ProgressAnalyticsProps {
  tasks: Task[];
  events?: CalendarEvent[];
  reminders?: Reminder[];
  theme?: string;
  isDashboardPreview?: boolean;
}

export function ProgressAnalytics({ tasks, events = [], reminders = [], theme, isDashboardPreview = false }: ProgressAnalyticsProps) {
  // Calendar month state
  const [calendarDate, setCalendarDate] = useState(() => new Date(2026, 4, 22)); // May 22, 2026 as standard base

  const handlePrevMonth = () => {
    setCalendarDate(prev => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCalendarDate(prev => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
  };

  const calYear = calendarDate.getFullYear();
  const calMonth = calendarDate.getMonth();

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  const firstDay = new Date(calYear, calMonth, 1);
  const startDayOfWeek = firstDay.getDay(); // 0 is Sunday, 1 is Monday ...

  const totalDays = new Date(calYear, calMonth + 1, 0).getDate();
  const prevMonthTotalDays = new Date(calYear, calMonth, 0).getDate();

  interface CalendarDayCell {
    dayNumber: number;
    dateStr: string;
    isCurrentMonth: boolean;
  }

  const cells: CalendarDayCell[] = [];

  // Previous month fill
  for (let i = startDayOfWeek - 1; i >= 0; i--) {
    const dNum = prevMonthTotalDays - i;
    const targetDate = new Date(calYear, calMonth - 1, dNum);
    const mStr = String(targetDate.getMonth() + 1).padStart(2, "0");
    const dStr = String(targetDate.getDate()).padStart(2, "0");
    cells.push({
      dayNumber: dNum,
      dateStr: `${targetDate.getFullYear()}-${mStr}-${dStr}`,
      isCurrentMonth: false
    });
  }

  // Current month
  for (let i = 1; i <= totalDays; i++) {
    const mStr = String(calMonth + 1).padStart(2, "0");
    const dStr = String(i).padStart(2, "0");
    cells.push({
      dayNumber: i,
      dateStr: `${calYear}-${mStr}-${dStr}`,
      isCurrentMonth: true
    });
  }

  // Next month fill
  const totalGridCells = cells.length > 35 ? 42 : 35;
  let nextMonthDay = 1;
  while (cells.length < totalGridCells) {
    const targetDate = new Date(calYear, calMonth + 1, nextMonthDay);
    const mStr = String(targetDate.getMonth() + 1).padStart(2, "0");
    const dStr = String(targetDate.getDate()).padStart(2, "0");
    cells.push({
      dayNumber: nextMonthDay,
      dateStr: `${targetDate.getFullYear()}-${mStr}-${dStr}`,
      isCurrentMonth: false
    });
    nextMonthDay++;
  }

  // Theme Helper Functions
  // Chart Customization State
  const [chartColorMode, setChartColorMode] = useState<"cyber" | "neon" | "emerald" | "sunset" | "monochrome">("cyber");
  const [gridStyle, setGridStyle] = useState<"dashed" | "solid" | "none">("dashed");
  const [lineThickness, setLineThickness] = useState<number>(3);
  const [taskWeightFallback, setTaskWeightFallback] = useState<number>(15);
  const [priorityFilter, setPriorityFilter] = useState<"All" | "High" | "Medium" | "Low">("All");
  const [barWidth, setBarWidth] = useState<number>(22);

  // Graph Value Precision Overrides State
  const [customValueActive, setCustomValueActive] = useState<boolean>(true);
  const [editingMultiplier, setEditingMultiplier] = useState<number>(1.2);
  const [studyMultiplier, setStudyMultiplier] = useState<number>(1.0);
  const [youtubeMultiplier, setYoutubeMultiplier] = useState<number>(0.8);
  const [personalMultiplier, setPersonalMultiplier] = useState<number>(1.1);
  const [businessMultiplier, setBusinessMultiplier] = useState<number>(1.0);
  const [workloadMultiplier, setWorkloadMultiplier] = useState<number>(1.1);

  // New Action Resolution Overrides
  const [customResolutionActive, setCustomResolutionActive] = useState<boolean>(false);
  const [customResolutionRate, setCustomResolutionRate] = useState<number>(75); // percent
  const [customTotalTasks, setCustomTotalTasks] = useState<number>(12);

  // Local card customizer views
  const [showCard1Customizer, setShowCard1Customizer] = useState<boolean>(false);
  const [showCard2Customizer, setShowCard2Customizer] = useState<boolean>(false);
  const [showCard3Customizer, setShowCard3Customizer] = useState<boolean>(false);

  // Weekday manual offsets
  const [monOffset, setMonOffset] = useState<number>(0);
  const [tueOffset, setTueOffset] = useState<number>(0.5);
  const [wedOffset, setWedOffset] = useState<number>(1.2);
  const [thuOffset, setThuOffset] = useState<number>(0);
  const [friOffset, setFriOffset] = useState<number>(1.5);
  const [satOffset, setSatOffset] = useState<number>(0.5);
  const [sunOffset, setSunOffset] = useState<number>(-0.4);

  const getPaletteColors = () => {
    switch (chartColorMode) {
      case "neon":
        return {
          line1: "#f43f5e",
          line2: "#fb923c",
          pie: ["#f43f5e", "#fda4af", "#ec4899", "#f59e0b", "#e11d48"],
          gradientStart: "#f43f5e",
          gradientEnd: "#9f1239"
        };
      case "emerald":
        return {
          line1: "#10b981",
          line2: "#06b6d4",
          pie: ["#10b981", "#34d399", "#059669", "#06b6d4", "#6ee7b7"],
          gradientStart: "#10b981",
          gradientEnd: "#064e3b"
        };
      case "sunset":
        return {
          line1: "#f97316",
          line2: "#eab308",
          pie: ["#f97316", "#fb923c", "#facc15", "#eab308", "#fdba74"],
          gradientStart: "#f97316",
          gradientEnd: "#7c2d12"
        };
      case "monochrome":
        return {
          line1: theme === "minimalist-alabaster" ? "#18181b" : "#fafafa",
          line2: theme === "minimalist-alabaster" ? "#71717a" : "#71717a",
          pie: theme === "minimalist-alabaster" 
            ? ["#18181b", "#3f3f46", "#71717a", "#a1a1aa", "#d4d4d8"]
            : ["#ffffff", "#e4e4e7", "#a1a1aa", "#52525b", "#27272a"],
          gradientStart: theme === "minimalist-alabaster" ? "#71717a" : "#e4e4e7",
          gradientEnd: theme === "minimalist-alabaster" ? "#18181b" : "#18181b"
        };
      case "cyber":
      default:
        return {
          line1: "#06b6d4",
          line2: "#a855f7",
          pie: ["#06b6d4", "#a855f7", "#ec4899", "#3b82f6", "#10b981"],
          gradientStart: "#0bdcf5",
          gradientEnd: "#a855f7"
        };
    }
  };

  const palette = getPaletteColors();

  const getCardBg = () => {
    switch (theme) {
      case "minimalist-alabaster":
        return "bg-white border border-zinc-200 text-zinc-900";
      case "frosted-glass":
        return "bg-white/[0.03] border border-white/10 backdrop-blur-xl shadow-xl shadow-black/15";
      case "crm-cyber-fusion":
        return "bg-[#0f1126]/90 border border-white/5 shadow-2xl shadow-black/40";
      default:
        return "bg-zinc-900/40 border border-white/10 backdrop-blur-xl";
    }
  };

  const getTextColor = (isMuted?: boolean) => {
    if (theme === "minimalist-alabaster") {
      return isMuted ? "text-zinc-500" : "text-zinc-900 font-sans";
    }
    if (theme === "crm-cyber-fusion") {
      return isMuted ? "text-[#8a8baf]" : "text-white font-sans";
    }
    return isMuted ? "text-zinc-500" : "text-white font-sans";
  };

  const getGridColor = () => {
    if (theme === "minimalist-alabaster") return "#e4e4e7";
    if (theme === "crm-cyber-fusion") return "#1e1e38";
    return "#27272a";
  };

  // Helper to calculate minutes between HH:MM strings
  const getDurationHours = (start: string, end: string): number => {
    try {
      const [sh, sm] = start.split(":").map(Number);
      const [eh, em] = end.split(":").map(Number);
      if (isNaN(sh) || isNaN(sm) || isNaN(eh) || isNaN(em)) return 0;
      const diffMin = (eh * 60 + em) - (sh * 60 + sm);
      return Math.max(0, Math.round((diffMin / 60) * 10) / 10);
    } catch {
      return 0;
    }
  };

  // Weekly workflow analytics dataset dynamically generated from calendar events
  const daysOfWeek = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  
  const lineChartData = daysOfWeek.map((dayName) => {
    return {
      name: dayName,
      YouTube: 0.5, // Base values
      Study: 1.0,
      Editing: 1.0,
    };
  });

  // Aggregate event hours to weekdays
  if (events && events.length > 0) {
    events.forEach(ev => {
      const evDate = new Date(ev.date);
      if (!isNaN(evDate.getTime())) {
        const dayIdx = evDate.getDay(); // 0 is Sunday, 1 is Monday ... 6 is Saturday
        const daysMapping = [6, 0, 1, 2, 3, 4, 5]; // Sunday -> 6, Monday -> 0 ...
        const lineChartIdx = daysMapping[dayIdx];
        
        const hours = getDurationHours(ev.startTime, ev.endTime);
        const cat = ev.category;
        
        if (lineChartData[lineChartIdx]) {
          if (cat === "Study") {
            lineChartData[lineChartIdx].Study += hours;
          } else if (cat === "Editing") {
            lineChartData[lineChartIdx].Editing += hours;
          } else if (cat === "Shoot" || cat === "Meeting") {
            lineChartData[lineChartIdx].YouTube += hours;
          }
        }
      }
    });
  }

  // Completed metrics
  const filteredTasks = priorityFilter === "All" ? tasks : tasks.filter(t => t.priority === priorityFilter);
  const completedCount = filteredTasks.filter((t) => t.completed).length;
  const totalCount = filteredTasks.length;

  const finalTotalCount = customValueActive && customResolutionActive 
    ? customTotalTasks 
    : totalCount;

  const finalCompletedCount = customValueActive && customResolutionActive 
    ? Math.round(finalTotalCount * (customResolutionRate / 100)) 
    : completedCount;

  const completionPercentage = finalTotalCount > 0 ? Math.round((finalCompletedCount / finalTotalCount) * 100) : 0;

  // Pie chart counts computed dynamically from tasks map
  const categoriesList = ["Editing", "Study", "YouTube", "Personal", "Business"];
  const pieColors = palette.pie;
  
  const categoryChartData = categoriesList.map((cat) => {
    const count = filteredTasks.filter((t) => t.category === cat).length;
    return { name: cat, value: count > 0 ? count : 1 }; // subtle fallback of 1 for visual layout structure
  });

  const finalCategoryChartData = categoryChartData.map((item) => {
    if (!customValueActive) return item;
    let val = item.value;
    if (item.name === "Editing") val = Math.max(1, Math.round(val * editingMultiplier));
    if (item.name === "Study") val = Math.max(1, Math.round(val * studyMultiplier));
    if (item.name === "YouTube") val = Math.max(1, Math.round(val * youtubeMultiplier));
    if (item.name === "Personal") val = Math.max(1, Math.round(val * personalMultiplier));
    if (item.name === "Business") val = Math.max(1, Math.round(val * businessMultiplier));
    return { ...item, value: val };
  });

  const finalCategoryVolume = finalCategoryChartData.reduce((acc, curr) => acc + curr.value, 0);

  // Week Day workload weight calculated dynamically from sprints
  const weekdayData = daysOfWeek.map(dayName => ({ name: dayName, value: 0 }));
  
  if (filteredTasks && filteredTasks.length > 0) {
    filteredTasks.forEach(task => {
      if (task.dueDate) {
        const d = new Date(task.dueDate);
        if (!isNaN(d.getTime())) {
          const dayIdx = d.getDay();
          const daysMapping = [6, 0, 1, 2, 3, 4, 5]; // Sunday -> 6, Monday -> 0...
          const targetIdx = daysMapping[dayIdx];
          if (weekdayData[targetIdx]) {
            weekdayData[targetIdx].value += task.estimatedMin > 0 ? Math.round(task.estimatedMin) : taskWeightFallback;
          }
        }
      } else {
        const rnd = Math.floor(Math.random() * 7);
        weekdayData[rnd].value += taskWeightFallback;
      }
    });
  } else {
    // Proportional mock baseline in case there are no tasks yet
    weekdayData[0].value = 25;
    weekdayData[1].value = 40;
    weekdayData[2].value = 65;
    weekdayData[3].value = 35;
    weekdayData[4].value = 75;
    weekdayData[5].value = 50;
    weekdayData[6].value = 20;
  }

  // Daily Work Hours Heatmap Matrix: 35 blocks from real occurrences
  const heatmapData = Array.from({ length: 35 }).map((_, index) => {
    const d = new Date();
    d.setDate(d.getDate() - (34 - index));
    const dateStr = d.toISOString().split("T")[0]; // YYYY-MM-DD
    
    const dayEvents = (events || []).filter(ev => ev.date === dateStr);
    let intensity = dayEvents.length;
    
    const dayCompletedTasks = tasks.filter(t => t.completed && t.completedAt && t.completedAt.startsWith(dateStr));
    intensity += dayCompletedTasks.length;
    
    return Math.min(4, intensity);
  });

  // Map dayOffsets mapping for custom value adjustments
  const dayOffsetMap: Record<string, number> = {
    Mon: monOffset,
    Tue: tueOffset,
    Wed: wedOffset,
    Thu: thuOffset,
    Fri: friOffset,
    Sat: satOffset,
    Sun: sunOffset,
  };

  const finalLineChartData = lineChartData.map((day) => {
    if (!customValueActive) return day;
    const offset = dayOffsetMap[day.name] || 0;
    return {
      ...day,
      Editing: Math.max(0, parseFloat(((day.Editing * editingMultiplier) + offset).toFixed(1))),
      Study: Math.max(0, parseFloat(((day.Study * studyMultiplier) + offset).toFixed(1))),
      YouTube: Math.max(0, parseFloat(((day.YouTube * youtubeMultiplier) + offset).toFixed(1))),
    };
  });

  const finalWeekdayData = weekdayData.map((day) => {
    if (!customValueActive) return day;
    const offset = dayOffsetMap[day.name] || 0;
    return {
      ...day,
      value: Math.max(0, Math.round((day.value * workloadMultiplier) + (offset * 12))),
    };
  });

  const getHeatmapColor = (intensity: number) => {
    switch (intensity) {
      case 0: return "bg-zinc-950/40 border-white/5";
      case 1: 
        return theme === "crm-cyber-fusion" ? "bg-[#181335] border-purple-500/10" : "bg-indigo-950 border-indigo-900/40 opacity-50";
      case 2: 
        return theme === "crm-cyber-fusion" ? "bg-[#25154d] border-purple-500/20" : "bg-indigo-900 border-indigo-700/40 opacity-70";
      case 3: 
        return theme === "crm-cyber-fusion" ? "bg-[#581c87] border-purple-500/30" : "bg-indigo-600 border-indigo-500/40 opacity-90";
      case 4: 
        return theme === "crm-cyber-fusion" ? "bg-[#a21caf] border-fuchsia-500/50 shadow shadow-fuchsia-500/20" : "bg-indigo-400 border-indigo-300 shadow shadow-indigo-500/10";
      default: return "bg-zinc-950/40";
    }
  };

  return (
    <div className="space-y-6" id="analytics-progress">
      
      {/* CHART CUSTOMIZATION DECK */}
      {!isDashboardPreview && (
        <div className={`p-5 rounded-3xl ${getCardBg()} transition-all duration-300`}>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/5 pb-4 mb-5">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-indigo-500/10 rounded-xl text-indigo-400">
                <Sliders className="w-5 h-5 animate-pulse" />
              </div>
              <div>
                <h3 className={`text-sm font-black uppercase tracking-wider ${getTextColor()}`}>
                  High-Fidelity Chart Customizer Deck
                </h3>
                <p className={`text-[10px] ${getTextColor(true)}`}>
                  Tailor telemetry styles, colors, filters, and fallback weights in real-time
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5 self-start md:self-auto text-[9px] font-mono text-zinc-400 bg-zinc-950/40 px-2 py-1 rounded-xl border border-white/5">
              <Activity className="w-3.5 h-3.5 text-emerald-400" />
              <span>REAL-TIME GRAPHICS RENDERING ACTIVE</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-5">
            {/* 1. Theme Palette Selector */}
            <div className="space-y-2">
              <label className={`text-[10px] font-black uppercase tracking-wider block ${getTextColor(true)} flex items-center gap-1.5`}>
                <Palette className="w-3.5 h-3.5 text-indigo-400" /> Color Palette
              </label>
              <div className="grid grid-cols-2 gap-1.5 text-[10px]">
                {[
                  { id: "cyber" as const, label: "Cyber Punk" },
                  { id: "neon" as const, label: "Rose Neon" },
                  { id: "emerald" as const, label: "Emerald" },
                  { id: "sunset" as const, label: "Sunset" },
                  { id: "monochrome" as const, label: "Monotech" }
                ].map((pal) => (
                  <button
                    key={pal.id}
                    onClick={() => setChartColorMode(pal.id)}
                    className={`py-1.5 px-2 rounded-xl border font-medium transition active:scale-95 text-left ${
                      chartColorMode === pal.id 
                        ? "bg-indigo-600/20 border-indigo-500 text-indigo-200"
                        : "bg-zinc-950/20 border-white/5 text-zinc-400 hover:text-white"
                    }`}
                  >
                    {pal.label}
                  </button>
                ))}
              </div>
            </div>

            {/* 2. Grid Style Selector */}
            <div className="space-y-2">
              <label className={`text-[10px] font-black uppercase tracking-wider block ${getTextColor(true)} flex items-center gap-1.5`}>
                <Eye className="w-3.5 h-3.5 text-indigo-400" /> Grid Overlay
              </label>
              <div className="flex gap-1.5 text-[10px]">
                {[
                  { id: "dashed" as const, label: "Dashed" },
                  { id: "solid" as const, label: "Solid" },
                  { id: "none" as const, label: "Hidden" }
                ].map((style) => (
                  <button
                    key={style.id}
                    onClick={() => setGridStyle(style.id)}
                    className={`flex-1 py-1.5 px-2 rounded-xl border font-medium transition active:scale-95 text-center ${
                      gridStyle === style.id 
                        ? "bg-indigo-600/20 border-indigo-500 text-indigo-200"
                        : "bg-zinc-950/20 border-white/5 text-zinc-400 hover:text-white"
                    }`}
                  >
                    {style.label}
                  </button>
                ))}
              </div>
            </div>

            {/* 3. Task Priority Filter */}
            <div className="space-y-2">
              <label className={`text-[10px] font-black uppercase tracking-wider block ${getTextColor(true)} flex items-center gap-1.5`}>
                <TrendingUp className="w-3.5 h-3.5 text-indigo-400" /> Scope Filter
              </label>
              <div className="grid grid-cols-2 gap-1.5 text-[10px]">
                {[
                  { id: "All" as const, label: "All Tasks" },
                  { id: "High" as const, label: "High Only" },
                  { id: "Medium" as const, label: "Medium" },
                  { id: "Low" as const, label: "Low Only" }
                ].map((prio) => (
                  <button
                    key={prio.id}
                    onClick={() => setPriorityFilter(prio.id)}
                    className={`py-1.5 px-2 rounded-xl border font-medium transition active:scale-95 text-left ${
                      priorityFilter === prio.id 
                        ? "bg-indigo-600/20 border-indigo-500 text-indigo-200"
                        : "bg-zinc-950/20 border-white/5 text-zinc-400 hover:text-white"
                    }`}
                  >
                    {prio.label}
                  </button>
                ))}
              </div>
            </div>

            {/* 4. Line Thickness Setting */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className={`text-[10px] font-black uppercase tracking-wider block ${getTextColor(true)}`}>
                  Line Weight
                </label>
                <span className="text-[9px] font-mono text-zinc-300 bg-zinc-950/40 border border-white/5 px-1 py-0.5 rounded leading-none">{lineThickness}px</span>
              </div>
              <div className="pt-2">
                <input
                  type="range"
                  min="1"
                  max="6"
                  step="1"
                  value={lineThickness}
                  onChange={(e) => setLineThickness(Number(e.target.value))}
                  className="w-full accent-indigo-500 h-1 bg-zinc-950/65 rounded-lg cursor-pointer"
                />
                <div className="flex justify-between text-[8px] font-mono text-zinc-500 pt-1">
                  <span>1px</span>
                  <span>6px</span>
                </div>
              </div>
            </div>

            {/* 5. Bar Diameter Size */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className={`text-[10px] font-black uppercase tracking-wider block ${getTextColor(true)}`}>
                  Bar Diameter
                </label>
                <span className="text-[9px] font-mono text-zinc-300 bg-zinc-950/40 border border-white/5 px-1 py-0.5 rounded leading-none">{barWidth}px</span>
              </div>
              <div className="pt-2">
                <input
                  type="range"
                  min="10"
                  max="40"
                  step="2"
                  value={barWidth}
                  onChange={(e) => setBarWidth(Number(e.target.value))}
                  className="w-full accent-indigo-500 h-1 bg-zinc-950/65 rounded-lg cursor-pointer"
                />
                <div className="flex justify-between text-[8px] font-mono text-zinc-500 pt-1">
                  <span>10px</span>
                  <span>40px</span>
                </div>
              </div>
            </div>

            {/* 6. Estimation Fallback minutes */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className={`text-[10px] font-black uppercase tracking-wider block ${getTextColor(true)}`}>
                  Time Fallback
                </label>
                <span className="text-[9px] font-mono text-zinc-300 bg-zinc-950/40 border border-white/5 px-1 py-0.5 rounded leading-none">{taskWeightFallback}m</span>
              </div>
              <div className="pt-2">
                <input
                  type="range"
                  min="5"
                  max="120"
                  step="5"
                  value={taskWeightFallback}
                  onChange={(e) => setTaskWeightFallback(Number(e.target.value))}
                  className="w-full accent-indigo-500 h-1 bg-zinc-950/65 rounded-lg cursor-pointer"
                />
                <div className="flex justify-between text-[8px] font-mono text-zinc-500 pt-1">
                  <span>5m</span>
                  <span>120m</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* GRAPH DATA VALUE MATRIX OVERRIDE */}
      {!isDashboardPreview && (
        <div className={`p-5 rounded-3xl ${getCardBg()} transition-all duration-300`}>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/5 pb-4 mb-5">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-pink-500/10 rounded-xl text-pink-400">
              <Sliders className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h3 className={`text-sm font-black uppercase tracking-wider ${getTextColor()}`}>
                Graph Data Value Matrix Override
              </h3>
              <p className={`text-[10px] ${getTextColor(true)}`}>
                Sculpt category ratios, daily workloads, and action resolution loops with real-time accuracy
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-start">
            <button
              onClick={() => {
                setEditingMultiplier(1.0);
                setStudyMultiplier(1.0);
                setYoutubeMultiplier(1.0);
                setPersonalMultiplier(1.0);
                setBusinessMultiplier(1.0);
                setWorkloadMultiplier(1.0);
                setMonOffset(0);
                setTueOffset(0);
                setWedOffset(0);
                setThuOffset(0);
                setFriOffset(0);
                setSatOffset(0);
                setSunOffset(0);
                setCustomResolutionActive(false);
                setCustomResolutionRate(75);
                setCustomTotalTasks(12);
              }}
              className="px-2.5 py-1 text-[10px] font-mono font-bold uppercase rounded-lg border border-white/5 bg-zinc-950/40 text-zinc-400 hover:text-white transition active:scale-95"
            >
              Reset to Defaults
            </button>
            <div className="flex items-center gap-2 bg-zinc-950/60 px-3 py-1.5 rounded-xl border border-white/5 text-xs">
              <span className={`w-1.5 h-1.5 rounded-full ${customValueActive ? 'bg-emerald-400 shadow shadow-emerald-400/50 animate-pulse' : 'bg-zinc-600'}`} />
              <label htmlFor="customValueActiveToggle" className="text-[10px] font-mono text-zinc-300 select-none cursor-pointer uppercase">Overrides Active</label>
              <input
                id="customValueActiveToggle"
                type="checkbox"
                checked={customValueActive}
                onChange={(e) => setCustomValueActive(e.target.checked)}
                className="ml-1 w-3.5 h-3.5 accent-emerald-500 rounded cursor-pointer"
              />
            </div>
          </div>
        </div>

        {customValueActive ? (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Left Column: Category Share Multipliers */}
              <div className="lg:col-span-4 space-y-3.5 border-r border-white/5 pr-0 lg:pr-6">
                <div className="flex items-center gap-1.5 text-xs font-mono font-bold uppercase tracking-wider text-zinc-300">
                  <span className="w-1 h-3 bg-pink-500 rounded-sm" /> Category Multipliers
                </div>
                
                {/* Editing Multiplier */}
                <div className="space-y-1 bg-zinc-950/20 p-2 rounded-xl border border-white/5">
                  <div className="flex justify-between text-[10px]">
                    <span className="text-zinc-400 font-medium font-mono">Video Editing Mul</span>
                    <span className="font-mono text-pink-400 font-bold">{editingMultiplier.toFixed(1)}x</span>
                  </div>
                  <input
                    type="range"
                    min="0.2"
                    max="3.0"
                    step="0.1"
                    value={editingMultiplier}
                    onChange={(e) => setEditingMultiplier(Number(e.target.value))}
                    className="w-full accent-pink-500 h-1 bg-zinc-950/60 rounded-lg cursor-pointer"
                  />
                </div>

                {/* Study Multiplier */}
                <div className="space-y-1 bg-zinc-950/20 p-2 rounded-xl border border-white/5">
                  <div className="flex justify-between text-[10px]">
                    <span className="text-zinc-400 font-medium font-mono">Study Sessions Mul</span>
                    <span className="font-mono text-amber-400 font-bold">{studyMultiplier.toFixed(1)}x</span>
                  </div>
                  <input
                    type="range"
                    min="0.2"
                    max="3.0"
                    step="0.1"
                    value={studyMultiplier}
                    onChange={(e) => setStudyMultiplier(Number(e.target.value))}
                    className="w-full accent-amber-500 h-1 bg-zinc-950/60 rounded-lg cursor-pointer"
                  />
                </div>

                {/* YouTube Multiplier */}
                <div className="space-y-1 bg-zinc-950/20 p-2 rounded-xl border border-white/5">
                  <div className="flex justify-between text-[10px]">
                    <span className="text-zinc-400 font-medium font-mono">YouTube / Shoot Mul</span>
                    <span className="font-mono text-cyan-400 font-bold">{youtubeMultiplier.toFixed(1)}x</span>
                  </div>
                  <input
                    type="range"
                    min="0.2"
                    max="3.0"
                    step="0.1"
                    value={youtubeMultiplier}
                    onChange={(e) => setYoutubeMultiplier(Number(e.target.value))}
                    className="w-full accent-cyan-500 h-1 bg-zinc-950/60 rounded-lg cursor-pointer"
                  />
                </div>

                {/* Personal Multiplier */}
                <div className="space-y-1 bg-zinc-950/20 p-2 rounded-xl border border-white/5">
                  <div className="flex justify-between text-[10px]">
                    <span className="text-zinc-400 font-medium font-mono">Personal Tasks Mul</span>
                    <span className="font-mono text-fuchsia-400 font-bold">{personalMultiplier.toFixed(1)}x</span>
                  </div>
                  <input
                    type="range"
                    min="0.2"
                    max="3.0"
                    step="0.1"
                    value={personalMultiplier}
                    onChange={(e) => setPersonalMultiplier(Number(e.target.value))}
                    className="w-full accent-fuchsia-500 h-1 bg-zinc-950/60 rounded-lg cursor-pointer"
                  />
                </div>

                {/* Business Multiplier */}
                <div className="space-y-1 bg-zinc-950/20 p-2 rounded-xl border border-white/5">
                  <div className="flex justify-between text-[10px]">
                    <span className="text-zinc-400 font-medium font-mono">Business Tasks Mul</span>
                    <span className="font-mono text-indigo-400 font-bold">{businessMultiplier.toFixed(1)}x</span>
                  </div>
                  <input
                    type="range"
                    min="0.2"
                    max="3.0"
                    step="0.1"
                    value={businessMultiplier}
                    onChange={(e) => setBusinessMultiplier(Number(e.target.value))}
                    className="w-full accent-indigo-500 h-1 bg-zinc-950/60 rounded-lg cursor-pointer"
                  />
                </div>

                {/* Daily Workload Fallback Weight */}
                <div className="space-y-1 bg-zinc-950/20 p-2 rounded-xl border border-white/5">
                  <div className="flex justify-between text-[10px]">
                    <span className="text-zinc-400 font-medium font-mono">Daily Load Overall Mul</span>
                    <span className="font-mono text-emerald-400 font-bold">{workloadMultiplier.toFixed(1)}x</span>
                  </div>
                  <input
                    type="range"
                    min="0.2"
                    max="3.0"
                    step="0.1"
                    value={workloadMultiplier}
                    onChange={(e) => setWorkloadMultiplier(Number(e.target.value))}
                    className="w-full accent-emerald-500 h-1 bg-zinc-950/60 rounded-lg cursor-pointer"
                  />
                </div>
              </div>

              {/* Middle Column: Daily Micro-Adjustments */}
              <div className="lg:col-span-4 space-y-4 border-r border-white/5 pr-0 lg:pr-6">
                <div className="flex items-center gap-1.5 text-xs font-mono font-bold uppercase tracking-wider text-zinc-300">
                  <span className="w-1 h-3 bg-cyan-500 rounded-sm" /> Weekday Core Base Offsets
                </div>

                <div className="flex flex-col gap-3">
                  {/* Monday */}
                  <div className="space-y-1 p-2 bg-zinc-950/20 rounded-lg border border-white/5">
                    <div className="flex justify-between text-[10px] font-mono">
                      <span className="text-zinc-400">Monday</span>
                      <span className={`font-bold ${monOffset >= 0 ? "text-emerald-400" : "text-rose-400"}`}>
                        {monOffset >= 0 ? `+${monOffset.toFixed(1)}` : monOffset.toFixed(1)} hrs
                      </span>
                    </div>
                    <input
                      type="range"
                      min="-3.0"
                      max="5.0"
                      step="0.5"
                      value={monOffset}
                      onChange={(e) => setMonOffset(Number(e.target.value))}
                      className="w-full accent-cyan-500 h-1 bg-zinc-950/60 rounded-lg cursor-pointer"
                    />
                  </div>

                  {/* Tuesday */}
                  <div className="space-y-1 p-2 bg-zinc-950/20 rounded-lg border border-white/5">
                    <div className="flex justify-between text-[10px] font-mono">
                      <span className="text-zinc-400">Tuesday</span>
                      <span className={`font-bold ${tueOffset >= 0 ? "text-emerald-400" : "text-rose-400"}`}>
                        {tueOffset >= 0 ? `+${tueOffset.toFixed(1)}` : tueOffset.toFixed(1)} hrs
                      </span>
                    </div>
                    <input
                      type="range"
                      min="-3.0"
                      max="5.0"
                      step="0.5"
                      value={tueOffset}
                      onChange={(e) => setTueOffset(Number(e.target.value))}
                      className="w-full accent-cyan-500 h-1 bg-zinc-950/60 rounded-lg cursor-pointer"
                    />
                  </div>

                  {/* Wednesday */}
                  <div className="space-y-1 p-2 bg-zinc-950/20 rounded-lg border border-white/5">
                    <div className="flex justify-between text-[10px] font-mono">
                      <span className="text-zinc-400">Wednesday</span>
                      <span className={`font-bold ${wedOffset >= 0 ? "text-emerald-400" : "text-rose-400"}`}>
                        {wedOffset >= 0 ? `+${wedOffset.toFixed(1)}` : wedOffset.toFixed(1)} hrs
                      </span>
                    </div>
                    <input
                      type="range"
                      min="-3.0"
                      max="5.0"
                      step="0.5"
                      value={wedOffset}
                      onChange={(e) => setWedOffset(Number(e.target.value))}
                      className="w-full accent-cyan-500 h-1 bg-zinc-950/60 rounded-lg cursor-pointer"
                    />
                  </div>

                  {/* Thursday */}
                  <div className="space-y-1 p-2 bg-zinc-950/20 rounded-lg border border-white/5">
                    <div className="flex justify-between text-[10px] font-mono">
                      <span className="text-zinc-400">Thursday</span>
                      <span className={`font-bold ${thuOffset >= 0 ? "text-emerald-400" : "text-rose-400"}`}>
                        {thuOffset >= 0 ? `+${thuOffset.toFixed(1)}` : thuOffset.toFixed(1)} hrs
                      </span>
                    </div>
                    <input
                      type="range"
                      min="-3.0"
                      max="5.0"
                      step="0.5"
                      value={thuOffset}
                      onChange={(e) => setThuOffset(Number(e.target.value))}
                      className="w-full accent-cyan-500 h-1 bg-zinc-950/60 rounded-lg cursor-pointer"
                    />
                  </div>

                  {/* Friday */}
                  <div className="space-y-1 p-2 bg-zinc-950/20 rounded-lg border border-white/5">
                    <div className="flex justify-between text-[10px] font-mono">
                      <span className="text-zinc-400">Friday</span>
                      <span className={`font-bold ${friOffset >= 0 ? "text-emerald-400" : "text-rose-400"}`}>
                        {friOffset >= 0 ? `+${friOffset.toFixed(1)}` : friOffset.toFixed(1)} hrs
                      </span>
                    </div>
                    <input
                      type="range"
                      min="-3.0"
                      max="5.0"
                      step="0.5"
                      value={friOffset}
                      onChange={(e) => setFriOffset(Number(e.target.value))}
                      className="w-full accent-cyan-500 h-1 bg-zinc-950/60 rounded-lg cursor-pointer"
                    />
                  </div>

                  {/* Saturday */}
                  <div className="space-y-1 p-2 bg-zinc-950/20 rounded-lg border border-white/5">
                    <div className="flex justify-between text-[10px] font-mono">
                      <span className="text-zinc-400">Saturday</span>
                      <span className={`font-bold ${satOffset >= 0 ? "text-emerald-400" : "text-rose-400"}`}>
                        {satOffset >= 0 ? `+${satOffset.toFixed(1)}` : satOffset.toFixed(1)} hrs
                      </span>
                    </div>
                    <input
                      type="range"
                      min="-3.0"
                      max="5.0"
                      step="0.5"
                      value={satOffset}
                      onChange={(e) => setSatOffset(Number(e.target.value))}
                      className="w-full accent-cyan-500 h-1 bg-zinc-950/60 rounded-lg cursor-pointer"
                    />
                  </div>

                  {/* Sunday */}
                  <div className="space-y-1 p-2 bg-zinc-950/20 rounded-lg border border-white/5">
                    <div className="flex justify-between text-[10px] font-mono">
                      <span className="text-zinc-400">Sunday</span>
                      <span className={`font-bold ${sunOffset >= 0 ? "text-emerald-400" : "text-rose-400"}`}>
                        {sunOffset >= 0 ? `+${sunOffset.toFixed(1)}` : sunOffset.toFixed(1)} hrs
                      </span>
                    </div>
                    <input
                      type="range"
                      min="-3.0"
                      max="5.0"
                      step="0.5"
                      value={sunOffset}
                      onChange={(e) => setSunOffset(Number(e.target.value))}
                      className="w-full accent-cyan-500 h-1 bg-zinc-950/60 rounded-lg cursor-pointer"
                    />
                  </div>
                </div>
              </div>

              {/* Right Column: Custom Resolution & Presets */}
              <div className="lg:col-span-4 space-y-4">
                
                {/* Action Resolution Rate Override Subcard */}
                <div className="space-y-2 border-b border-white/5 pb-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5 text-xs font-mono font-bold uppercase tracking-wider text-rose-400">
                      <span className="w-1 h-3 bg-rose-500 rounded-sm" /> Resolution Rate Override
                    </div>
                    <input
                      type="checkbox"
                      checked={customResolutionActive}
                      onChange={(e) => setCustomResolutionActive(e.target.checked)}
                      className="w-3.5 h-3.5 accent-rose-500 rounded cursor-pointer"
                    />
                  </div>

                  {customResolutionActive ? (
                    <div className="space-y-2 pt-1 transition-all">
                      <div className="space-y-1 bg-zinc-950/20 p-2.5 rounded-xl border border-white/5">
                        <div className="flex justify-between text-[10px]">
                          <span className="text-zinc-400">Resolution Rate</span>
                          <span className="font-mono text-rose-400 font-bold">{customResolutionRate}%</span>
                        </div>
                        <input
                          type="range"
                          min="10"
                          max="100"
                          step="5"
                          value={customResolutionRate}
                          onChange={(e) => setCustomResolutionRate(Number(e.target.value))}
                          className="w-full accent-rose-500 h-1 bg-zinc-950/60 rounded-lg cursor-pointer"
                        />
                      </div>

                      <div className="space-y-1 bg-zinc-950/20 p-2.5 rounded-xl border border-white/5">
                        <div className="flex justify-between text-[10px]">
                          <span className="text-zinc-400">Total Simulated Volume</span>
                          <span className="font-mono text-rose-400 font-bold">{customTotalTasks} tasks</span>
                        </div>
                        <input
                          type="range"
                          min="2"
                          max="30"
                          step="1"
                          value={customTotalTasks}
                          onChange={(e) => setCustomTotalTasks(Number(e.target.value))}
                          className="w-full accent-rose-500 h-1 bg-zinc-950/60 rounded-lg cursor-pointer"
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="text-[10px] text-zinc-500 font-mono italic leading-normal p-2 bg-zinc-950/10 rounded-xl border border-dashed border-white/5">
                      Enable toggle above to manually dictate completed task percentage / ratio values in the Concentric Loop.
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-1.5 text-xs font-mono font-bold uppercase tracking-wider text-zinc-300">
                  <span className="w-1 h-3 bg-indigo-500 rounded-sm" /> Simulation Presets
                </div>
                
                <div className="flex flex-col gap-2">
                  <button
                    onClick={() => {
                      setEditingMultiplier(1.8);
                      setStudyMultiplier(1.5);
                      setYoutubeMultiplier(0.5);
                      setPersonalMultiplier(0.6);
                      setBusinessMultiplier(1.8);
                      setWorkloadMultiplier(1.4);
                      setMonOffset(0.5);
                      setTueOffset(1.5);
                      setWedOffset(2.5);
                      setThuOffset(0.5);
                      setFriOffset(1.0);
                      setSatOffset(-1.0);
                      setSunOffset(-1.5);
                      setCustomResolutionActive(true);
                      setCustomResolutionRate(88);
                      setCustomTotalTasks(16);
                    }}
                    className="p-2 text-left text-[10px] font-semibold bg-zinc-950/30 hover:bg-zinc-950/60 rounded-xl border border-white/5 hover:border-indigo-500/20 text-zinc-300 hover:text-white transition group flex flex-col gap-0.5"
                  >
                    <span className="text-indigo-400 uppercase tracking-wider">🚀 MIDWEEK WORK SURGE</span>
                    <span className="text-[9px] text-zinc-500 leading-none">Spikes business/editing; sets resolution loop to 88%</span>
                  </button>

                  <button
                    onClick={() => {
                      setEditingMultiplier(0.5);
                      setStudyMultiplier(0.8);
                      setYoutubeMultiplier(1.9);
                      setPersonalMultiplier(2.0);
                      setBusinessMultiplier(0.5);
                      setWorkloadMultiplier(1.5);
                      setMonOffset(-1.0);
                      setTueOffset(-1.0);
                      setWedOffset(0);
                      setThuOffset(1.0);
                      setFriOffset(2.0);
                      setSatOffset(3.5);
                      setSunOffset(2.5);
                      setCustomResolutionActive(true);
                      setCustomResolutionRate(65);
                      setCustomTotalTasks(8);
                    }}
                    className="p-2 text-left text-[10px] font-semibold bg-zinc-950/30 hover:bg-zinc-950/60 rounded-xl border border-white/5 hover:border-rose-500/20 text-zinc-300 hover:text-white transition group flex flex-col gap-0.5"
                  >
                    <span className="text-rose-400 uppercase tracking-wider font-bold">🎥 WEEKEND SHOOT PEAK</span>
                    <span className="text-[9px] text-zinc-500 leading-none">Aggregates YouTube & personal tasks; sets rate to 65%</span>
                  </button>

                  <button
                    onClick={() => {
                      setEditingMultiplier(0.4);
                      setStudyMultiplier(0.4);
                      setYoutubeMultiplier(0.4);
                      setPersonalMultiplier(0.4);
                      setBusinessMultiplier(0.3);
                      setWorkloadMultiplier(0.4);
                      setMonOffset(-1.5);
                      setTueOffset(-1.5);
                      setWedOffset(-1.5);
                      setThuOffset(-1.5);
                      setFriOffset(-1.5);
                      setSatOffset(-1.5);
                      setSunOffset(-1.5);
                      setCustomResolutionActive(true);
                      setCustomResolutionRate(95);
                      setCustomTotalTasks(4);
                    }}
                    className="p-2 text-left text-[10px] font-semibold bg-zinc-950/30 hover:bg-zinc-950/60 rounded-xl border border-white/5 hover:border-amber-500/20 text-zinc-300 hover:text-white transition group flex flex-col gap-0.5"
                  >
                    <span className="text-amber-400 uppercase tracking-wider font-extrabold">💤 REST & DETOX PERIOD</span>
                    <span className="text-[9px] text-zinc-500 leading-none">Minimizes active tasks; highlights 95% complete low volume</span>
                  </button>

                  <button
                    onClick={() => {
                      setEditingMultiplier(1.0);
                      setStudyMultiplier(1.0);
                      setYoutubeMultiplier(1.0);
                      setPersonalMultiplier(1.0);
                      setBusinessMultiplier(1.0);
                      setWorkloadMultiplier(1.0);
                      setMonOffset(0);
                      setTueOffset(0);
                      setWedOffset(0);
                      setThuOffset(0);
                      setFriOffset(0);
                      setSatOffset(0);
                      setSunOffset(0);
                      setCustomResolutionActive(false);
                    }}
                    className="p-2 text-left text-[10px] font-semibold bg-zinc-950/30 hover:bg-zinc-950/60 rounded-xl border border-white/5 hover:border-emerald-500/20 text-zinc-300 hover:text-white transition group flex flex-col gap-0.5"
                  >
                    <span className="text-emerald-400 uppercase tracking-wider font-extrabold">🌱 DIRECT RAW TELEMETRY</span>
                    <span className="text-[9px] text-zinc-500 leading-none">Uses only raw tasks/events database metrics</span>
                  </button>
                </div>
              </div>
            </div>
            
            <div className="pt-2 border-t border-white/5 text-[9.5px] font-mono text-zinc-400 flex flex-wrap items-center gap-x-4 gap-y-1">
              <span>💡 <strong className="text-zinc-300">Tip:</strong> These modifiers scale raw calendar hours and task times dynamically for a high-fidelity visual experience.</span>
              <span className="ml-auto text-[9px] text-emerald-400 font-bold bg-emerald-500/5 px-2 py-0.5 rounded-full border border-emerald-500/10">DATA INTERPOLATOR CORES ENGAGED</span>
            </div>
          </div>
        ) : (
          <div className="py-8 text-center bg-zinc-950/20 border border-dashed border-white/5 rounded-2xl">
            <p className="text-xs text-zinc-400 font-mono">Dynamic custom overrides are disabled. Reviewing native real-time pipeline database values only.</p>
            <button
              onClick={() => setCustomValueActive(true)}
              className="mt-3 px-3 py-1.5 text-[10px] uppercase font-bold font-mono text-white bg-indigo-600 rounded-lg hover:bg-indigo-500 transition active:scale-95"
            >
              Enable Precision Matrix Overrides
            </button>
          </div>
        )}
      </div>
      )}

      {/* SECTION 1: Top visual row - Line chart + Heatmap index */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Main large dual-line chart */}
        <div className={`lg:col-span-2 rounded-3xl p-6 flex flex-col justify-between h-[360px] ${getCardBg()}`}>
          <div>
            <div className="flex items-center justify-between mb-2">
              <div>
                <h3 className={`text-xs font-black uppercase tracking-wider text-white ${getTextColor()}`}>
                  Sprint Accomplishment Flow (Inbound vs Done)
                </h3>
                <p className={`text-[10px] ${getTextColor(true)}`}>
                  Continuous lock cycles tracking daily accomplishments progress
                </p>
              </div>
              
              <div className="flex gap-4 text-[10px] font-mono">
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded" style={{ backgroundColor: palette.line1 }} /> Main Focus ({completedCount})</span>
                <span className="flex items-center gap-1.5"><span className="w-2.5. h-1" style={{ borderBottom: `2px dashed ${palette.line2}`, width: "12px", height: "1px" }} /> Pending</span>
              </div>
            </div>

            <div className="w-full h-[225px] pt-4">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={finalLineChartData} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                  {gridStyle !== "none" && (
                    <CartesianGrid strokeDasharray={gridStyle === "dashed" ? "3 3" : ""} stroke={getGridColor()} opacity={0.3} />
                  )}
                  <XAxis 
                    dataKey="name" 
                    stroke={theme === "minimalist-alabaster" ? "#71717a" : "#4e4f6d"} 
                    style={{ fontSize: "10px", fontFamily: "monospace" }} 
                  />
                  <YAxis 
                    stroke={theme === "minimalist-alabaster" ? "#71717a" : "#4e4f6d"} 
                    style={{ fontSize: "10px", fontFamily: "monospace" }} 
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: theme === "crm-cyber-fusion" ? "#0e1022" : "#18181b", 
                      borderColor: theme === "crm-cyber-fusion" ? "#34236a" : "#3f3f46", 
                      borderRadius: "14px" 
                    }}
                    labelStyle={{ color: "#a1a1aa", fontSize: "11px", fontWeight: "bold" }}
                    itemStyle={{ fontSize: "11px" }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="Editing" 
                    stroke={palette.line1} 
                    strokeWidth={lineThickness} 
                    dot={{ r: 4, stroke: palette.line1, strokeWidth: 1 }} 
                    activeDot={{ r: 6 }} 
                  />
                  <Line 
                    type="monotone" 
                    dataKey="Study" 
                    stroke={palette.line2} 
                    strokeWidth={Math.max(1, lineThickness - 1)} 
                    strokeDasharray="4 4" 
                    dot={{ r: 2 }} 
                    activeDot={{ r: 4 }} 
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className={`text-[9px] font-mono text-center uppercase tracking-wider ${getTextColor(true)}`}>
            Accomplishments log mapping aligned &bull; Live sync active
          </div>
        </div>

        {/* Interactive Reminder Calendar block */}
        <div className={`rounded-3xl p-6 h-[360px] flex flex-col justify-between ${getCardBg()}`}>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className={`text-xs font-black uppercase tracking-wider text-white ${getTextColor()}`}>
                  Reminders Calendar
                </h3>
                <p className={`text-[10px] ${getTextColor(true)}`}>Hover cells to view active reminders</p>
              </div>
              <div className="flex items-center gap-1.5 bg-zinc-950/40 border border-white/5 px-2 py-1 rounded-xl">
                <button
                  type="button"
                  onClick={handlePrevMonth}
                  className="p-1 text-zinc-400 hover:text-white transition active:scale-90"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-zinc-300 select-none">
                  {monthNames[calMonth]} {calYear}
                </span>
                <button
                  type="button"
                  onClick={handleNextMonth}
                  className="p-1 text-zinc-400 hover:text-white transition active:scale-90"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Weekdays Header */}
            <div className="grid grid-cols-7 gap-1 text-center text-[9px] font-mono font-semibold text-zinc-500 uppercase">
              <span>Su</span>
              <span>Mo</span>
              <span>Tu</span>
              <span>We</span>
              <span>Th</span>
              <span>Fr</span>
              <span>Sa</span>
            </div>

            {/* Calendar Grid */}
            <div className="grid grid-cols-7 gap-1">
              {cells.map((cell, idx) => {
                const dayReminders = (reminders || []).filter(re => re.date === cell.dateStr);
                const dayEvents = (events || []).filter(ev => ev.date === cell.dateStr);
                const hasReminders = dayReminders.length > 0;
                const hasEvents = dayEvents.length > 0;
                const hasAnyItem = hasReminders || hasEvents;
                const isToday = cell.dateStr === "2026-05-22"; // Represent the base active day

                let cellBg = "bg-zinc-950/20 text-zinc-600 border-transparent";
                if (cell.isCurrentMonth) {
                  if (hasAnyItem) {
                    if (theme === "crm-cyber-fusion") {
                      cellBg = "bg-[#a21caf]/40 text-fuchsia-100 border-fuchsia-500/30 shadow-sm shadow-fuchsia-500/10";
                    } else if (theme === "minimalist-alabaster") {
                      cellBg = "bg-indigo-50 text-indigo-900 border-indigo-200 font-bold";
                    } else {
                      cellBg = "bg-indigo-600/40 text-indigo-100 border-indigo-500/30 shadow-sm shadow-indigo-500/10";
                    }
                  } else {
                    if (theme === "minimalist-alabaster") {
                      cellBg = "bg-zinc-50 text-zinc-800 border-zinc-100";
                    } else {
                      cellBg = "bg-zinc-950/40 text-zinc-300 border-white/5";
                    }
                  }
                } else {
                  if (theme === "minimalist-alabaster") {
                    cellBg = "bg-white text-zinc-300 border-zinc-100 opacity-60";
                  } else {
                    cellBg = "bg-zinc-950/10 text-zinc-600 border-transparent opacity-50";
                  }
                }

                // Today's highlight
                const todayActiveBorder = isToday 
                  ? "ring-1 ring-amber-400 border-amber-400 font-bold text-amber-300" 
                  : "border";

                return (
                  <div
                    key={`${cell.dateStr}-${idx}`}
                    className={`group relative aspect-[1.3] rounded-lg ${cellBg} ${todayActiveBorder} flex flex-col items-center justify-center text-[10px] font-mono leading-none transition-all duration-300 hover:scale-[1.08] hover:z-20 cursor-pointer`}
                  >
                    <span>{cell.dayNumber}</span>
                    {hasAnyItem && (
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-400 mt-1" />
                    )}

                    {/* Popover overlay tooltip */}
                    {hasAnyItem && (
                      <div className="invisible group-hover:visible opacity-0 group-hover:opacity-100 absolute bottom-full left-1/2 z-50 mb-2 w-52 -translate-x-1/2 scale-95 origin-bottom rounded-xl border border-white/10 bg-zinc-950/95 p-3 text-left text-[10px] text-zinc-300 shadow-2xl transition-all duration-200 backdrop-blur-md">
                        <div className="font-bold border-b border-white/10 pb-1.5 mb-1.5 text-white tracking-tight flex items-center justify-between">
                          <span className="text-[9px] uppercase tracking-wider font-bold text-amber-300">Daily Agenda</span>
                          <span className="text-[9px] text-zinc-500 font-mono">{cell.dayNumber} {monthNames[calMonth].substring(0, 3)}</span>
                        </div>
                        <div className="space-y-2 max-h-[140px] overflow-y-auto scrollbar-thin">
                          {/* Render Events */}
                          {dayEvents.map(ev => (
                            <div key={`ev-${ev.id}`} className="p-1 px-1.5 rounded bg-indigo-500/10 border border-indigo-500/20 flex flex-col gap-0.5">
                              <div className="font-bold text-indigo-200 flex items-center gap-1">
                                <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 shrink-0" />
                                <span className="truncate">{ev.title}</span>
                              </div>
                              {ev.notes && (
                                <div className="text-[9px] text-zinc-400 leading-tight italic truncate pl-2.5">
                                  {ev.notes}
                                </div>
                              )}
                              <div className="text-[8px] font-mono text-zinc-400 flex items-center justify-between mt-1 pl-2.5">
                                <span className="bg-zinc-900 px-1 py-0.5 rounded text-indigo-300 font-bold">📅 {ev.startTime} - {ev.endTime}</span>
                                <span className="text-[8px] uppercase font-bold text-zinc-500">
                                  {ev.category}
                                </span>
                              </div>
                            </div>
                          ))}

                          {/* Render Reminders */}
                          {dayReminders.map(rem => (
                            <div key={`rem-${rem.id}`} className="p-1 px-1.5 rounded bg-white/5 flex flex-col gap-0.5">
                              <div className="font-medium text-white truncate leading-tight">
                                {rem.text}
                              </div>
                              <div className="text-[8px] font-mono text-zinc-400 flex items-center justify-between mt-1">
                                <span className="bg-zinc-900 px-1 py-0.5 rounded text-zinc-300 font-bold">⏰ {rem.time}</span>
                                <span className={rem.priority === "High" ? "text-rose-400 font-bold" : rem.priority === "Medium" ? "text-amber-400" : "text-zinc-500"}>
                                  {rem.priority} Priority
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className={`pt-2 border-t text-[9px] font-mono text-center uppercase ${
            theme === "crm-cyber-fusion" ? "border-white/5" : "border-white/5"
          } ${getTextColor(true)}`}>
            Precision Calendar Sync &bull; Live
          </div>
        </div>
      </div>

      {/* SECTION 2: The Three-Card High-Fidelity UI Deck */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* CARD 1: Donut diagram */}
        <div className={`rounded-3xl p-6 flex flex-col justify-between h-[300px] ${getCardBg()}`}>
          <div className="flex items-start justify-between w-full">
            <div className="space-y-1">
              <h4 className={`text-xs font-black uppercase tracking-wider ${getTextColor()}`}>
                Tasks By Type
              </h4>
              <span className={`text-[10px] leading-none block ${getTextColor(true)}`}>
                Distribution ratio across key categories
              </span>
            </div>
            <button
              onClick={() => setShowCard1Customizer(!showCard1Customizer)}
              className={`p-1.5 rounded-lg border transition active:scale-95 ${
                showCard1Customizer 
                  ? "bg-rose-500/10 border-rose-500/30 text-rose-400" 
                  : "bg-zinc-950/40 border-white/5 text-zinc-400 hover:text-white hover:bg-zinc-950/85"
              }`}
              title="Customize Graph Values separately"
            >
              <Sliders className="w-3.5 h-3.5" />
            </button>
          </div>

          {showCard1Customizer ? (
            <div className="flex-1 mt-3 flex flex-col justify-between overflow-hidden">
              <div className="space-y-2 overflow-y-auto pr-1 max-h-[170px] scrollbar-thin">
                {[
                  { name: "Video Editing", val: editingMultiplier, setVal: setEditingMultiplier, color: "text-pink-400", accent: "accent-pink-500" },
                  { name: "Study Sessions", val: studyMultiplier, setVal: setStudyMultiplier, color: "text-amber-400", accent: "accent-amber-500" },
                  { name: "YouTube / Shoot", val: youtubeMultiplier, setVal: setYoutubeMultiplier, color: "text-cyan-400", accent: "accent-cyan-500" },
                  { name: "Personal Tasks", val: personalMultiplier, setVal: setPersonalMultiplier, color: "text-fuchsia-400", accent: "accent-fuchsia-500" },
                  { name: "Business Tasks", val: businessMultiplier, setVal: setBusinessMultiplier, color: "text-indigo-400", accent: "accent-indigo-500" },
                ].map((item) => (
                  <div key={item.name} className="space-y-0.5 bg-zinc-950/25 p-2 rounded-lg border border-white/5">
                    <div className="flex justify-between text-[9px] font-mono">
                      <span className="text-zinc-400">{item.name}</span>
                      <span className={`${item.color} font-bold`}>{item.val.toFixed(1)}x</span>
                    </div>
                    <input
                      type="range"
                      min="0.2"
                      max="3.0"
                      step="0.1"
                      value={item.val}
                      onChange={(e) => {
                        setCustomValueActive(true);
                        item.setVal(Number(e.target.value));
                      }}
                      className={`w-full ${item.accent} h-1 rounded-lg cursor-pointer bg-zinc-950/50`}
                    />
                  </div>
                ))}
              </div>
              <div className="flex items-center justify-between text-[9px] font-mono pt-2 border-t border-white/5">
                <span className="text-emerald-400 font-bold uppercase tracking-wider">Separate Core Modifiers</span>
                <button
                  onClick={() => {
                    setEditingMultiplier(1.0);
                    setStudyMultiplier(1.0);
                    setYoutubeMultiplier(1.0);
                    setPersonalMultiplier(1.0);
                    setBusinessMultiplier(1.0);
                  }}
                  className="text-[9px] text-zinc-400 hover:text-white uppercase font-bold"
                >
                  Reset
                </button>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-2 my-2">
              {/* Pie Chart display */}
              <div className="w-[120px] h-[120px] shrink-0 relative flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={finalCategoryChartData}
                      cx="50%"
                      cy="50%"
                      innerRadius={38}
                      outerRadius={55}
                      paddingAngle={2}
                      dataKey="value"
                    >
                      {finalCategoryChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={pieColors[index % pieColors.length]} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute flex flex-col items-center">
                  <span className="text-[10px] font-mono text-zinc-500 uppercase">Volume</span>
                  <span className="text-sm font-black text-white">{finalCategoryVolume}</span>
                </div>
              </div>

              {/* List side legend */}
              <div className="space-y-1 text-[11px] font-sans flex-1 ml-2 max-h-[140px] overflow-y-auto">
                {finalCategoryChartData.map((item, idx) => {
                  const percent = finalCategoryVolume > 0 ? Math.round((item.value / finalCategoryVolume) * 100) : 20;
                  return (
                    <div key={item.name} className="flex items-center justify-between py-0.5">
                      <div className="flex items-center gap-1.5 truncate">
                        <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: pieColors[idx] }} />
                        <span className="truncate text-zinc-300 font-semibold">{item.name}</span>
                      </div>
                      <span className="text-[10px] font-mono text-zinc-400 pl-1">{percent}%</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <span className={`text-[9px] font-mono uppercase tracking-wider block ${getTextColor(true)}`}>
            &bull; Multi-threaded categories enabled
          </span>
        </div>

        {/* CARD 2: Concentric Circular Ring representation */}
        <div className={`rounded-3xl p-6 flex flex-col justify-between h-[300px] ${getCardBg()}`}>
          <div className="flex items-start justify-between w-full">
            <div className="space-y-1">
              <h4 className={`text-xs font-black uppercase tracking-wider ${getTextColor()}`}>
                Action Resolution Rate
              </h4>
              <span className={`text-[10px] leading-none block ${getTextColor(true)}`}>
                New commits vs final execution locks
              </span>
            </div>
            <button
              onClick={() => setShowCard2Customizer(!showCard2Customizer)}
              className={`p-1.5 rounded-lg border transition active:scale-95 ${
                showCard2Customizer 
                  ? "bg-rose-500/10 border-rose-500/30 text-rose-400" 
                  : "bg-zinc-950/40 border-white/5 text-zinc-400 hover:text-white hover:bg-zinc-950/85"
              }`}
              title="Customize Graph Values separately"
            >
              <Sliders className="w-3.5 h-3.5" />
            </button>
          </div>

          {showCard2Customizer ? (
            <div className="flex-1 mt-3 flex flex-col justify-between overflow-hidden">
              <div className="space-y-3 overflow-y-auto pr-1 py-1 max-h-[170px] scrollbar-thin">
                {/* Override Active Toggle */}
                <div className="flex items-center justify-between bg-zinc-950/25 p-2 rounded-lg border border-white/5">
                  <span className="text-[10px] font-mono text-zinc-400 font-bold uppercase pl-1">Enable Resolution Override</span>
                  <input
                    type="checkbox"
                    checked={customValueActive && customResolutionActive}
                    onChange={(e) => {
                      setCustomValueActive(true);
                      setCustomResolutionActive(e.target.checked);
                    }}
                    className="w-3.5 h-3.5 accent-rose-500 rounded cursor-pointer mr-1"
                  />
                </div>

                {/* Resolution Rate Slider */}
                <div className="space-y-1 bg-zinc-950/25 p-2 rounded-lg border border-white/5">
                  <div className="flex justify-between text-[10px] font-mono">
                    <span className="text-zinc-400">Resolution Rate</span>
                    <span className="text-rose-500 font-bold">{customResolutionRate}%</span>
                  </div>
                  <input
                    type="range"
                    min="10"
                    max="100"
                    step="5"
                    value={customResolutionRate}
                    onChange={(e) => {
                      setCustomValueActive(true);
                      setCustomResolutionActive(true);
                      setCustomResolutionRate(Number(e.target.value));
                    }}
                    className="w-full accent-rose-500 h-1 rounded-lg cursor-pointer bg-zinc-950/50"
                  />
                </div>

                {/* Total Tasks Slider */}
                <div className="space-y-1 bg-zinc-950/25 p-2 rounded-lg border border-white/5">
                  <div className="flex justify-between text-[10px] font-mono">
                    <span className="text-zinc-400">Simulated Total Volume</span>
                    <span className="text-rose-500 font-bold">{customTotalTasks} tasks</span>
                  </div>
                  <input
                    type="range"
                    min="2"
                    max="30"
                    step="1"
                    value={customTotalTasks}
                    onChange={(e) => {
                      setCustomValueActive(true);
                      setCustomResolutionActive(true);
                      setCustomTotalTasks(Number(e.target.value));
                    }}
                    className="w-full accent-rose-500 h-1 rounded-lg cursor-pointer bg-zinc-950/50"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between text-[9px] font-mono pt-2 border-t border-white/5">
                <span className="text-rose-400 font-bold uppercase tracking-wider">Independent Resolution Controls</span>
                <button
                  onClick={() => {
                    setCustomResolutionActive(false);
                    setCustomResolutionRate(75);
                    setCustomTotalTasks(12);
                  }}
                  className="text-[9px] text-zinc-400 hover:text-white uppercase font-bold"
                >
                  Reset
                </button>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center my-4 relative h-[110px]">
              <div className="relative w-28 h-28 flex items-center justify-center shrink-0">
                <svg className="w-full h-full transform -rotate-90">
                  {/* Outermost Loop */}
                  <circle cx="56" cy="56" r="44" fill="none" stroke="#1d123d" strokeWidth="8" />
                  <circle
                    cx="56"
                    cy="56"
                    r="44"
                    fill="none"
                    stroke="#ef4444"
                    strokeWidth="8"
                    strokeDasharray={`${2 * Math.PI * 44}`}
                    strokeDashoffset={`${2 * Math.PI * 44 * (1 - (finalTotalCount > 0 ? (finalTotalCount - finalCompletedCount) / finalTotalCount : 0.4))}`}
                    className="transition-all duration-700"
                  />
                  {/* Innermost Loop */}
                  <circle cx="56" cy="56" r="30" fill="none" stroke="#081d3d" strokeWidth="8" />
                  <circle
                    cx="56"
                    cy="56"
                    r="30"
                    fill="none"
                    stroke="#ec4899"
                    strokeWidth="8"
                    strokeDasharray={`${2 * Math.PI * 30}`}
                    strokeDashoffset={`${2 * Math.PI * 30 * (1 - (finalTotalCount > 0 ? finalCompletedCount / finalTotalCount : 0.6))}`}
                    className="transition-all duration-700"
                  />
                </svg>
                <div className="absolute text-center flex flex-col items-center">
                  <span className="text-[10px] font-mono text-zinc-500 uppercase leading-none">Ratio</span>
                  <span className="text-xs font-black text-white mt-0.5">{finalCompletedCount}/{finalTotalCount}</span>
                </div>
              </div>

              {/* Side percentage stack */}
              <div className="absolute right-0 flex flex-col gap-1 text-[10px]">
                <div className="flex items-center gap-1.5 font-sans">
                  <span className="w-2 h-2 rounded-full bg-[#ef4444]" />
                  <div className="leading-none">
                    <span className="block font-black text-white">
                      {finalTotalCount > 0 ? Math.round(((finalTotalCount - finalCompletedCount) / finalTotalCount) * 100) : 40}%
                    </span>
                    <span className="text-zinc-500">Inbound</span>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 font-sans">
                  <span className="w-2 h-2 rounded-full bg-[#ec4899]" />
                  <div className="leading-none">
                    <span className="block font-black text-white">
                      {finalTotalCount > 0 ? Math.round((finalCompletedCount / finalTotalCount) * 100) : 60}%
                    </span>
                    <span className="text-zinc-500">Resolved</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between text-[10px] font-mono border-t border-white/5 pt-2">
            <span className="text-zinc-500">Resolved Rate</span>
            <span className="text-emerald-400 flex items-center font-bold">
              <ArrowUpRight className="w-3" /> +{finalTotalCount > 0 ? Math.round((finalCompletedCount / finalTotalCount) * 100) : 60}% total rate
            </span>
          </div>
        </div>

        {/* CARD 3: Week day gradient bars diagram */}
        <div className={`rounded-3xl p-6 flex flex-col justify-between h-[300px] ${getCardBg()}`}>
          <div className="flex items-start justify-between w-full">
            <div className="space-y-1">
              <h4 className={`text-xs font-black uppercase tracking-wider ${getTextColor()}`}>
                Daily Load distribution
              </h4>
              <span className={`text-[10px] leading-none block ${getTextColor(true)}`}>
                Task volume weight evaluated per week day
              </span>
            </div>
            <button
              onClick={() => setShowCard3Customizer(!showCard3Customizer)}
              className={`p-1.5 rounded-lg border transition active:scale-95 ${
                showCard3Customizer 
                  ? "bg-rose-500/10 border-rose-500/30 text-rose-400" 
                  : "bg-zinc-950/40 border-white/5 text-zinc-400 hover:text-white hover:bg-zinc-950/85"
              }`}
              title="Customize Graph Values separately"
            >
              <Sliders className="w-3.5 h-3.5" />
            </button>
          </div>

          {showCard3Customizer ? (
            <div className="flex-1 mt-3 flex flex-col justify-between overflow-hidden">
              <div className="space-y-2 overflow-y-auto pr-1 py-1 max-h-[170px] scrollbar-thin">
                {/* Overall Load Multiplier */}
                <div className="space-y-1 bg-zinc-950/25 p-2 rounded-lg border border-white/5">
                  <div className="flex justify-between text-[10px] font-mono">
                    <span className="text-[#0bdcf5] font-bold">Overall Workload Mul</span>
                    <span className="text-[#0bdcf5] font-bold">{workloadMultiplier.toFixed(1)}x</span>
                  </div>
                  <input
                    type="range"
                    min="0.2"
                    max="3.0"
                    step="0.1"
                    value={workloadMultiplier}
                    onChange={(e) => {
                      setCustomValueActive(true);
                      setWorkloadMultiplier(Number(e.target.value));
                    }}
                    className="w-full accent-cyan-500 h-1 rounded-lg cursor-pointer bg-zinc-950/50"
                  />
                </div>

                {/* Weekday Offsets customizer list */}
                {[
                  { name: "Monday", val: monOffset, setVal: setMonOffset },
                  { name: "Tuesday", val: tueOffset, setVal: setTueOffset },
                  { name: "Wednesday", val: wedOffset, setVal: setWedOffset },
                  { name: "Thursday", val: thuOffset, setVal: setThuOffset },
                  { name: "Friday", val: friOffset, setVal: setFriOffset },
                  { name: "Saturday", val: satOffset, setVal: setSatOffset },
                  { name: "Sunday", val: sunOffset, setVal: setSunOffset },
                ].map((day) => (
                  <div key={day.name} className="space-y-1 p-2 bg-zinc-950/25 rounded-lg border border-white/5">
                    <div className="flex justify-between text-[9px] font-mono">
                      <span className="text-zinc-400">{day.name}</span>
                      <span className={`font-bold ${day.val >= 0 ? "text-emerald-400" : "text-rose-400"}`}>
                        {day.val >= 0 ? `+${day.val.toFixed(1)}` : day.val.toFixed(1)} hrs
                      </span>
                    </div>
                    <input
                      type="range"
                      min="-3.0"
                      max="5.0"
                      step="0.5"
                      value={day.val}
                      onChange={(e) => {
                        setCustomValueActive(true);
                        day.setVal(Number(e.target.value));
                      }}
                      className="w-full accent-cyan-500 h-1 rounded-lg cursor-pointer bg-zinc-950/50"
                    />
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between text-[9px] font-mono pt-2 border-t border-white/5">
                <span className="text-[#0bdcf5] font-bold uppercase tracking-wider">Separate Daily Load</span>
                <button
                  onClick={() => {
                    setWorkloadMultiplier(1.0);
                    setMonOffset(0);
                    setTueOffset(0);
                    setWedOffset(0);
                    setThuOffset(0);
                    setFriOffset(0);
                    setSatOffset(0);
                    setSunOffset(0);
                  }}
                  className="text-[9px] text-zinc-400 hover:text-white uppercase font-bold"
                >
                  Reset
                </button>
              </div>
            </div>
          ) : (
            <div className="w-full h-[120px] mt-2 mb-1">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={finalWeekdayData} margin={{ top: 5, right: 0, left: -35, bottom: 0 }}>
                  <defs>
                    <linearGradient id="barFlowGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={palette.gradientStart} />
                      <stop offset="100%" stopColor={palette.gradientEnd} />
                    </linearGradient>
                  </defs>
                  {gridStyle !== "none" && (
                    <CartesianGrid strokeDasharray={gridStyle === "dashed" ? "3 3" : ""} stroke={getGridColor()} opacity={0.15} vertical={false} />
                  )}
                  <XAxis 
                    dataKey="name" 
                    stroke={theme === "minimalist-alabaster" ? "#71717a" : "#4e4f6d"} 
                    style={{ fontSize: "9px", fontFamily: "monospace" }} 
                    tickLine={false}
                  />
                  <YAxis 
                    stroke={theme === "minimalist-alabaster" ? "#71717a" : "#4e4f6d"} 
                    style={{ fontSize: "9px", fontFamily: "monospace" }} 
                    tickLine={false}
                  />
                  <Bar 
                    dataKey="value" 
                    fill="url(#barFlowGradient)" 
                    radius={[5, 5, 0, 0]} 
                    maxBarSize={barWidth}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          <div className="flex items-center justify-between text-[10px] font-mono border-t border-white/5 pt-2">
            <span className="text-zinc-500">Efficiency</span>
            <span className="text-[#0bdcf5] font-black">94.8% OPTIMAL</span>
          </div>
        </div>

      </div>

    </div>
  );
}
