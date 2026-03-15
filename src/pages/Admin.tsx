import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { Upload, Film as FilmIcon, Image as ImageIcon, CheckCircle2, Loader2, AlertCircle, Trash2, ExternalLink, Mail } from "lucide-react";
import { Film } from "../types";

export default function Admin() {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const [films, setFilms] = useState<Film[]>([]);
  const [fetchingFilms, setFetchingFilms] = useState(true);
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [fetchingSubmissions, setFetchingSubmissions] = useState(false);
  const [activeTab, setActiveTab] = useState<"upload" | "manage" | "submissions">("upload");
  
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "film",
    director: "Satyajit Rathod",
    duration: "",
    genre: "",
    release_year: new Date().getFullYear().toString(),
  });
  
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);

  const [deletingId, setDeletingId] = useState<number | null>(null);

  useEffect(() => {
    fetchFilms();
    fetchSubmissions();
  }, []);

  const fetchFilms = async () => {
    setFetchingFilms(true);
    try {
      const res = await fetch("/api/films");
      const data = await res.json();
      setFilms(data);
    } catch (err) {
      console.error("Failed to fetch films", err);
    } finally {
      setFetchingFilms(false);
    }
  };

  const fetchSubmissions = async () => {
    setFetchingSubmissions(true);
    try {
      const res = await fetch("/api/admin/submissions");
      const data = await res.json();
      setSubmissions(data);
    } catch (err) {
      console.error("Failed to fetch submissions", err);
    } finally {
      setFetchingSubmissions(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      const res = await fetch(`/api/admin/films/${id}`, { method: "DELETE" });
      if (res.ok) {
        setFilms(films.filter(f => f.id !== id));
        setDeletingId(null);
      }
    } catch (err) {
      console.error("Delete failed", err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!videoFile) {
      setError("Video file is required");
      return;
    }

    setLoading(true);
    setError("");

    const data = new FormData();
    Object.entries(formData).forEach(([key, value]) => data.append(key, value));
    data.append("video", videoFile);
    if (thumbnailFile) data.append("thumbnail", thumbnailFile);

    try {
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: data,
      });
      const result = await res.json();
      if (result.success) {
        setSuccess(true);
        setFormData({
          title: "",
          description: "",
          category: "film",
          director: "Satyajit Rathod",
          duration: "",
          genre: "",
          release_year: new Date().getFullYear().toString(),
        });
        setVideoFile(null);
        setThumbnailFile(null);
        fetchFilms(); // Refresh list
      } else {
        setError("Upload failed");
      }
    } catch (err) {
      setError("An error occurred during upload");
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="pt-32 pb-24 px-8 max-w-7xl mx-auto"
    >
      <div className="text-center mb-16">
        <h1 className="text-6xl font-display font-bold uppercase tracking-tighter mb-4">
          Studio <span className="text-neon-blue">Control</span>
        </h1>
        <div className="flex items-center justify-center gap-4">
          <button 
            onClick={() => setActiveTab("upload")}
            className={`px-6 py-2 rounded-full text-[10px] font-bold uppercase tracking-[0.2em] transition-all ${activeTab === "upload" ? "bg-neon-blue text-black" : "bg-white/5 text-white/40 hover:bg-white/10"}`}
          >
            Upload
          </button>
          <button 
            onClick={() => setActiveTab("manage")}
            className={`px-6 py-2 rounded-full text-[10px] font-bold uppercase tracking-[0.2em] transition-all ${activeTab === "manage" ? "bg-neon-purple text-white" : "bg-white/5 text-white/40 hover:bg-white/10"}`}
          >
            Manage
          </button>
          <button 
            onClick={() => setActiveTab("submissions")}
            className={`px-6 py-2 rounded-full text-[10px] font-bold uppercase tracking-[0.2em] transition-all ${activeTab === "submissions" ? "bg-emerald-500 text-white" : "bg-white/5 text-white/40 hover:bg-white/10"}`}
          >
            Messages
          </button>
        </div>
      </div>

      <div className="max-w-6xl mx-auto">
        {activeTab === "upload" && (
          <div className="glass p-8 rounded-3xl space-y-8">
            <h2 className="text-2xl font-bold uppercase tracking-widest flex items-center gap-3">
              <Upload className="w-6 h-6 text-neon-blue" />
              New Production
            </h2>

            {success && (
              <div className="flex items-center gap-3 p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl text-emerald-400">
                <CheckCircle2 className="w-5 h-5" />
                <span className="text-sm font-bold uppercase tracking-widest">Film published successfully!</span>
              </div>
            )}

            {error && (
              <div className="flex items-center gap-3 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl text-red-400">
                <AlertCircle className="w-5 h-5" />
                <span className="text-sm font-bold uppercase tracking-widest">{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-white/40">Film Title</label>
                    <input 
                      required
                      type="text" 
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-neon-blue transition-colors"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-white/40">Category</label>
                    <select 
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-neon-blue transition-colors appearance-none"
                    >
                      <option value="film">Cinematic Film</option>
                      <option value="short">Short Story</option>
                      <option value="cartoon">AI Cartoon</option>
                      <option value="reel">Vertical Reel</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold uppercase tracking-widest text-white/40">Genre</label>
                      <input 
                        type="text" 
                        value={formData.genre}
                        onChange={(e) => setFormData({ ...formData, genre: e.target.value })}
                        placeholder="Sci-Fi"
                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-neon-blue transition-colors"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold uppercase tracking-widest text-white/40">Duration</label>
                      <input 
                        type="text" 
                        value={formData.duration}
                        onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                        placeholder="12:45"
                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-neon-blue transition-colors"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-white/40">Description</label>
                    <textarea 
                      rows={5}
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-neon-blue transition-colors resize-none"
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold uppercase tracking-widest text-white/40">Release Year</label>
                      <input 
                        type="number" 
                        value={formData.release_year}
                        onChange={(e) => setFormData({ ...formData, release_year: e.target.value })}
                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-neon-blue transition-colors"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold uppercase tracking-widest text-white/40">Director</label>
                      <input 
                        type="text" 
                        value={formData.director}
                        onChange={(e) => setFormData({ ...formData, director: e.target.value })}
                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-neon-blue transition-colors"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-8 border-t border-white/5">
                <div className="space-y-4">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-white/40 flex items-center gap-2">
                    <FilmIcon className="w-4 h-4" />
                    Video File (MP4)
                  </label>
                  <div className="relative group">
                    <input 
                      type="file" 
                      accept="video/*"
                      onChange={(e) => setVideoFile(e.target.files?.[0] || null)}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                    />
                    <div className="glass p-8 rounded-2xl border-dashed border-2 border-white/10 group-hover:border-neon-blue transition-colors text-center">
                      <Upload className="w-8 h-8 mx-auto mb-2 text-white/20 group-hover:text-neon-blue" />
                      <p className="text-xs text-white/40 uppercase tracking-widest">
                        {videoFile ? videoFile.name : "Click or drag to upload video"}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-white/40 flex items-center gap-2">
                    <ImageIcon className="w-4 h-4" />
                    Thumbnail Image
                  </label>
                  <div className="relative group">
                    <input 
                      type="file" 
                      accept="image/*"
                      onChange={(e) => setThumbnailFile(e.target.files?.[0] || null)}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                    />
                    <div className="glass p-8 rounded-2xl border-dashed border-2 border-white/10 group-hover:border-neon-purple transition-colors text-center">
                      <Upload className="w-8 h-8 mx-auto mb-2 text-white/20 group-hover:text-neon-purple" />
                      <p className="text-xs text-white/40 uppercase tracking-widest">
                        {thumbnailFile ? thumbnailFile.name : "Click or drag to upload thumbnail"}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <button 
                type="submit"
                disabled={loading}
                className="w-full py-5 bg-neon-blue text-black font-bold uppercase tracking-[0.2em] rounded-2xl hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 flex items-center justify-center gap-3"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-6 h-6 animate-spin" />
                    Uploading to Studio...
                  </>
                ) : (
                  <>
                    <Upload className="w-6 h-6" />
                    Publish to Portfolio
                  </>
                )}
              </button>
            </form>
          </div>
        )}

        {activeTab === "manage" && (
          <div className="glass p-8 rounded-3xl space-y-6">
            <h2 className="text-2xl font-bold uppercase tracking-widest flex items-center gap-3">
              <FilmIcon className="w-6 h-6 text-neon-purple" />
              Manage Content
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {fetchingFilms ? (
                <div className="col-span-full flex items-center justify-center py-24">
                  <Loader2 className="w-12 h-12 animate-spin text-white/20" />
                </div>
              ) : films.length === 0 ? (
                <div className="col-span-full text-center py-24">
                  <p className="text-white/20 uppercase tracking-widest text-sm">No content uploaded yet</p>
                </div>
              ) : (
                films.map(film => (
                  <div key={film.id} className="glass p-4 rounded-2xl flex flex-col gap-4 group">
                    <div className="aspect-video rounded-xl overflow-hidden bg-white/5">
                      <img 
                        src={film.thumbnail_url || `https://picsum.photos/seed/${film.id}/400/225`} 
                        alt={film.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-bold uppercase tracking-tight truncate">{film.title}</h3>
                      <p className="text-[10px] text-white/40 uppercase tracking-widest">{film.category}</p>
                    </div>
                    <div className="flex items-center justify-between pt-4 border-t border-white/5">
                      <div className="flex items-center gap-4 text-[10px] text-white/40 uppercase tracking-widest">
                        <span>{film.views} views</span>
                        <span>{film.likes} likes</span>
                      </div>
                      {deletingId === film.id ? (
                        <div className="flex items-center gap-2">
                          <button 
                            onClick={() => handleDelete(film.id)}
                            className="px-3 py-1.5 rounded-lg bg-red-500 text-white text-[10px] font-bold uppercase tracking-widest hover:bg-red-600 transition-colors"
                          >
                            Confirm
                          </button>
                          <button 
                            onClick={() => setDeletingId(null)}
                            className="px-3 py-1.5 rounded-lg bg-white/10 text-white/60 text-[10px] font-bold uppercase tracking-widest hover:bg-white/20 transition-colors"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button 
                          onClick={() => setDeletingId(film.id)}
                          className="p-2 rounded-lg bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white transition-all"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {activeTab === "submissions" && (
          <div className="glass p-8 rounded-3xl space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold uppercase tracking-widest flex items-center gap-3">
                <Mail className="w-6 h-6 text-emerald-500" />
                Inquiry Submissions
              </h2>
              <button 
                onClick={fetchSubmissions}
                className="p-2 rounded-full hover:bg-white/5 transition-colors"
              >
                <Loader2 className={`w-4 h-4 text-white/40 ${fetchingSubmissions ? "animate-spin" : ""}`} />
              </button>
            </div>

            <div className="space-y-4">
              {fetchingSubmissions ? (
                <div className="flex items-center justify-center py-24">
                  <Loader2 className="w-12 h-12 animate-spin text-white/20" />
                </div>
              ) : submissions.length === 0 ? (
                <div className="text-center py-24">
                  <p className="text-white/20 uppercase tracking-widest text-sm">No messages received yet</p>
                </div>
              ) : (
                submissions.map(sub => (
                  <div key={sub.id} className="glass p-6 rounded-2xl space-y-4 border-white/5 hover:border-white/10 transition-colors">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-500 font-bold">
                          {sub.name[0].toUpperCase()}
                        </div>
                        <div>
                          <h3 className="font-bold uppercase tracking-tight">{sub.name}</h3>
                          <p className="text-[10px] text-white/40 uppercase tracking-widest">{sub.email}</p>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {sub.phone && (
                          <span className="px-3 py-1 rounded-full bg-white/5 text-[9px] font-bold uppercase tracking-widest text-white/60">
                            {sub.phone}
                          </span>
                        )}
                        <span className="px-3 py-1 rounded-full bg-white/5 text-[9px] font-bold uppercase tracking-widest text-white/60">
                          {new Date(sub.created_at).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                    
                    <div className="pt-4 border-t border-white/5">
                      <p className="text-[10px] font-bold uppercase tracking-widest text-white/40 mb-2">Subject: {sub.subject || "No Subject"}</p>
                      <p className="text-sm text-white/80 leading-relaxed bg-white/5 p-4 rounded-xl italic">
                        "{sub.message}"
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
}
