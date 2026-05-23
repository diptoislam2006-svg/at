import React, { useState, useEffect } from "react";
import { Calendar, Clock, Plus, Trash2, RefreshCw, AlertCircle, Key, Check } from "lucide-react";
import { CalendarEvent, Task } from "../types";
import { initAuth, googleSignIn, logout } from "../utils/firebaseAuth";

interface CalendarScheduleProps {
  events: CalendarEvent[];
  tasks: Task[];
  onAddEvent: (event: Omit<CalendarEvent, "id">) => void;
  onDeleteEvent: (id: string) => void;
  aiLoading: boolean;
  onOptimizeSchedule: () => void;
  aiTimeline: Array<{
    time: string;
    blockType: string;
    activity: string;
    energyLevel: "High" | "Medium" | "Low";
  }>;
  aiRationale?: string;
  aiMusicFocus?: string;
}

export function CalendarSchedule({
  events,
  tasks,
  onAddEvent,
  onDeleteEvent,
  aiLoading,
  onOptimizeSchedule,
  aiTimeline,
  aiRationale,
  aiMusicFocus,
}: CalendarScheduleProps) {
  const [view, setView] = useState<"month" | "timeline">("timeline");
  
  // Google Calendar Integration states
  const [googleAccessToken, setGoogleAccessToken] = useState<string | null>(null);
  const [googleUser, setGoogleUser] = useState<any>(null);
  const [syncStatus, setSyncStatus] = useState<"idle" | "syncing" | "success" | "error">("idle");
  const [calendarApiError, setCalendarApiError] = useState<string | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [cloudEvents, setCloudEvents] = useState<CalendarEvent[]>([]);

  // New event form state
  const [newTitle, setNewTitle] = useState("");
  const [newDate, setNewDate] = useState("2026-05-22");
  const [newStartTime, setNewStartTime] = useState("09:00");
  const [newEndTime, setNewEndTime] = useState("10:30");
  const [newCategory, setNewCategory] = useState<"Study" | "Editing" | "Shoot" | "Meeting" | "Personal">("Editing");
  const [newNotes, setNewNotes] = useState("");

  const weeksDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  // Pre-configured category colors
  const catColors = {
    Study: "indigo",
    Editing: "orange",
    Shoot: "rose",
    Meeting: "violet",
    Personal: "emerald",
  };

  // Sign-in profile initialization and auto-pull
  useEffect(() => {
    const unsubscribe = initAuth(
      async (user, token) => {
        setGoogleUser(user);
        setGoogleAccessToken(token);
        fetchCalendarEventsFromApi(token);
      },
      () => {
        setGoogleUser(null);
        setGoogleAccessToken(null);
        setCloudEvents([]);
      }
    );
    return () => unsubscribe();
  }, []);

  // Fetch events using Google Calendar API (primary calendar)
  const fetchCalendarEventsFromApi = async (token: string) => {
    setSyncStatus("syncing");
    setCalendarApiError(null);
    try {
      const timeMin = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
      const url = `https://www.googleapis.com/calendar/v3/calendars/primary/events?singleEvents=true&orderBy=startTime&timeMin=${encodeURIComponent(timeMin)}`;
      
      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (!res.ok) {
        throw new Error(`Google Calendar request was rejected with status: ${res.status}`);
      }

      const data = await res.json();
      if (data.items && Array.isArray(data.items)) {
        const mapped: CalendarEvent[] = data.items.map((gEvent: any) => {
          const startDateTime = gEvent.start?.dateTime || gEvent.start?.date || "";
          const endDateTime = gEvent.end?.dateTime || gEvent.end?.date || "";
          
          const datePart = startDateTime.split("T")[0] || "2026-05-22";
          const startTimePart = startDateTime.includes("T") 
            ? startDateTime.split("T")[1].substring(0, 5) 
            : "00:00";
          const endTimePart = endDateTime.includes("T") 
            ? endDateTime.split("T")[1].substring(0, 5) 
            : "23:59";

          // Intelligently categorize event based on text matching
          let category: "Study" | "Editing" | "Shoot" | "Meeting" | "Personal" = "Personal";
          const summaryUpper = (gEvent.summary || "").toUpperCase();
          if (summaryUpper.includes("PROP") || summaryUpper.includes("PREMIERE") || summaryUpper.includes("EDIT") || summaryUpper.includes("CUT")) {
            category = "Editing";
          } else if (summaryUpper.includes("RESEARCH") || summaryUpper.includes("STUDY") || summaryUpper.includes("LEARN") || summaryUpper.includes("BOOK")) {
            category = "Study";
          } else if (summaryUpper.includes("SHOOT") || summaryUpper.includes("VIDEO") || summaryUpper.includes("CAMERA") || summaryUpper.includes("FILM")) {
            category = "Shoot";
          } else if (summaryUpper.includes("MEET") || summaryUpper.includes("ZOOM") || summaryUpper.includes("CALL") || summaryUpper.includes("SYNC")) {
            category = "Meeting";
          }

          return {
            id: `gcal-${gEvent.id}`,
            title: gEvent.summary || "Untitled Calendar Event",
            date: datePart,
            startTime: startTimePart,
            endTime: endTimePart,
            category,
            notes: gEvent.description || "",
            color: catColors[category],
          };
        });

        setCloudEvents(mapped);
        setSyncStatus("success");
      } else {
        setCloudEvents([]);
        setSyncStatus("success");
      }
    } catch (err: any) {
      console.error("Google Calendar api pull failed: ", err);
      setCalendarApiError(err.message || "Failed to establish a clear connection with Google Calendar server sync.");
      setSyncStatus("error");
    }
  };

  const handleLogin = async () => {
    setIsLoggingIn(true);
    setCalendarApiError(null);
    try {
      const result = await googleSignIn();
      if (result) {
        setGoogleUser(result.user);
        setGoogleAccessToken(result.accessToken);
        await fetchCalendarEventsFromApi(result.accessToken);
      }
    } catch (err: any) {
      console.error("Calendar login prompt rejected.", err);
      setCalendarApiError(err.message || "Sign-in overlay was dismissed or refused permissions.");
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      setGoogleUser(null);
      setGoogleAccessToken(null);
      setCloudEvents([]);
      setSyncStatus("idle");
    } catch (err) {
      console.error("Google disconnect error:", err);
    }
  };

  // Combine local and Google Calendar events (handling primary sort chronologically)
  const combinedEvents = [...events, ...cloudEvents];
  
  // Sort by date first, then by start time
  const sortedEvents = [...combinedEvents].sort((a, b) => {
    const valA = `${a.date}T${a.startTime}`;
    const valB = `${b.date}T${b.startTime}`;
    return valA.localeCompare(valB);
  });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    // Check end time greater than start time validation helper
    if (newEndTime < newStartTime) {
      alert("Invalid selection: Event cannot terminate prior to its configured commencement hour.");
      return;
    }

    if (googleAccessToken) {
      setSyncStatus("syncing");
      try {
        const startISO = `${newDate}T${newStartTime}:00`;
        const endISO = `${newDate}T${newEndTime}:00`;
        const userTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";

        const res = await fetch("https://www.googleapis.com/calendar/v3/calendars/primary/events", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${googleAccessToken}`
          },
          body: JSON.stringify({
            summary: newTitle.trim(),
            description: newNotes || "Created via Cinematic Workspace application.",
            start: {
              dateTime: startISO,
              timeZone: userTimeZone
            },
            end: {
              dateTime: endISO,
              timeZone: userTimeZone
            }
          })
        });

        if (!res.ok) {
          throw new Error(`Google Calendar API rejected post command: ${res.status}`);
        }

        // Successfully created, fetch updated calendar list
        await fetchCalendarEventsFromApi(googleAccessToken);
        setNewTitle("");
        setNewNotes("");
        setSyncStatus("success");
      } catch (err: any) {
        console.error("Failed to insert event to Google Calendar.", err);
        setCalendarApiError(err.message || "Could not push event online. Event falls back in workspace state.");
        setSyncStatus("error");
        
        // Push locally as fallback
        onAddEvent({
          title: newTitle.trim(),
          date: newDate,
          startTime: newStartTime,
          endTime: newEndTime,
          category: newCategory,
          notes: newNotes,
          color: catColors[newCategory],
        });
        setNewTitle("");
        setNewNotes("");
      }
    } else {
      // Offline fallback
      onAddEvent({
        title: newTitle.trim(),
        date: newDate,
        startTime: newStartTime,
        endTime: newEndTime,
        category: newCategory,
        notes: newNotes,
        color: catColors[newCategory],
      });
      setNewTitle("");
      setNewNotes("");
    }
  };

  const handleDelete = async (id: string) => {
    if (id.startsWith("gcal-")) {
      const realGcalId = id.replace("gcal-", "");
      // Mandatory warning dialog: Always include an explicit user confirmation dialog before updating or deleting
      const confirmed = window.confirm(
        "Are you sure you want to delete this Google Calendar event? This action will permanently modify your Google Calendar data."
      );
      if (!confirmed) return;

      if (googleAccessToken) {
        setSyncStatus("syncing");
        try {
          const res = await fetch(`https://www.googleapis.com/calendar/v3/calendars/primary/events/${realGcalId}`, {
            method: "DELETE",
            headers: { Authorization: `Bearer ${googleAccessToken}` }
          });

          if (!res.ok) {
            throw new Error(`Google Calendar API rejected delete with status: ${res.status}`);
          }
          
          await fetchCalendarEventsFromApi(googleAccessToken);
          setSyncStatus("success");
        } catch (err: any) {
          console.error("Failed to remove Google Calendar event.", err);
          setCalendarApiError(err.message || "Failed to delete from live Google Calendar server.");
          setSyncStatus("error");
        }
      }
    } else {
      // Delete from local store
      onDeleteEvent(id);
    }
  };

  // Monthly dates computer
  const renderMonthDays = () => {
    const days = [];
    // May 2026 has Wednesday 1st (index 5 for Sun-started indexing)
    for (let i = 0; i < 5; i++) {
      days.push(<div key={`empty-${i}`} className="min-h-[70px] bg-zinc-950/20 border border-white/5 opacity-40" />);
    }

    for (let d = 1; d <= 31; d++) {
      const dateString = `2026-05-${d.toString().padStart(2, "0")}`;
      const dayEvents = sortedEvents.filter((e) => e.date === dateString);

      days.push(
        <div key={d} className="min-h-[70px] bg-zinc-950/40 border border-white/5 p-1 flex flex-col justify-between group hover:bg-zinc-900/50 transition">
          <div className="flex justify-between items-center">
            <span className="text-[11px] font-mono text-zinc-500 font-bold group-hover:text-white transition">{d}</span>
            {dayEvents.some(e => e.id.startsWith("gcal-")) && (
              <span className="w-1.5 h-1.5 bg-amber-400 rounded-full" title="Contains Google Calendar Sync coordinates" />
            )}
          </div>
          
          <div className="space-y-0.5 max-h-[45px] overflow-y-auto">
            {dayEvents.map((ev) => (
              <div
                key={ev.id}
                className={`text-[9px] px-1 py-0.5 rounded border truncate font-medium ${
                  ev.id.startsWith("gcal-")
                    ? "bg-amber-400/10 border-amber-400/20 text-amber-200"
                    : `border-${ev.color}-500/20 bg-${ev.color}-500/10 text-white`
                }`}
                title={ev.id.startsWith("gcal-") ? `Google Cal: ${ev.title}` : ev.title}
              >
                {ev.title}
              </div>
            ))}
          </div>
        </div>
      );
    }
    return days;
  };

  return (
    <div className="w-full" id="calendar-planner">
      {/* View/Add Scheduler Panel */}
      <div className="w-full bg-zinc-900/40 border border-white/10 rounded-2xl p-6 backdrop-blur-xl flex flex-col justify-between h-[510px]">
        <div>
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
            <div>
              <h2 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
                <Calendar className="w-5 h-5 text-indigo-400" />
                <span>Cinematic Timeline</span>
              </h2>
              <p className="text-xs text-zinc-400 animate-pulse">Sync real-time shooting blocks, research tasks, and schedules</p>
            </div>

            {/* Google Calendar Authentication and Status Sync Deck */}
            <div className="flex flex-wrap items-center gap-2 text-xs">
              {googleAccessToken ? (
                <div className="flex items-center gap-2.5 bg-indigo-500/15 border border-indigo-500/30 px-3 py-1.5 rounded-xl">
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                  <span className="text-[10px] text-indigo-200 font-mono font-medium truncate max-w-[120px]">
                    Syncd: {googleUser?.email || "Google Active"}
                  </span>
                  <button
                    onClick={() => fetchCalendarEventsFromApi(googleAccessToken)}
                    disabled={syncStatus === "syncing"}
                    className="p-0.5 hover:text-white text-indigo-400 transition"
                    title="Manual refresh"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${syncStatus === "syncing" ? "animate-spin" : ""}`} />
                  </button>
                  <button
                    onClick={handleLogout}
                    className="text-[9px] text-zinc-400 hover:text-rose-400 uppercase tracking-wider font-extrabold transition border-l border-white/10 pl-2"
                  >
                    Disconnect
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={handleLogin}
                  disabled={isLoggingIn}
                  className="gsi-material-button bg-amber-500 hover:bg-amber-600 text-zinc-950 font-black px-3 py-1.5 rounded-xl text-[10px] uppercase tracking-wider transition duration-200 flex items-center gap-1.5 active:scale-95 cursor-pointer disabled:opacity-50"
                >
                  <Key className="w-3.5 h-3.5 shrink-0" />
                  <span>{isLoggingIn ? "Syncing Workspace..." : "Connect Live Calendar"}</span>
                </button>
              )}

              {/* Toggle View */}
              <div className="flex bg-zinc-950/60 p-0.5 rounded-lg border border-white/5 text-[10px] font-mono">
                <button
                  type="button"
                  onClick={() => setView("timeline")}
                  className={`px-2.5 py-1 rounded transition ${
                    view === "timeline" ? "bg-white/10 text-white font-bold" : "text-zinc-500 hover:text-white"
                  }`}
                >
                  Board Planner
                </button>
                <button
                  type="button"
                  onClick={() => setView("month")}
                  className={`px-2.5 py-1 rounded transition ${
                    view === "month" ? "bg-white/10 text-white font-bold" : "text-zinc-500 hover:text-white"
                  }`}
                >
                  Month View
                </button>
              </div>
            </div>
          </div>

          {/* Sandbox Warning notice if active */}
          {calendarApiError && (
            <div className="mb-3 bg-rose-500/10 border border-rose-500/20 rounded-xl p-3 flex gap-2.5 items-start text-left text-xs text-rose-300">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              <div>
                <span className="font-extrabold uppercase text-[10px] block tracking-wider">Sync Diagnostics</span>
                <p className="text-[10px] leading-relaxed text-zinc-400">
                  {calendarApiError}
                </p>
              </div>
            </div>
          )}

          {/* Quick Event Add Form */}
          <form onSubmit={handleCreate} className="mb-4 bg-zinc-950/20 p-3.5 border border-white/5 rounded-xl space-y-2 text-xs">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
              <input
                type="text"
                required
                className="col-span-1 md:col-span-1.5 px-3 py-1.5 bg-zinc-950 border border-white/10 rounded-lg text-white placeholder:text-zinc-600 focus:border-indigo-500 outline-none"
                placeholder={googleAccessToken ? "Create real Google Calendar event..." : "Event Title (e.g., Premiere Pro Cut assembly)"}
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
              />
              <select
                className="px-2 py-1.5 bg-zinc-950 border border-white/10 rounded-lg text-white outline-none focus:border-indigo-500"
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value as any)}
              >
                <option value="Editing">📀 Editing block</option>
                <option value="Shoot">🎥 Video Shoot</option>
                <option value="Study">📚 Study / Research</option>
                <option value="Meeting">💬 Meeting slot</option>
                <option value="Personal">🌿 Personal time</option>
              </select>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <input
                type="date"
                className="px-2 py-1.5 bg-zinc-950 border border-white/10 rounded-lg text-white outline-none focus:border-indigo-500"
                value={newDate}
                onChange={(e) => setNewDate(e.target.value)}
              />
              <input
                type="time"
                className="px-2 py-1.5 bg-zinc-950 border border-white/10 rounded-lg text-white outline-none focus:border-indigo-500"
                value={newStartTime}
                onChange={(e) => setNewStartTime(e.target.value)}
              />
              <input
                type="time"
                className="px-2 py-1.5 bg-zinc-950 border border-white/10 rounded-lg text-white outline-none focus:border-indigo-500"
                value={newEndTime}
                onChange={(e) => setNewEndTime(e.target.value)}
              />
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Add contextual details or location notes..."
                className="flex-1 px-3 py-1.5 bg-zinc-950 border border-white/10 rounded-lg text-white placeholder:text-zinc-600 outline-none focus:border-indigo-500"
                value={newNotes}
                onChange={(e) => setNewNotes(e.target.value)}
              />
              <button
                type="submit"
                className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-4 py-1.5 rounded-lg active:scale-95 transition"
              >
                + Schedule
              </button>
            </div>
          </form>

          {/* Render Month View */}
          {view === "month" ? (
            <div className="border border-white/5 rounded-xl overflow-hidden">
              <div className="grid grid-cols-7 bg-zinc-950/60 text-center py-1.5 border-b border-white/5 text-[10px] font-mono uppercase text-zinc-400 font-bold">
                {weeksDays.map((day) => (
                  <span key={day}>{day}</span>
                ))}
              </div>
              <div className="grid grid-cols-7 bg-zinc-950/10 max-h-[220px] overflow-y-auto">
                {renderMonthDays()}
              </div>
            </div>
          ) : (
            /* Render Timeline View list */
            <div className="space-y-2 max-h-[240px] overflow-y-auto pr-1 scrollbar-thin">
              {sortedEvents.map((ev) => {
                const isGoogleCal = ev.id.startsWith("gcal-");
                return (
                  <div
                    key={ev.id}
                    className={`flex items-center justify-between p-3.5 border rounded-xl hover:border-white/15 transition group ${
                      isGoogleCal 
                        ? "bg-amber-500/[0.04] border-amber-500/10" 
                        : "bg-zinc-950/50 border-white/5"
                    }`}
                  >
                    <div className="flex items-center gap-3.5 truncate">
                      <div className="flex flex-col items-center justify-center bg-zinc-950 px-2.5 py-1 rounded-lg border border-white/10 text-center shrink-0 min-w-[70px]">
                        <span className="text-[10px] uppercase font-mono font-bold text-indigo-400">{ev.startTime}</span>
                        <span className="text-[8px] font-mono text-zinc-500">{ev.endTime}</span>
                      </div>
                      
                      <div className="truncate text-left">
                        <h4 className="text-xs font-semibold text-white tracking-tight truncate flex items-center gap-1.5">
                          <span>{ev.title}</span>
                          {isGoogleCal && (
                            <span className="text-[8px] px-1.5 py-0.5 bg-amber-500/10 text-amber-300 font-mono uppercase rounded border border-amber-500/20 font-black animate-pulse">
                              Google Cal
                            </span>
                          )}
                        </h4>
                        <p className="text-[10px] text-zinc-500 truncate mt-0.5">{ev.notes || "No context descriptors included."}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-[9px] font-bold uppercase tracking-wider font-mono bg-zinc-800 text-zinc-400 px-2 py-0.5 rounded">
                        {ev.category}
                      </span>
                      <button
                        onClick={() => handleDelete(ev.id)}
                        className="text-zinc-500 hover:text-rose-400 p-1 rounded hover:bg-white/5 transition"
                        title={isGoogleCal ? "Remove real event from Google Calendar" : "Abort Event"}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}

              {sortedEvents.length === 0 && (
                <div className="text-center py-12 border border-dashed border-white/10 rounded-xl bg-zinc-950/10 text-zinc-500">
                  <span className="text-xs">Timeline slot completely unpaved. Plan custom tasks.</span>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="text-[9px] font-mono text-zinc-600 text-center uppercase tracking-wider border-t border-white/5 pt-3 flex items-center justify-center gap-1.5">
          <span>Daily milestones synced with local & Cloud Google accounts</span>
        </div>
      </div>
    </div>
  );
}
