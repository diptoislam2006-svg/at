import React, { useState, useEffect, useRef } from "react";
import { Search, Compass, CheckSquare, FileText, Calendar, Bell, Sliders } from "lucide-react";
import { Task, Note, CalendarEvent, Reminder } from "../types";

interface GlobalSearchProps {
  tasks: Task[];
  notes: Note[];
  events: CalendarEvent[];
  reminders: Reminder[];
  isOpen: boolean;
  onClose: () => void;
  onSelectAction: (type: "task" | "note" | "calendar" | "reminder" | "pomodoro", id?: string) => void;
}

export function GlobalSearch({
  tasks,
  notes,
  events,
  reminders,
  isOpen,
  onClose,
  onSelectAction,
}: GlobalSearchProps) {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        if (isOpen) onClose();
        else onClose(); // parent handles toggle
      }
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      setTimeout(() => inputRef.current?.focus(), 150);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  // Filter items
  const filteredTasks = query
    ? tasks.filter((t) => t.title.toLowerCase().includes(query.toLowerCase()))
    : tasks.slice(0, 3);
  const filteredNotes = query
    ? notes.filter((n) => n.title.toLowerCase().includes(query.toLowerCase()) || n.content.toLowerCase().includes(query.toLowerCase()))
    : notes.slice(0, 3);
  const filteredEvents = query
    ? events.filter((e) => e.title.toLowerCase().includes(query.toLowerCase()))
    : events.slice(0, 3);
  const filteredReminders = query
    ? reminders.filter((r) => r.text.toLowerCase().includes(query.toLowerCase()))
    : reminders.slice(0, 3);

  const totalResults =
    filteredTasks.length + filteredNotes.length + filteredEvents.length + filteredReminders.length;

  return (
    <div 
      className="fixed inset-0 z-50 flex items-start justify-center pt-[10vh] px-4 bg-black/60 backdrop-blur-md transition-opacity duration-300"
      id="global-search-overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div 
        ref={containerRef}
        className="w-full max-w-2xl overflow-hidden rounded-2xl border border-white/10 bg-zinc-900/90 shadow-2xl shadow-black/80 backdrop-blur-xl animate-in fade-in zoom-in-95 duration-200"
        id="global-search-container"
      >
        {/* Search Input */}
        <div className="flex items-center gap-3 px-4 py-3 border-b border-white/10">
          <Search className="w-5 h-5 text-zinc-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            className="w-full text-base text-white bg-transparent outline-none placeholder:text-zinc-500"
            placeholder="Type to search tasks, notes, schedule, timers..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <div className="flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] uppercase font-mono tracking-wider bg-white/5 border border-white/10 text-zinc-400 shrink-0">
            Esc
          </div>
        </div>

        {/* Results Area */}
        <div className="max-h-[60vh] overflow-y-auto p-2 space-y-4 scrollbar-thin scrollbar-thumb-zinc-800">
          {query === "" && (
            <div className="px-3 py-1 text-[11px] font-mono tracking-wider text-zinc-400 uppercase">
              Quick Navigation Actions
            </div>
          )}

          {/* Core Command Shortcuts */}
          {query === "" && (
            <div className="grid grid-cols-2 gap-1 px-1">
              <button
                onClick={() => { onSelectAction("pomodoro"); onClose(); }}
                className="flex items-center gap-3 w-full p-2.5 rounded-xl hover:bg-white/5 text-zinc-300 hover:text-white text-left text-sm transition"
              >
                <Compass className="w-4 h-4 text-rose-400" />
                <span>Launch Concentration Pomodoro</span>
              </button>
              <button
                onClick={() => { onSelectAction("task"); onClose(); }}
                className="flex items-center gap-3 w-full p-2.5 rounded-xl hover:bg-white/5 text-zinc-300 hover:text-white text-left text-sm transition"
              >
                <CheckSquare className="w-4 h-4 text-blue-400" />
                <span>Add Custom Sprint Task</span>
              </button>
            </div>
          )}

          {/* Task Results */}
          {filteredTasks.length > 0 && (
            <div>
              <div className="px-3 py-1 text-[11px] font-mono tracking-wider text-zinc-500 uppercase flex items-center justify-between">
                <span>Tasks ({filteredTasks.length})</span>
                <CheckSquare className="w-3.5 h-3.5 text-blue-400" />
              </div>
              <div className="mt-1 space-y-0.5">
                {filteredTasks.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => { onSelectAction("task", t.id); onClose(); }}
                    className="flex items-center justify-between w-full px-3 py-2 rounded-lg hover:bg-white/5 text-left text-sm text-zinc-300 hover:text-white transition group"
                  >
                    <div className="flex items-center gap-2.5 truncate">
                      <div className={`w-2 h-2 rounded-full ${t.completed ? "bg-emerald-500" : "bg-zinc-500"}`} />
                      <span className={t.completed ? "line-through text-zinc-500" : ""}>{t.title}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-400">{t.category}</span>
                      <span className={`text-[10px] font-mono font-bold ${
                        t.priority === "High" ? "text-rose-400" : t.priority === "Medium" ? "text-amber-400" : "text-zinc-400"
                      }`}>{t.priority}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Note Results */}
          {filteredNotes.length > 0 && (
            <div>
              <div className="px-3 py-1 text-[11px] font-mono tracking-wider text-zinc-500 uppercase flex items-center justify-between">
                <span>Notes / Notebooks ({filteredNotes.length})</span>
                <FileText className="w-3.5 h-3.5 text-purple-400" />
              </div>
              <div className="mt-1 space-y-0.5">
                {filteredNotes.map((n) => (
                  <button
                    key={n.id}
                    onClick={() => { onSelectAction("note", n.id); onClose(); }}
                    className="flex flex-col gap-0.5 w-full px-3 py-2 rounded-lg hover:bg-white/5 text-left text-sm text-zinc-300 hover:text-white transition"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-medium truncate">{n.title || "Untitled Note"}</span>
                      {n.pinned && <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-300">Pinned</span>}
                    </div>
                    <span className="text-xs text-zinc-500 line-clamp-1">{n.content}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Calendar Event Results */}
          {filteredEvents.length > 0 && (
            <div>
              <div className="px-3 py-1 text-[11px] font-mono tracking-wider text-zinc-500 uppercase flex items-center justify-between">
                <span>Schedule & Events ({filteredEvents.length})</span>
                <Calendar className="w-3.5 h-3.5 text-indigo-400" />
              </div>
              <div className="mt-1 space-y-0.5">
                {filteredEvents.map((e) => (
                  <button
                    key={e.id}
                    onClick={() => { onSelectAction("calendar", e.id); onClose(); }}
                    className="flex justify-between items-center w-full px-3 py-2 rounded-lg hover:bg-white/5 text-left text-sm text-zinc-300 hover:text-white transition"
                  >
                    <div className="flex items-center gap-2.5 truncate">
                      <span className="text-zinc-500 font-mono text-xs">{e.startTime}</span>
                      <span className="truncate">{e.title}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono text-zinc-500">{e.date}</span>
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-400">{e.category}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Reminder Results */}
          {filteredReminders.length > 0 && (
            <div>
              <div className="px-3 py-1 text-[11px] font-mono tracking-wider text-zinc-500 uppercase flex items-center justify-between">
                <span>Reminders ({filteredReminders.length})</span>
                <Bell className="w-3.5 h-3.5 text-emerald-400" />
              </div>
              <div className="mt-1 space-y-0.5">
                {filteredReminders.map((r) => (
                  <button
                    key={r.id}
                    onClick={() => { onSelectAction("reminder", r.id); onClose(); }}
                    className="flex items-center justify-between w-full px-3 py-2 rounded-lg hover:bg-white/5 text-left text-sm text-zinc-300 hover:text-white transition"
                  >
                    <span className={`truncate ${r.completed ? "line-through text-zinc-500" : ""}`}>{r.text}</span>
                    <div className="flex items-center gap-1.5 text-zinc-500 text-xs">
                      <ClockIcon className="w-3 h-3 text-zinc-500" />
                      <span>{r.time}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {totalResults === 0 && (
            <div className="text-center py-8 text-zinc-500">
              No index matches found for &ldquo;{query}&rdquo;
            </div>
          )}
        </div>

        {/* Footer command helper */}
        <div className="flex items-center justify-between px-4 py-2 bg-black/40 border-t border-white/5 text-[10px] font-mono text-zinc-500">
          <div className="flex items-center gap-3">
            <span>↑↓ Navigation</span>
            <span>Enter Select</span>
          </div>
          <div>Spotlight Index Mode</div>
        </div>
      </div>
    </div>
  );
}

function ClockIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={1.5}
      stroke="currentColor"
      {...props}
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
    </svg>
  );
}
