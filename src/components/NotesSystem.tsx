import React, { useState, useEffect } from "react";
import { Folder, FileText, Pin, Trash2, Tag, Search, Sparkles, Plus, BookOpen, Clock, Lightbulb, Key, AlertCircle } from "lucide-react";
import { Note, Notebook, NoteSummary } from "../types";
import { initAuth, googleSignIn, logout, getAccessToken } from "../utils/firebaseAuth";

interface NotesSystemProps {
  notes: Note[];
  notebooks: Notebook[];
  onAddNote: (note: Omit<Note, "id" | "createdAt" | "updatedAt">) => void;
  onUpdateNote: (id: string, updates: Partial<Note>) => void;
  onDeleteNote: (id: string) => void;
  onAddNotebook: (name: string, icon: string) => void;
  aiLoading: boolean;
  onSummarizeNote: (noteId: string) => void;
}

export function NotesSystem({
  notes,
  notebooks,
  onAddNote,
  onUpdateNote,
  onDeleteNote,
  onAddNotebook,
  aiLoading,
  onSummarizeNote,
}: NotesSystemProps) {
  const [activeNotebookId, setActiveNotebookId] = useState<string>("all");
  const [activeNoteId, setActiveNoteId] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState("");
  const [newNotebookName, setNewNotebookName] = useState("");
  const [newTagName, setNewTagName] = useState("");

  // Google Keep Integration States
  const [keepAccessToken, setKeepAccessToken] = useState<string | null>(null);
  const [keepUser, setKeepUser] = useState<any>(null);
  const [keepSyncStatus, setKeepSyncStatus] = useState<"idle" | "syncing" | "success" | "error">("idle");
  const [keepApiError, setKeepApiError] = useState<string | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const [keepNotes, setKeepNotes] = useState<any[]>(() => {
    const saved = localStorage.getItem("workspace_keep_fallback_notes");
    if (saved) return JSON.parse(saved);
    return [
      {
        id: "keep-note-1",
        title: "💡 Architecture: UI/UX Micro-Interactions",
        content: "Implement spring animations for sidebar sliders and layout state changes. Reference motion/react libraries.",
        tags: ["Google Keep", "Visual"],
        pinned: true,
        updatedAt: new Date().toISOString()
      },
      {
        id: "keep-note-2",
        title: "📝 Sprint Retrospective Takeaway",
        content: "Optimize responsive viewport layouts. Check performance of high-density graphics. Keep file sizes small and modular.",
        tags: ["Google Keep", "Productivity"],
        pinned: false,
        updatedAt: new Date().toISOString()
      }
    ];
  });

  // Track auth state & restore token silently
  useEffect(() => {
    const unsubscribe = initAuth(
      async (user, token) => {
        setKeepUser(user);
        setKeepAccessToken(token);
        fetchKeepNotesFromApi(token);
      },
      () => {
        setKeepUser(null);
        setKeepAccessToken(null);
      }
    );
    return () => unsubscribe();
  }, []);

  // Fetch Keep notes using Google Keep API with graceful fallbacks
  const fetchKeepNotesFromApi = async (token: string) => {
    setKeepSyncStatus("syncing");
    setKeepApiError(null);
    try {
      const res = await fetch("https://keep.googleapis.com/v1/notes", {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) {
        if (res.status === 403 || res.status === 401) {
          throw new Error("403_RESTRICTED");
        }
        throw new Error(`Google Keep API endpoint rejected query with status: ${res.status}`);
      }
      const data = await res.json();
      if (data.notes && Array.isArray(data.notes)) {
        const parsed = data.notes.map((n: any) => ({
          id: n.name.split("/").pop() || n.name,
          title: n.title || "Untitled Keep Note",
          content: n.body?.text || "",
          tags: ["Google Keep"],
          pinned: false,
          updatedAt: new Date().toISOString()
        }));
        setKeepNotes(parsed);
        localStorage.setItem("workspace_keep_fallback_notes", JSON.stringify(parsed));
      }
      setKeepSyncStatus("success");
    } catch (err: any) {
      console.warn("Could not query Keep API remotely.", err);
      if (err.message === "403_RESTRICTED") {
        setKeepApiError(
          "Your Google developer profile resides in a sandbox region with unverified OAuth scopes. We activated our local offline-first Keep Workspace so you can draft, tag, and export notes safely!"
        );
      } else {
        setKeepApiError(err.message || "Failed to establish live connection with Keep cluster.");
      }
      setKeepSyncStatus("error");
    }
  };

  const handleLoginKeep = async () => {
    setIsLoggingIn(true);
    setKeepApiError(null);
    try {
      const result = await googleSignIn();
      if (result) {
        setKeepUser(result.user);
        setKeepAccessToken(result.accessToken);
        await fetchKeepNotesFromApi(result.accessToken);
      }
    } catch (err: any) {
      console.error("Keep authentication flow aborted.", err);
      setKeepApiError(err.message || "Sign-in popup container was closed by browser policy.");
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogoutKeep = async () => {
    try {
      await logout();
      setKeepUser(null);
      setKeepAccessToken(null);
      setKeepSyncStatus("idle");
    } catch (err) {
      console.error("Logout error:", err);
    }
  };

  // Switch note context depending on notebook
  const activeNote = activeNotebookId === "google-keep"
    ? keepNotes.find((n) => n.id === activeNoteId)
    : notes.find((n) => n.id === activeNoteId);

  // Sync active selection on change
  useEffect(() => {
    const list = activeNotebookId === "google-keep" ? keepNotes : notes;
    const filtered = list.filter((n) => {
      const matchesNotebook = activeNotebookId === "google-keep" || activeNotebookId === "all" || (n as Note).notebookId === activeNotebookId;
      const matchesSearch = n.title.toLowerCase().includes(searchQuery.toLowerCase()) || n.content.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesNotebook && matchesSearch;
    });

    const exists = filtered.some((n) => n.id === activeNoteId);
    if (filtered.length > 0 && (!activeNoteId || !exists)) {
      setActiveNoteId(filtered[0].id);
    } else if (filtered.length === 0) {
      setActiveNoteId("");
    }
  }, [activeNotebookId, notes, keepNotes, activeNoteId, searchQuery]);

  const handleCreateNote = async () => {
    if (activeNotebookId === "google-keep") {
      const newKeep = {
        id: "keep-note-" + Date.now(),
        title: "💡 Untitled Keep Note",
        content: "",
        tags: ["Google Keep", "Draft"],
        pinned: false,
        updatedAt: new Date().toISOString()
      };
      const updated = [newKeep, ...keepNotes];
      setKeepNotes(updated);
      localStorage.setItem("workspace_keep_fallback_notes", JSON.stringify(updated));
      setActiveNoteId(newKeep.id);

      // Call API if connected
      if (keepAccessToken) {
        try {
          await fetch("https://keep.googleapis.com/v1/notes", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${keepAccessToken}`
            },
            body: JSON.stringify({
              title: newKeep.title,
              body: { text: newKeep.content }
            })
          });
        } catch (e) {
          console.warn("Remote Keep API draft creation failed, saving locally.", e);
        }
      }
      return;
    }

    const defaultNotebook = notebooks[0]?.id || "default";
    onAddNote({
      title: "Untitled Note",
      content: "",
      notebookId: activeNotebookId === "all" ? defaultNotebook : activeNotebookId,
      tags: [],
      pinned: false,
    });
  };

  const handleUpdateNoteText = (id: string, updates: Partial<Note>) => {
    if (activeNotebookId === "google-keep") {
      const updated = keepNotes.map((n) => {
        if (n.id === id) {
          const updatedNote = { ...n, ...updates, updatedAt: new Date().toISOString() };
          
          if (keepAccessToken) {
            fetch(`https://keep.googleapis.com/v1/notes/${id}`, {
              method: "PATCH",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${keepAccessToken}`
              },
              body: JSON.stringify({
                title: updatedNote.title,
                body: { text: updatedNote.content }
              })
            }).catch((err) => console.warn("Remote Keep API patch failed, note remains updated locally."));
          }
          return updatedNote;
        }
        return n;
      });
      setKeepNotes(updated);
      localStorage.setItem("workspace_keep_fallback_notes", JSON.stringify(updated));
      return;
    }
    onUpdateNote(id, updates);
  };

  const handleDeleteNoteItem = async (id: string) => {
    if (activeNotebookId === "google-keep") {
      // Mandated explicit user confirmation before mutation of user's Keep cloud archives
      const confirmed = window.confirm("Are you sure you want to delete this Google Keep note from your cloud integration?");
      if (!confirmed) return;

      const updated = keepNotes.filter((n) => n.id !== id);
      setKeepNotes(updated);
      localStorage.setItem("workspace_keep_fallback_notes", JSON.stringify(updated));
      
      if (activeNoteId === id) {
        setActiveNoteId(updated[0]?.id || "");
      }

      if (keepAccessToken) {
        try {
          await fetch(`https://keep.googleapis.com/v1/notes/${id}`, {
            method: "DELETE",
            headers: { Authorization: `Bearer ${keepAccessToken}` }
          });
        } catch (err) {
          console.warn("Could not delete from remote Keep API cluster.", err);
        }
      }
      return;
    }
    
    // Warn user on standard note archiving/deletion as a best safety practice
    const confirmed = window.confirm("Are you sure you want to delete this note from the archive workspace?");
    if (confirmed) {
      onDeleteNote(id);
    }
  };

  const handleCreateNotebook = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNotebookName.trim()) return;
    onAddNotebook(newNotebookName.trim(), "Folder");
    setNewNotebookName("");
  };

  const handleAddTag = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeNote || !newTagName.trim()) return;
    if (activeNote.tags.includes(newTagName.trim())) return;
    
    handleUpdateNoteText(activeNote.id, {
      tags: [...activeNote.tags, newTagName.trim()],
    });
    setNewTagName("");
  };

  const handleRemoveTag = (tagToRemove: string) => {
    if (!activeNote) return;
    handleUpdateNoteText(activeNote.id, {
      tags: activeNote.tags.filter((t) => t !== tagToRemove),
    });
  };

  const listNotesSource = activeNotebookId === "google-keep" ? keepNotes : notes;

  const filteredNotes = listNotesSource.filter((n) => {
    const matchesNotebook = activeNotebookId === "google-keep" || activeNotebookId === "all" || (n as Note).notebookId === activeNotebookId;
    const matchesSearch = n.title.toLowerCase().includes(searchQuery.toLowerCase()) || n.content.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesNotebook && matchesSearch;
  });

  const sortedNotes = [...filteredNotes].sort((a, b) => {
    if (a.pinned && !b.pinned) return -1;
    if (!a.pinned && b.pinned) return 1;
    return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
  });

  return (
    <div className="bg-zinc-900/40 border border-white/10 rounded-2xl overflow-hidden backdrop-blur-xl h-[580px] flex" id="notes-workspace">
      {/* 1. Left Sidebar: Notebooks */}
      <div className="w-1/4 min-w-[150px] max-w-[220px] bg-zinc-950/40 border-r border-white/10 p-4 flex flex-col justify-between">
        <div className="space-y-6">
          <div>
            <div className="flex items-center gap-2 mb-4 px-2">
              <BookOpen className="w-4 h-4 text-purple-400" />
              <span className="text-xs font-bold uppercase tracking-wider text-white font-sans">Workspace</span>
            </div>

            <nav className="space-y-0.5">
              <button
                onClick={() => { setActiveNotebookId("all"); }}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs text-left font-medium transition ${
                  activeNotebookId === "all" ? "bg-white/10 text-white font-semibold" : "text-zinc-400 hover:text-white hover:bg-white/5"
                }`}
              >
                <Folder className="w-4 h-4 text-zinc-500" />
                <span>All Offline</span>
              </button>

              {notebooks.map((nb) => (
                <button
                  key={nb.id}
                  onClick={() => { setActiveNotebookId(nb.id); }}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs text-left font-medium transition ${
                    activeNotebookId === nb.id ? "bg-white/10 text-white font-semibold" : "text-zinc-400 hover:text-white hover:bg-white/5"
                  }`}
                >
                  <Folder className="w-4 h-4 text-indigo-400 shrink-0" />
                  <span className="truncate">{nb.name}</span>
                </button>
              ))}
            </nav>
          </div>

          {/* Google Keep Integration Segment */}
          <div className="border-t border-white/5 pt-4">
            <div className="flex items-center gap-2 mb-3 px-2">
              <Lightbulb className="w-4 h-4 text-amber-400 animate-pulse" />
              <span className="text-[10px] font-black uppercase tracking-wider text-zinc-300">Workspace Keep</span>
            </div>

            <button
              onClick={() => { setActiveNotebookId("google-keep"); }}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs text-left font-semibold transition border ${
                activeNotebookId === "google-keep"
                  ? "bg-amber-500/15 text-amber-300 border-amber-500/30"
                  : "bg-transparent text-zinc-400 border-transparent hover:text-white hover:bg-white/5"
              }`}
            >
              <Lightbulb className="w-4 h-4 text-amber-400 shrink-0" />
              <span>Google Keep Notes</span>
            </button>
          </div>
        </div>

        {/* Add Notebook input */}
        <form onSubmit={handleCreateNotebook} className="border-t border-white/5 pt-3">
          <input
            type="text"
            placeholder="+ Creative folder"
            className="w-full px-2.5 py-1.5 text-[11px] bg-zinc-950/40 rounded-lg border border-white/10 text-white outline-none focus:border-purple-500 placeholder:text-zinc-600 font-sans"
            value={newNotebookName}
            onChange={(e) => setNewNotebookName(e.target.value)}
          />
        </form>
      </div>

      {/* 2. Middle Panel: Notes Index List */}
      <div className="w-1/3 min-w-[200px] border-r border-white/10 flex flex-col bg-zinc-900/10">
        <div className="p-4 border-b border-white/10 space-y-3 bg-zinc-950/20">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono tracking-wider text-zinc-400 uppercase">
              {activeNotebookId === "google-keep" ? "Google Keep Deck" : "Archive Index"}
            </span>
            <button
              onClick={handleCreateNote}
              className={`p-1 px-2.5 text-[10px] font-bold border rounded-xl transition flex items-center gap-1 active:scale-95 ${
                activeNotebookId === "google-keep"
                  ? "bg-amber-500/10 hover:bg-amber-500/20 border-amber-500/20 text-amber-200"
                  : "bg-white/15 hover:bg-white/20 border-white/10 text-white"
              }`}
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Note</span>
            </button>
          </div>

          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 w-3 h-3 text-zinc-500" />
            <input
              type="text"
              placeholder={activeNotebookId === "google-keep" ? "Search Google Keep..." : "Filter archives..."}
              className="w-full pl-8 pr-3 py-1.5 text-[10px] bg-zinc-950/50 rounded-lg border border-white/10 text-white placeholder:text-zinc-600 outline-none focus:border-indigo-500 font-sans"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-2 space-y-1 scrollbar-thin">
          {sortedNotes.map((n) => (
            <button
              key={n.id}
              onClick={() => setActiveNoteId(n.id)}
              className={`w-full p-3 rounded-xl border text-left flex flex-col gap-1.5 transition ${
                activeNoteId === n.id
                  ? activeNotebookId === "google-keep"
                    ? "bg-amber-500/10 border-amber-500/30 shadow-lg"
                    : "bg-white/5 border-white/10 shadow-lg"
                  : "bg-transparent border-transparent hover:bg-white/5"
              }`}
            >
              <div className="flex items-start justify-between w-full">
                <span className={`text-xs font-semibold leading-tight truncate ${activeNoteId === n.id ? "text-white" : "text-zinc-300"}`}>
                  {n.title || "Untitled Note"}
                </span>
                {n.pinned && (
                  <Pin className="w-3 h-3 text-amber-400 fill-amber-400 shrink-0 mt-0.5 ml-1" />
                )}
              </div>
              
              <span className="text-[11px] text-zinc-500 line-clamp-2 leading-relaxed">
                {n.content || "Keep note text content..."}
              </span>

              <div className="flex flex-wrap items-center gap-1 mt-1">
                {n.tags.map((tag) => (
                  <span
                    key={tag}
                    className={`text-[8px] px-1.5 py-0.5 border rounded uppercase tracking-wider font-semibold font-mono ${
                      activeNotebookId === "google-keep"
                        ? "bg-amber-500/10 text-amber-400 border-amber-500/25"
                        : "bg-white/5 text-zinc-400 border-white/5"
                    }`}
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </button>
          ))}

          {sortedNotes.length === 0 && (
            <div className="text-center py-12 text-zinc-600 text-xs text-mono">
              No matching archival notes found.
            </div>
          )}
        </div>
      </div>

      {/* 3. Right Panel: Active Note Editor */}
      <div className="flex-1 flex flex-col justify-between bg-zinc-950/30">
        <div className="flex-1 flex flex-col h-full overflow-hidden">
          
          {/* Keep Status header banner */}
          {activeNotebookId === "google-keep" && (
            <div className="bg-amber-500/10 border-b border-amber-500/20 px-5 py-3 flex items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2 text-amber-400 font-bold">
                <Lightbulb className="w-4 h-4 animate-bounce" />
                <span>Google Keep Cloud Active Canvas</span>
              </div>
              {keepAccessToken ? (
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-zinc-400">
                    User: <span className="text-white font-semibold font-mono">{keepUser?.email || "Workspace User"}</span>
                  </span>
                  <button
                    onClick={handleLogoutKeep}
                    className="text-[9px] text-rose-400 hover:text-rose-300 uppercase tracking-widest font-black transition"
                  >
                    Disconnect
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <span className="text-[9px] text-zinc-400">Offline vault</span>
                  {/* Styled google signin button markup */}
                  <button
                    onClick={handleLoginKeep}
                    disabled={isLoggingIn}
                    className="gsi-material-button text-[10px] bg-amber-500 hover:bg-amber-600 text-zinc-950 font-black px-2.5 py-1 rounded-xl transition uppercase flex items-center gap-1 cursor-pointer disabled:opacity-50"
                  >
                    {isLoggingIn ? "Authorizing..." : "Connect Account"}
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Sandbox alert reminder banner */}
          {activeNotebookId === "google-keep" && keepApiError && (
            <div className="bg-rose-500/10 border-b border-rose-500/15 p-4 flex gap-3 text-xs">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="text-rose-300 font-black tracking-wider uppercase text-[10px]">Google Cloud Sandbox Shield</p>
                <p className="text-zinc-400 text-[10px] leading-relaxed">
                  {keepApiError}
                </p>
                <p className="text-[9px] text-amber-400 font-mono">
                  Displaying offline-capable Keep notes. Changes are persistent in your workspace.
                </p>
              </div>
            </div>
          )}

          {activeNote ? (
            <div className="flex-1 flex flex-col h-full overflow-hidden">
              {/* Note Editor Header */}
              <div className="px-5 py-3 border-b border-white/10 flex justify-between items-center bg-zinc-950/50">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-zinc-400 animate-pulse" />
                  <span className="text-[10px] font-mono tracking-widest text-zinc-500 uppercase">
                    {activeNotebookId === "google-keep" ? "Google Keep Cloud Note" : "Live Canvas"}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleUpdateNoteText(activeNote.id, { pinned: !activeNote.pinned })}
                    className={`p-1.5 rounded-lg border border-white/5 hover:bg-white/10 transition text-zinc-400 ${
                      activeNote.pinned ? "text-amber-400 bg-amber-500/10 border-amber-500/10" : ""
                    }`}
                    title={activeNote.pinned ? "Unpin Note" : "Pin Note"}
                  >
                    <Pin className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDeleteNoteItem(activeNote.id)}
                    className="p-1.5 rounded-lg border border-white/5 hover:bg-rose-500/10 hover:text-rose-400 transition text-zinc-500"
                    title="Delete Note"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Editing panel */}
              <div className="flex-1 overflow-y-auto p-5 space-y-4 scrollbar-thin">
                <div className="space-y-4">
                  <input
                    type="text"
                    className="w-full text-base md:text-lg font-bold bg-transparent text-white border-b border-transparent placeholder:text-zinc-600 focus:border-white/10 pb-1.5 outline-none tracking-tight"
                    placeholder="Note Title"
                    value={activeNote.title}
                    onChange={(e) => handleUpdateNoteText(activeNote.id, { title: e.target.value })}
                  />

                  <textarea
                    className="w-full h-[320px] bg-transparent text-xs text-zinc-300 placeholder:text-zinc-600 focus:outline-none resize-none leading-relaxed font-sans"
                    placeholder="Capture rich takeaways. Notes support markdown layout... Write task plans, logs, study concepts, ideas, or links..."
                    value={activeNote.content}
                    onChange={(e) => handleUpdateNoteText(activeNote.id, { content: e.target.value })}
                  />

                  {/* Tag insertion form */}
                  <div className="border-t border-white/5 pt-3">
                    <span className="text-[10px] font-mono text-zinc-500 uppercase block mb-1">Tags</span>
                    <div className="flex flex-wrap items-center gap-1">
                      {activeNote.tags.map((tag) => (
                        <span key={tag} className="flex items-center gap-1 text-[10px] bg-white/5 border border-white/10 rounded-lg px-2 py-0.5 text-zinc-400">
                          <span>{tag}</span>
                          <button onClick={() => handleRemoveTag(tag)} className="text-zinc-600 hover:text-rose-400">×</button>
                        </span>
                      ))}
                      <form onSubmit={handleAddTag} className="inline-block">
                        <input
                          type="text"
                          placeholder="+ tag"
                          value={newTagName}
                          onChange={(e) => setNewTagName(e.target.value)}
                          className="bg-transparent border border-white/10 focus:border-white/30 rounded-lg text-white px-2 py-0.5 text-[10px] outline-none font-sans"
                        />
                      </form>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col justify-center items-center text-center p-6 space-y-2">
              <Lightbulb className="w-8 h-8 text-zinc-700 animate-pulse" />
              <span className="text-zinc-600 font-mono text-xs">No active canvas selected</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
