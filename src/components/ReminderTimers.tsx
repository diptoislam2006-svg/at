import React, { useState, useEffect, useRef } from "react";
import { Bell, Clock, Play, Pause, RotateCcw, AlertTriangle, Sparkles, Volume2, VolumeX, Eye } from "lucide-react";
import { Reminder } from "../types";
import { playChimeSound, playAlertSound, playFocusBackgroundNoise } from "../utils/audio";

interface ReminderTimersProps {
  reminders: Reminder[];
  onAddReminder: (reminder: Omit<Reminder, "id">) => void;
  onToggleReminder: (id: string) => void;
  onDeleteReminder: (id: string) => void;
  activeFocusMode: boolean;
  onToggleFocusMode: (active: boolean) => void;
}

export function ReminderTimers({
  reminders,
  onAddReminder,
  onToggleReminder,
  onDeleteReminder,
  activeFocusMode,
  onToggleFocusMode,
}: ReminderTimersProps) {
  // Reminders Form
  const [newText, setNewText] = useState("");
  const [newTime, setNewTime] = useState("12:00");
  const [newDate, setNewDate] = useState("2026-05-22");
  const [newPriority, setNewPriority] = useState<"High" | "Medium" | "Low">("Medium");
  const [newRecurring, setNewRecurring] = useState<"none" | "daily" | "weekly">("none");

  // Pomodoro State
  const [pomoMinutes, setPomoMinutes] = useState(25);
  const [pomoSeconds, setPomoSeconds] = useState(0);
  const [pomoRunning, setPomoRunning] = useState(false);
  const [pomoMode, setPomoMode] = useState<"Work" | "Short Break" | "Long recess">("Work");
  const [noiseType, setNoiseType] = useState<"rain" | "waves" | "binaural" | "none">("none");

  const noiseStopperRef = useRef<(() => void) | null>(null);

  // Sound Synth playing toggle
  const [audioMuted, setAudioMuted] = useState(false);

  // Pomodoro Interval Timer
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (pomoRunning) {
      interval = setInterval(() => {
        if (pomoSeconds > 0) {
          setPomoSeconds(pomoSeconds - 1);
        } else if (pomoMinutes > 0) {
          setPomoMinutes(pomoMinutes - 1);
          setPomoSeconds(59);
        } else {
          // Timer finished! Play custom alert synth sound
          if (interval) clearInterval(interval);
          setPomoRunning(false);
          if (!audioMuted) {
            playAlertSound();
          }
          alert(`Focus block finished: Finished ${pomoMode} interval!`);
          
          // Switch automatically
          if (pomoMode === "Work") {
            setPomoMode("Short Break");
            setPomoMinutes(5);
          } else {
            setPomoMode("Work");
            setPomoMinutes(25);
          }
          setPomoSeconds(0);
        }
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [pomoRunning, pomoSeconds, pomoMinutes, pomoMode, audioMuted]);

  // Noise modulation listener
  useEffect(() => {
    // Stop current
    if (noiseStopperRef.current) {
      noiseStopperRef.current();
      noiseStopperRef.current = null;
    }

    if (pomoRunning && noiseType !== "none" && !audioMuted) {
      noiseStopperRef.current = playFocusBackgroundNoise(noiseType);
    }

    return () => {
      if (noiseStopperRef.current) {
        noiseStopperRef.current();
        noiseStopperRef.current = null;
      }
    };
  }, [pomoRunning, noiseType, audioMuted]);

  // Alarms Reminder polling time trigger
  useEffect(() => {
    const checkReminders = setInterval(() => {
      const now = new Date();
      const currentHHMM = `${now.getHours().toString().padStart(2, "0")}:${now.getMinutes().toString().padStart(2, "0")}`;
      
      reminders.forEach((r) => {
        if (!r.completed && r.time === currentHHMM) {
          onToggleReminder(r.id);
          if (!audioMuted) {
            playChimeSound();
          }
          alert(`Dashboard alert notification: ${r.text}`);
        }
      });
    }, 30000); // Check every 30 seconds

    return () => clearInterval(checkReminders);
  }, [reminders, onToggleReminder, audioMuted]);

  const handleCreateReminder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newText.trim()) return;

    onAddReminder({
      text: newText.trim(),
      time: newTime,
      priority: newPriority,
      completed: false,
      recurring: newRecurring,
      date: newDate,
    });
    setNewText("");
  };

  const handleResetPomo = () => {
    setPomoRunning(false);
    setPomoSeconds(0);
    if (pomoMode === "Work") {
      setPomoMinutes(25);
    } else if (pomoMode === "Short Break") {
      setPomoMinutes(5);
    } else {
      setPomoMinutes(15);
    }
  };

  return (
    <div className="w-full" id="timers-reminders">
      {/* 2. Custom Scheduled Reminders Panel */}
      <div className="w-full bg-zinc-900/40 border border-white/10 rounded-2xl p-6 backdrop-blur-xl flex flex-col justify-between min-h-[380px]">
        <div className="space-y-4">
          <div>
            <h3 className="text-sm font-semibold text-white tracking-tight flex items-center gap-1.5">
              <Bell className="w-4 h-4 text-emerald-400 animate-swing" />
              <span>Precision Reminders</span>
            </h3>
            <p className="text-[11px] text-zinc-500 mt-0.5 leading-tight">Prompt alerts with synthesized sonic chimes</p>
          </div>

          {/* Quick Add Form */}
          <form onSubmit={handleCreateReminder} className="space-y-2 bg-zinc-950/20 p-2.5 border border-white/5 rounded-xl">
            <div className="flex gap-1.5 flex-col md:flex-row">
              <input
                type="text"
                placeholder="Reminder text..."
                required
                className="flex-1 px-2.5 py-1 text-[11px] bg-zinc-950 border border-white/10 rounded-lg text-white placeholder:text-zinc-600 outline-none"
                value={newText}
                onChange={(e) => setNewText(e.target.value)}
              />
              <div className="flex gap-1">
                <input
                  type="date"
                  className="px-1.5 py-1 text-[11px] bg-zinc-950 border border-white/10 rounded-lg text-white outline-none"
                  value={newDate}
                  onChange={(e) => setNewDate(e.target.value)}
                />
                <input
                  type="time"
                  className="px-1.5 py-1 text-[11px] bg-zinc-950 border border-white/10 rounded-lg text-white outline-none"
                  value={newTime}
                  onChange={(e) => setNewTime(e.target.value)}
                />
              </div>
            </div>

            <div className="flex gap-2 items-center justify-between">
              <select
                className="px-1.5 py-0.5 bg-zinc-950 border border-white/10 rounded-lg text-white text-[10px] outline-none"
                value={newPriority}
                onChange={(e) => setNewPriority(e.target.value as any)}
              >
                <option value="High">🔥 High</option>
                <option value="Medium">⚡ Medium</option>
                <option value="Low">💤 Low</option>
              </select>

              <select
                className="px-1.5 py-0.5 bg-zinc-950 border border-white/10 rounded-lg text-white text-[10px] outline-none"
                value={newRecurring}
                onChange={(e) => setNewRecurring(e.target.value as any)}
              >
                <option value="none">Once</option>
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
              </select>

              <button
                type="submit"
                className="bg-emerald-600 hover:bg-emerald-500 font-bold px-3 py-1 rounded text-[10px] text-white transition active:scale-95 text-xs"
              >
                + Alert
              </button>
            </div>
          </form>

          {/* Active reminders list */}
          <div className="space-y-1.5 max-h-[160px] overflow-y-auto pr-1">
            {reminders.map((re) => (
              <div
                key={re.id}
                className={`flex items-center justify-between p-2 rounded-lg text-[11px] border transition ${
                  re.completed 
                    ? "bg-zinc-950/20 border-white/5 text-zinc-600" 
                    : "bg-zinc-950/40 border-white/5 text-zinc-300"
                }`}
              >
                <div className="flex items-center gap-2 truncate">
                  <span className={`w-1.5 h-1.5 rounded-full ${
                    re.priority === "High" ? "bg-rose-500" : re.priority === "Medium" ? "bg-amber-500" : "bg-zinc-500"
                  }`} />
                  <span className={`truncate leading-snug ${re.completed ? "line-through" : ""}`}>{re.text}</span>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {re.date && (
                    <span className="font-mono text-zinc-400 bg-zinc-950 px-1 py-0.5 rounded text-[9px] font-bold">
                      {re.date}
                    </span>
                  )}
                  <span className="font-mono text-zinc-500 bg-zinc-950 px-1 py-0.5 rounded text-[9px] font-bold">{re.time}</span>
                  <button
                    onClick={() => onDeleteReminder(re.id)}
                    className="text-zinc-600 hover:text-rose-400 p-0.5 rounded"
                  >
                    ×
                  </button>
                </div>
              </div>
            ))}

            {reminders.length === 0 && (
              <div className="text-center py-6 text-zinc-600 text-[11px]">
                No alert hooks queued.
              </div>
            )}
          </div>
        </div>

        <div className="pt-3 border-t border-white/5 text-[9px] text-zinc-500 font-mono text-center uppercase tracking-wider">
          Alert system binds sound & popup notifications
        </div>
      </div>
    </div>
  );
}
