import React from "react";
import { FileText, Printer, ShieldAlert, X, ChevronDown, CheckSquare, Calendar, Bell, FileSignature, HelpCircle } from "lucide-react";
import { Task, Note, CalendarEvent, Reminder, WorkspaceConfig } from "../types";

interface PrintPDFReportProps {
  isOpen: boolean;
  onClose: () => void;
  tasks: Task[];
  notes: Note[];
  events: CalendarEvent[];
  reminders: Reminder[];
  config: WorkspaceConfig;
}

export function PrintPDFReport({
  isOpen,
  onClose,
  tasks,
  notes,
  events,
  reminders,
  config,
}: PrintPDFReportProps) {
  if (!isOpen) return null;

  const generatedAt = new Date().toLocaleString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZoneName: "short"
  });

  const completedTasks = tasks.filter((t) => t.completed);
  const pendingTasks = tasks.filter((t) => !t.completed);

  const handleTriggerPrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
      {/* Container */}
      <div className="w-full max-w-4xl h-[90vh] bg-zinc-900 border border-white/10 rounded-2xl shadow-2xl flex flex-col justify-between overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        {/* Modal Controller Bar - Hidden when printing */}
        <div className="flex items-center justify-between p-4 border-b border-white/10 bg-zinc-950/80 screen-only">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-indigo-400" />
            <div>
              <span className="text-sm font-bold text-white tracking-tight block">Aether Document Center</span>
              <span className="text-[10px] text-zinc-500 font-mono">Export premium, vectorized PDF productivity summaries</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleTriggerPrint}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-indigo-600/10 active:scale-95 transition flex items-center gap-2"
            >
              <Printer className="w-4 h-4" />
              <span>Pave PDF Print</span>
            </button>
            <button
              onClick={onClose}
              className="p-1 px-3 text-xs text-zinc-400 hover:text-white transition"
            >
              Close Print Preview
            </button>
          </div>
        </div>

        {/* Printable Paper Canvas */}
        <div 
          className="flex-1 p-8 md:p-12 overflow-y-auto bg-zinc-950 text-white scrollbar-thin print:bg-white print:text-black print:p-0 print:overflow-visible pr-3" 
          id="export-document-canvas"
        >
          {/* Cover Page Frame */}
          <div className="min-h-[70vh] flex flex-col justify-between border-b border-zinc-800 pb-12 print:border-zinc-300 print:min-h-[90vh]">
            <div className="space-y-3">
              <span className="text-[11px] font-mono tracking-widest text-indigo-400 uppercase font-black uppercase text-xs print:text-indigo-700">Enterprise High-Fidelity Report</span>
              <h1 className="text-4xl md:text-5xl font-black tracking-tight text-white mt-1 leading-none print:text-black">
                AETHER PRODUCTIVITY REPORT & SUMMARY
              </h1>
              <p className="text-sm text-zinc-400 max-w-xl leading-relaxed print:text-zinc-600 mt-2">
                Unified analytics digest encompassing high-priority creative video blocks, academic lesson sprints, and system-wide task execution metrics. Generated natively via Google Gemini AI engine.
              </p>
            </div>

            {/* Profile Block */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 py-8 border-t border-b border-zinc-800/60 print:border-zinc-300">
              <div>
                <span className="text-[10px] font-mono text-zinc-500 uppercase block">Account Identity</span>
                <span className="text-sm font-bold text-white block print:text-zinc-800">{config.username}</span>
              </div>
              <div>
                <span className="text-[10px] font-mono text-zinc-500 uppercase block">Generated At</span>
                <span className="text-xs text-white block print:text-zinc-800">{generatedAt}</span>
              </div>
              <div>
                <span className="text-[10px] font-mono text-zinc-500 uppercase block">Sprint Accomplishment</span>
                <span className="text-sm font-black text-emerald-400 block print:text-emerald-700">{completedTasks.length} Done</span>
              </div>
              <div>
                <span className="text-[10px] font-mono text-zinc-500 uppercase block">Pending Sprints</span>
                <span className="text-sm font-black text-indigo-400 block print:text-indigo-700">{pendingTasks.length} Active</span>
              </div>
            </div>

            <div className="text-[10px] font-mono text-zinc-600 print:text-zinc-400">
              Aether Core Productivity Operating System &bull; Confidential Personal Digest
            </div>
          </div>

          {/* Section: Sprint Tasks */}
          <div className="py-8 border-b border-zinc-800/60 space-y-4 print:border-zinc-200">
            <h2 className="text-xl font-bold tracking-tight text-white flex items-center gap-2 print:text-black">
              <CheckSquare className="w-5 h-5 text-indigo-400 print:text-indigo-600 shrink-0" />
              <span>Sprint Task Matrix Log</span>
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Completed Tasks */}
              <div className="space-y-2">
                <span className="text-[11px] font-mono text-emerald-400 uppercase tracking-wider block font-bold print:text-emerald-700">Completed Sprint Tasks</span>
                <div className="space-y-1.5">
                  {completedTasks.map((t) => (
                    <div key={t.id} className="text-xs bg-zinc-900/50 p-2.5 rounded-lg border border-zinc-800 flex justify-between items-center print:border-zinc-200 print:bg-zinc-50">
                      <span className="truncate text-zinc-300 print:text-zinc-800 leading-tight">{t.title}</span>
                      <span className="text-[9px] font-mono uppercase bg-emerald-500/10 text-emerald-400 px-1.5 py-0.5 rounded ml-1 shrink-0">Done</span>
                    </div>
                  ))}
                  {completedTasks.length === 0 && (
                    <span className="text-xs text-zinc-500 italic block">No tasks successfully committed today.</span>
                  )}
                </div>
              </div>

              {/* Pending Tasks */}
              <div className="space-y-2">
                <span className="text-[11px] font-mono text-indigo-400 uppercase tracking-wider block font-bold print:text-indigo-700">Open Milestones Sprints</span>
                <div className="space-y-1.5">
                  {pendingTasks.map((t) => (
                    <div key={t.id} className="text-xs bg-zinc-900/50 p-2.5 rounded-lg border border-zinc-800 flex justify-between items-center print:border-zinc-200 print:bg-zinc-50">
                      <span className="truncate text-zinc-300 print:text-zinc-800 leading-tight">{t.title}</span>
                      <span className={`text-[9px] font-mono uppercase px-1.5 py-0.5 rounded ml-2 shrink-0 ${
                        t.priority === "High" ? "bg-rose-500/10 text-rose-400 print:text-rose-700" : "bg-zinc-800 text-zinc-400"
                      }`}>{t.priority}</span>
                    </div>
                  ))}
                  {pendingTasks.length === 0 && (
                    <span className="text-xs text-zinc-500 italic block">Complete board clearances! Outstanding work.</span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Section: Active Notes & Codex summaries */}
          <div className="py-8 border-b border-zinc-800/60 space-y-4 print:border-zinc-200">
            <h2 className="text-xl font-bold tracking-tight text-white flex items-center gap-2 print:text-black">
              <FileSignature className="w-5 h-5 text-purple-400 print:text-purple-600 shrink-0" />
              <span>Notes & Knowledge Digest Summaries</span>
            </h2>

            <div className="space-y-4">
              {notes.slice(0, 3).map((n) => (
                <div key={n.id} className="bg-zinc-900/30 p-4 border border-zinc-800 rounded-xl space-y-2 print:border-zinc-200 print:bg-zinc-50">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-bold text-white print:text-black truncate leading-tight">{n.title || "Untitled note"}</span>
                    <span className="text-[9px] font-mono text-zinc-500">{new Date(n.updatedAt).toLocaleDateString()}</span>
                  </div>
                  <p className="text-xs text-zinc-400 print:text-zinc-700 line-clamp-2 leading-relaxed">{n.content || "Empty content descriptor..."}</p>
                  
                  {n.summaryData && (
                    <div className="text-xs bg-purple-950/15 p-3 rounded border border-purple-500/10 text-zinc-300 leading-relaxed italic print:border-zinc-300 print:bg-zinc-100 print:text-zinc-800">
                      <strong>AI Summary synopsis:</strong> {n.summaryData.summary}
                    </div>
                  )}
                </div>
              ))}
              {notes.length === 0 && (
                <span className="text-xs text-zinc-500">No notes written in database. Secure active files.</span>
              )}
            </div>
          </div>

          {/* Section: Events Calendar & Reminders */}
          <div className="py-8 space-y-4">
            <h2 className="text-xl font-bold tracking-tight text-white flex items-center gap-2 print:text-black">
              <Calendar className="w-5 h-5 text-indigo-400 print:text-indigo-600 shrink-0" />
              <span>Paved Calendar Matrix Timeline</span>
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Event slot timeline list */}
              <div className="space-y-2">
                <span className="text-[11px] font-mono text-indigo-400 uppercase block font-bold print:text-indigo-700">Scheduled Milestones Slots</span>
                <div className="space-y-1.5">
                  {events.map((e) => (
                    <div key={e.id} className="text-xs bg-zinc-900/50 p-2.5 rounded-lg border border-zinc-800 space-y-1 print:border-zinc-200 print:bg-zinc-50">
                      <div className="flex justify-between items-center text-[10px] font-mono text-zinc-400">
                        <span>{e.date} &bull; {e.startTime} - {e.endTime}</span>
                        <span className="font-bold uppercase tracking-wider">{e.category}</span>
                      </div>
                      <p className="font-semibold text-white print:text-black truncate leading-tight">{e.title}</p>
                    </div>
                  ))}
                  {events.length === 0 && (
                    <span className="text-xs text-zinc-500 italic block">No schedule events populated in calendar.</span>
                  )}
                </div>
              </div>

              {/* Reminders list */}
              <div className="space-y-2">
                <span className="text-[11px] font-mono text-emerald-400 uppercase block font-bold print:text-emerald-700">Alarms & Precision Prompts</span>
                <div className="space-y-1.5">
                  {reminders.map((r) => (
                    <div key={r.id} className="text-xs bg-zinc-900/50 p-2.5 rounded-lg border border-zinc-800 flex justify-between items-center print:border-zinc-200 print:bg-zinc-50">
                      <span className="text-zinc-300 print:text-zinc-800 truncate leading-tight">{r.text}</span>
                      <span className="text-[10px] font-mono bg-zinc-950 px-1.5 py-0.5 rounded text-zinc-500 font-bold ml-1 shrink-0">{r.time}</span>
                    </div>
                  ))}
                  {reminders.length === 0 && (
                    <span className="text-xs text-zinc-500 italic block">No reminds populated in system alerts.</span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Controller Footer - Hidden when printing */}
        <div className="p-4 bg-zinc-950/80 border-t border-white/10 flex justify-between items-center text-[10px] font-mono text-zinc-500 screen-only">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-3.5 h-3.5 text-indigo-400" />
            <span>Document outputs auto-reformat dynamically under browser print rules.</span>
          </div>
          <div>Page 1 of 1</div>
        </div>
      </div>
    </div>
  );
}
