import React, { useState } from "react";
import { Plus, Search, Star, ExternalLink, Trash2, Heart, Command, Globe } from "lucide-react";
import { Shortcut } from "../types";

interface ShortcutHubProps {
  shortcuts: Shortcut[];
  onAddShortcut: (shortcut: Omit<Shortcut, "id">) => void;
  onToggleFavorite: (id: string) => void;
  onDeleteShortcut: (id: string) => void;
}

export function ShortcutHub({
  shortcuts,
  onAddShortcut,
  onToggleFavorite,
  onDeleteShortcut,
}: ShortcutHubProps) {
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("All");
  const [showAddModal, setShowAddModal] = useState(false);

  // New Shortcut state
  const [newTitle, setNewTitle] = useState("");
  const [newUrl, setNewUrl] = useState("");
  const [newCategory, setNewCategory] = useState("Creator Tools");
  const [newIcon, setNewIcon] = useState("Youtube");
  const [newFavorite, setNewFavorite] = useState(false);

  const categories = ["All", "Creator Tools", "AI Models", "General Workspace", "Learning & Research"];

  const iconOptions = [
    { name: "Youtube", label: "YouTube Studio" },
    { name: "Video", label: "Premiere/After Effects" },
    { name: "Cpu", label: "AI Engines (ChatGPT/Claude)" },
    { name: "FileText", label: "Notion/Docs" },
    { name: "Compass", label: "Canva/Design" },
    { name: "Globe", label: "Web Portal" },
    { name: "MessageSquare", label: "Discord/Slack" },
  ];

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !newUrl) return;
    
    // Ensure URL has protocol
    let formattedUrl = newUrl.trim();
    if (!/^https?:\/\//i.test(formattedUrl)) {
      formattedUrl = `https://${formattedUrl}`;
    }

    onAddShortcut({
      title: newTitle,
      url: formattedUrl,
      iconName: newIcon,
      category: newCategory,
      isFavorite: newFavorite,
    });

    // Reset
    setNewTitle("");
    setNewUrl("");
    setShowAddModal(false);
  };

  const filteredShortcuts = shortcuts.filter((s) => {
    const matchesSearch = s.title.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = categoryFilter === "All" || s.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="bg-zinc-900/40 border border-white/10 rounded-2xl p-6 backdrop-blur-xl relative" id="shortcut-hub">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
            <Command className="w-5 h-5 text-indigo-400" />
            <span>Shortcut Hub</span>
          </h2>
          <p className="text-xs text-zinc-400">Launch creator panels, AI pipelines, and student apps instantly</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-indigo-600 hover:bg-indigo-500 rounded-xl shadow-lg hover:shadow-indigo-500/20 active:scale-95 transition"
        >
          <Plus className="w-4 h-4" />
          <span>Add Custom Hub</span>
        </button>
      </div>

      {/* Filters and search */}
      <div className="flex flex-col md:flex-row gap-3 mb-5">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-zinc-500" />
          <input
            type="text"
            placeholder="Search hub shortcuts..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs bg-zinc-950/50 text-white rounded-xl border border-white/10 focus:border-indigo-500 outline-none placeholder:text-zinc-500"
          />
        </div>
        
        {/* Category Pills */}
        <div className="flex gap-1 overflow-x-auto pb-1 scrollbar-none shrink-0" id="shortcut-categories">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 text-xs font-medium rounded-xl whitespace-nowrap transition ${
                categoryFilter === cat
                  ? "bg-white/10 text-white border border-white/25"
                  : "bg-transparent text-zinc-400 border border-transparent hover:text-white"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Grid of panels */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
        {filteredShortcuts.map((sh) => (
          <div
            key={sh.id}
            className="relative group border border-white/5 hover:border-white/20 bg-zinc-950/40 hover:bg-zinc-900/60 transition p-4 rounded-xl flex flex-col justify-between"
          >
            {/* Top row actions */}
            <div className="absolute top-2 right-2 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition duration-200">
              <button
                onClick={() => onToggleFavorite(sh.id)}
                className="p-1 rounded bg-zinc-800 text-zinc-400 hover:text-amber-400 transition"
              >
                <Star className={`w-3 h-3 ${sh.isFavorite ? "fill-amber-400 text-amber-400" : ""}`} />
              </button>
              <button
                onClick={() => onDeleteShortcut(sh.id)}
                className="p-1 rounded bg-zinc-800 text-zinc-400 hover:text-rose-400 transition"
                title="Delete Shortcut"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            </div>

            <a
              href={sh.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-col gap-3 h-full cursor-pointer"
            >
              <div className="flex items-center gap-2">
                <div className={`p-2.5 rounded-lg border bg-zinc-900/70 ${sh.isFavorite ? "border-amber-500/20 text-amber-400" : "border-white/10 text-indigo-300"}`}>
                  <Globe className="w-5 h-5 shrink-0" />
                </div>
                {sh.isFavorite && (
                  <Heart className="w-3.5 h-3.5 fill-amber-500/30 text-amber-500 shrink-0 select-none" />
                )}
              </div>

              <div>
                <div className="text-xs font-semibold text-white tracking-tight group-hover:text-indigo-300 transition truncate flex items-center gap-1">
                  <span>{sh.title}</span>
                  <ExternalLink className="w-3 h-3 text-zinc-500 opacity-0 group-hover:opacity-100 transition shrink-0" />
                </div>
                <div className="text-[10px] text-zinc-500 uppercase font-mono tracking-wider truncate mt-0.5">
                  {sh.category}
                </div>
              </div>
            </a>
          </div>
        ))}

        {filteredShortcuts.length === 0 && (
          <div className="col-span-full text-center py-8 border border-dashed border-white/10 rounded-xl bg-zinc-950/20">
            <p className="text-zinc-500 text-xs">No workspace links match details.</p>
          </div>
        )}
      </div>

      {/* Add Shortcut Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md">
          <div className="w-full max-w-sm rounded-2xl border border-white/10 bg-zinc-900/90 shadow-2xl p-6 relative">
            <h3 className="text-lg font-bold text-white mb-1">Add Shortcut Web App</h3>
            <p className="text-xs text-zinc-400 mb-4">Populate customizable panels into your operating grid</p>

            <form onSubmit={handleAdd} className="space-y-4">
              <div>
                <label className="block text-[11px] font-mono uppercase text-zinc-400 mb-1">Label Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Canva Design, Google Keep"
                  className="w-full px-3 py-2 text-xs bg-zinc-950 border border-white/10 rounded-lg text-white placeholder:text-zinc-600 focus:border-indigo-500 outline-none"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase text-zinc-400 mb-1">Web Address (URL)</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. canva.com or https://claude.ai"
                  className="w-full px-3 py-2 text-xs bg-zinc-950 border border-white/10 rounded-lg text-white placeholder:text-zinc-600 focus:border-indigo-500 outline-none"
                  value={newUrl}
                  onChange={(e) => setNewUrl(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-mono uppercase text-zinc-400 mb-1">Hub Classification</label>
                  <select
                    className="w-full px-2 py-2 text-xs bg-zinc-950 border border-white/10 rounded-lg text-white focus:border-indigo-500 outline-none"
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                  >
                    <option value="Creator Tools">Creator Tools</option>
                    <option value="AI Models">AI Models</option>
                    <option value="General Workspace">General Workspace</option>
                    <option value="Learning & Research">Learning & Research</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-mono uppercase text-zinc-400 mb-1">Visual Symbol</label>
                  <select
                    className="w-full px-2 py-2 text-xs bg-zinc-950 border border-white/10 rounded-lg text-white focus:border-indigo-500 outline-none"
                    value={newIcon}
                    onChange={(e) => setNewIcon(e.target.value)}
                  >
                    {iconOptions.map((opt) => (
                      <option key={opt.name} value={opt.name}>{opt.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="star-prio"
                  checked={newFavorite}
                  onChange={(e) => setNewFavorite(e.target.checked)}
                  className="w-4 h-4 rounded accent-indigo-500"
                />
                <label htmlFor="star-prio" className="text-xs text-zinc-400 select-none">Mark Favorite Hub (Star Highlight)</label>
              </div>

              <div className="flex gap-2 justify-end pt-3">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 text-xs text-zinc-400 hover:text-white transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 rounded-lg transition"
                >
                  Create Panel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
