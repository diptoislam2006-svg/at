import React, { useState } from "react";
import { Plus, Trash2, CheckCircle2, Circle, AlertCircle, Edit, Star, Sparkles, Wand2 } from "lucide-react";
import { Task, TaskCategory, PriorityLevel } from "../types";

interface TaskTrackerProps {
  tasks: Task[];
  onAddTask: (task: Omit<Task, "id">) => void;
  onToggleComplete: (id: string) => void;
  onDeleteTask: (id: string) => void;
  aiLoading: boolean;
  onGetAiRecommendations: (category: TaskCategory | "All") => void;
  aiRecommendations: Array<{
    title: string;
    category: TaskCategory;
    priority: PriorityLevel;
    reason: string;
    estimatedMinutes: number;
  }>;
  aiInsight?: string;
  focusTip?: string;
}

export function TaskTracker({
  tasks,
  onAddTask,
  onToggleComplete,
  onDeleteTask,
  aiLoading,
  onGetAiRecommendations,
  aiRecommendations,
  aiInsight,
  focusTip,
}: TaskTrackerProps) {
  const [filterCategory, setFilterCategory] = useState<TaskCategory | "All">("All");
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newPriority, setNewPriority] = useState<PriorityLevel>("Medium");
  const [newCategory, setNewCategory] = useState<TaskCategory>("YouTube");
  const [newDueDate, setNewDueDate] = useState(() => {
    const today = new Date();
    return today.toISOString().split("T")[0];
  });
  const [newEstMin, setNewEstMin] = useState(30);

  const categories: Array<TaskCategory | "All"> = ["All", "YouTube", "Editing", "Study", "Personal", "Business"];

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;

    onAddTask({
      title: newTaskTitle.trim(),
      completed: false,
      priority: newPriority,
      category: newCategory,
      dueDate: newDueDate,
      estimatedMin: Number(newEstMin) || 30,
    });
    setNewTaskTitle("");
  };

  // Filter computation
  const filtered = tasks.filter((t) => {
    return filterCategory === "All" || t.category === filterCategory;
  });

  // Productivity score calculation
  const completedCount = tasks.filter((t) => t.completed).length;
  const totalCount = tasks.length;
  const dailyProductivityScore = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="tasks-system">
      {/* Task List Interface */}
      <div className="lg:col-span-2 bg-zinc-900/40 border border-white/10 rounded-2xl p-6 backdrop-blur-xl">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              <span>Sprint Task Board</span>
            </h2>
            <p className="text-xs text-zinc-400">Optimize and tackle daily milestones instantly</p>
          </div>
          
          <div className="text-right">
            <span className="text-[10px] font-mono tracking-wider text-zinc-500 uppercase block">Daily Progress</span>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-lg font-bold text-emerald-400">{dailyProductivityScore}%</span>
              <div className="w-20 bg-zinc-800 rounded-full h-2 overflow-hidden">
                <div 
                  className="bg-emerald-500 h-full transition-all duration-500" 
                  style={{ width: `${dailyProductivityScore}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Filters and Add Form */}
        <form onSubmit={handleCreate} className="space-y-3 mb-6 bg-zinc-950/40 p-4 rounded-xl border border-white/5">
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              required
              placeholder="What high-priority task needs mastering?"
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              className="flex-1 px-3 py-2 text-xs bg-zinc-950 border border-white/10 rounded-lg text-white placeholder:text-zinc-600 focus:border-indigo-500 outline-none"
            />
            <button
              type="submit"
              className="bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg px-4 py-2 text-xs font-bold transition flex items-center justify-center gap-1.5 active:scale-95 shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Enqueue</span>
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
            <div>
              <label className="block text-[9px] font-mono uppercase text-zinc-400 mb-1">Complexity</label>
              <select
                className="w-full px-2 py-1 bg-zinc-950 border border-white/10 rounded-lg text-white text-xs outline-none"
                value={newPriority}
                onChange={(e) => setNewPriority(e.target.value as PriorityLevel)}
              >
                <option value="High">🔥 High</option>
                <option value="Medium">⚡ Medium</option>
                <option value="Low">💤 Low</option>
              </select>
            </div>

            <div>
              <label className="block text-[9px] font-mono uppercase text-zinc-400 mb-1">Classification</label>
              <select
                className="w-full px-2 py-1 bg-zinc-950 border border-white/10 rounded-lg text-white text-xs outline-none"
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value as TaskCategory)}
              >
                <option value="YouTube">YouTube</option>
                <option value="Editing">Editing</option>
                <option value="Study">Study</option>
                <option value="Personal">Personal</option>
                <option value="Business">Business</option>
              </select>
            </div>

            <div>
              <label className="block text-[9px] font-mono uppercase text-zinc-400 mb-1">Target Date</label>
              <input
                type="date"
                className="w-full px-2 py-1 bg-zinc-950 border border-white/10 rounded-lg text-white text-xs outline-none"
                value={newDueDate}
                onChange={(e) => setNewDueDate(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-[9px] font-mono uppercase text-zinc-400 mb-1">Est Minutes</label>
              <input
                type="number"
                min="5"
                step="5"
                className="w-full px-2 py-1 bg-zinc-950 border border-white/10 rounded-lg text-white text-xs outline-none"
                value={newEstMin}
                onChange={(e) => setNewEstMin(Number(e.target.value))}
              />
            </div>
          </div>
        </form>

        {/* Filter Pills */}
        <div className="flex gap-1.5 overflow-x-auto pb-3 mb-3 border-b border-white/5 scrollbar-none" id="task-filter-pills">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setFilterCategory(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition ${
                filterCategory === cat
                  ? "bg-white/10 text-white border border-white/20 shadow-md"
                  : "bg-transparent text-zinc-400 hover:text-white border border-transparent"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* List render */}
        <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
          {filtered.map((t) => (
            <div
              key={t.id}
              className={`flex items-center justify-between p-3.5 rounded-xl border transition ${
                t.completed
                  ? "bg-zinc-950/20 border-white/5 text-zinc-500"
                  : "bg-zinc-950/50 border-white/10 text-white hover:border-white/20"
              }`}
            >
              <div className="flex items-center gap-3 truncate">
                <button
                  type="button"
                  onClick={() => onToggleComplete(t.id)}
                  className="text-zinc-400 hover:text-indigo-400 transition shrink-0-0"
                >
                  {t.completed ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 animate-pulse" />
                  ) : (
                    <Circle className="w-5 h-5 text-zinc-500" />
                  )}
                </button>
                <div className="truncate">
                  <span className={`text-xs md:text-sm tracking-tight truncate ${t.completed ? "line-through text-zinc-500" : ""}`}>
                    {t.title}
                  </span>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-[9px] font-mono bg-zinc-800 text-zinc-400 px-1.5 py-0.5 rounded uppercase tracking-wider">{t.category}</span>
                    <span className="text-[10px] text-zinc-500 font-mono">Est: {t.estimatedMin}m</span>
                    <span className="text-[10px] text-zinc-500 font-mono">Due: {t.dueDate}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <span className={`text-[10px] uppercase font-mono font-bold px-2 py-0.5 rounded-full ${
                  t.priority === "High" ? "bg-rose-500/10 text-rose-400" : t.priority === "Medium" ? "bg-amber-500/10 text-amber-400" : "bg-zinc-500/10 text-zinc-400"
                }`}>
                  {t.priority}
                </span>
                <button
                  onClick={() => onDeleteTask(t.id)}
                  className="text-zinc-500 hover:text-rose-400 p-1.5 hover:bg-white/5 rounded-lg transition"
                  title="Remove Task"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}

          {filtered.length === 0 && (
            <div className="text-center py-12 border border-dashed border-white/10 rounded-xl bg-zinc-950/10 text-zinc-500">
              <span className="text-xs">No active sprint milestones in current board.</span>
            </div>
          )}
        </div>
      </div>

      {/* AI Smart Insight Panel */}
      <div className="bg-zinc-900/40 border border-white/10 rounded-2xl p-6 backdrop-blur-xl flex flex-col justify-between">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-white tracking-tight flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>AI Insights Console</span>
            </h3>
            <button
              onClick={() => onGetAiRecommendations(filterCategory)}
              disabled={aiLoading}
              className="text-[10px] px-2.5 py-1 text-white bg-indigo-500/20 border border-indigo-500/30 font-semibold hover:bg-indigo-500/40 active:scale-95 disabled:opacity-50 hover:border-indigo-400 transition flex items-center gap-1 rounded-lg"
            >
              <Wand2 className={`w-3 h-3 ${aiLoading ? "animate-spin" : ""}`} />
              <span>{aiLoading ? "Thinking..." : "Sync AI Hub"}</span>
            </button>
          </div>

          {/* AI Productivity insight */}
          <div className="bg-zinc-950/60 border border-white/5 rounded-xl p-4">
            <span className="text-[10px] font-mono text-amber-400 uppercase tracking-widest block font-bold">Focus Strategy</span>
            <p className="text-xs text-zinc-300 mt-1.5 leading-relaxed italic">
              {aiInsight || "Click &lsquo;Sync AI Hub&rsquo; to query Gemini and generate hyper-targeted productivity strategies centered on editing streams, study flow, and creator priorities."}
            </p>
          </div>

          {/* AI Focus Tip */}
          {focusTip && (
            <div className="bg-emerald-950/20 border border-emerald-500/20 rounded-xl p-3">
              <span className="text-[10px] font-mono text-emerald-400 uppercase tracking-wider block font-bold">Workspace Tip</span>
              <p className="text-xs text-zinc-300 mt-1 leading-relaxed">
                {focusTip}
              </p>
            </div>
          )}

          {/* Suggested Recommendations (from AI) */}
          <div className="space-y-2 mt-2">
            <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest block font-semibold">Gemini Suggested Sprints</span>
            {aiRecommendations && aiRecommendations.length > 0 ? (
              aiRecommendations.map((rec, i) => (
                <div 
                  key={i} 
                  className="bg-zinc-950/30 border border-white/5 rounded-lg p-2.5 flex flex-col justify-between items-start gap-1 text-[11px] hover:border-white/15 transition cursor-pointer group"
                  onClick={() => onAddTask({
                    title: rec.title,
                    completed: false,
                    priority: rec.priority,
                    category: rec.category,
                    dueDate: new Date().toISOString().split("T")[0],
                    estimatedMin: rec.estimatedMinutes
                  })}
                >
                  <div className="flex items-center justify-between w-full">
                    <span className="font-medium text-white group-hover:text-indigo-300 transition truncate">{rec.title}</span>
                    <span className="text-[9px] font-mono bg-indigo-500/15 text-indigo-400 px-1 ml-1 rounded uppercase">{rec.category}</span>
                  </div>
                  <span className="text-zinc-400 leading-snug line-clamp-2 mt-0.5">{rec.reason}</span>
                  <div className="flex justify-between items-center w-full mt-1.5 text-[10px] text-zinc-500">
                    <span className="font-mono">Time: {rec.estimatedMinutes}m</span>
                    <span className="text-indigo-400 font-bold group-hover:underline flex items-center gap-0.5">
                      + Add to board
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-xs text-zinc-600 text-center py-6 border border-dashed border-white/5 rounded-lg">
                Query AI model to fetch dynamic workflow task recommendations
              </div>
            )}
          </div>
        </div>

        <div className="pt-4 border-t border-white/5 text-[10px] font-mono text-zinc-600 text-center">
          Powered by Google Gemini 3.5 &bull; Realtime analysis
        </div>
      </div>
    </div>
  );
}
