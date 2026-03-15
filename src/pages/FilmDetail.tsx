import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { motion } from "motion/react";
import { Play, Star, Share2, Clock, Calendar, User, MessageSquare, Send } from "lucide-react";
import { Film, Comment } from "../types";

export default function FilmDetail() {
  const { id } = useParams();
  const [film, setFilm] = useState<Film | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState("");
  const [userName, setUserName] = useState("");

  useEffect(() => {
    if (!id) return;
    
    // Fetch film
    fetch(`/api/films/${id}`)
      .then(res => res.json())
      .then(data => setFilm(data));

    // Fetch comments
    fetch(`/api/films/${id}/comments`)
      .then(res => res.json())
      .then(data => setComments(data));

    // Increment view
    fetch(`/api/films/${id}/view`, { method: "POST" });
  }, [id]);

  const handleLike = () => {
    if (!film) return;
    fetch(`/api/films/${id}/like`, { method: "POST" });
    setFilm({ ...film, likes: film.likes + 1 });
  };

  const handleComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment || !userName) return;

    fetch(`/api/films/${id}/comments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ user_name: userName, comment: newComment })
    }).then(() => {
      setComments([{ id: Date.now(), film_id: Number(id), user_name: userName, comment: newComment, created_at: new Date().toISOString() }, ...comments]);
      setNewComment("");
    });
  };

  if (!film) return <div className="h-screen flex items-center justify-center">Loading...</div>;

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="pt-24 pb-12 px-8 max-w-7xl mx-auto"
    >
      {/* Video Player Section */}
      <div className="aspect-video w-full rounded-3xl overflow-hidden glass relative group mb-12">
        <video 
          src={film.video_url} 
          controls 
          className="w-full h-full object-cover"
          poster={film.thumbnail_url}
        ></video>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Left Content */}
        <div className="lg:col-span-2 space-y-8">
          <div>
            <div className="flex items-center gap-4 mb-4">
              <span className="px-3 py-1 rounded-full bg-neon-blue/10 text-neon-blue text-[10px] font-bold uppercase tracking-widest border border-neon-blue/20">
                {film.category}
              </span>
              <span className="text-white/40 text-[10px] uppercase tracking-widest">
                {film.views} Views
              </span>
            </div>
            <h1 className="text-5xl font-display font-bold uppercase tracking-tighter mb-4">
              {film.title}
            </h1>
            <div className="flex items-center gap-6 text-white/40 text-sm">
              <div className="flex items-center gap-2">
                <User className="w-4 h-4" />
                {film.director}
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4" />
                {film.duration}
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                {film.release_year}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button 
              onClick={handleLike}
              className="flex items-center gap-2 px-6 py-3 rounded-xl glass hover:bg-neon-blue hover:text-black transition-all group"
            >
              <Star className="w-5 h-5 group-hover:fill-current" />
              <span className="font-bold uppercase tracking-widest text-xs">{film.likes} Likes</span>
            </button>
            <button className="flex items-center gap-2 px-6 py-3 rounded-xl glass hover:bg-white/10 transition-all">
              <Share2 className="w-5 h-5" />
              <span className="font-bold uppercase tracking-widest text-xs">Share</span>
            </button>
          </div>

          <div className="space-y-4">
            <h3 className="text-lg font-bold uppercase tracking-widest text-white/40">Synopsis</h3>
            <p className="text-white/60 leading-relaxed text-lg font-light">
              {film.description}
            </p>
          </div>

          {/* Comments Section */}
          <div className="pt-12 space-y-8">
            <div className="flex items-center gap-2">
              <MessageSquare className="w-6 h-6 text-neon-blue" />
              <h3 className="text-xl font-bold uppercase tracking-widest">Discussion</h3>
            </div>

            <form onSubmit={handleComment} className="glass p-6 rounded-2xl space-y-4">
              <input 
                type="text" 
                placeholder="Your Name"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2 focus:outline-none focus:border-neon-blue transition-colors text-sm"
              />
              <div className="relative">
                <textarea 
                  placeholder="Share your thoughts..."
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-neon-blue transition-colors resize-none text-sm"
                  rows={3}
                />
                <button 
                  type="submit"
                  className="absolute bottom-4 right-4 p-2 rounded-lg bg-neon-blue text-black hover:scale-110 transition-transform"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </form>

            <div className="space-y-6">
              {comments.map(comment => (
                <div key={comment.id} className="flex gap-4 p-4 rounded-xl hover:bg-white/5 transition-colors">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-neon-blue to-neon-purple flex-shrink-0"></div>
                  <div>
                    <div className="flex items-center gap-3 mb-1">
                      <span className="font-bold text-sm">{comment.user_name}</span>
                      <span className="text-[10px] text-white/20 uppercase tracking-widest">
                        {new Date(comment.created_at).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-sm text-white/60 leading-relaxed">
                      {comment.comment}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Sidebar - Related / Info */}
        <div className="space-y-8">
          <div className="glass p-8 rounded-3xl space-y-6">
            <h3 className="text-sm font-bold uppercase tracking-[0.3em] text-neon-blue">Film Details</h3>
            <div className="space-y-4">
              <DetailItem label="Genre" value={film.genre} />
              <DetailItem label="Director" value={film.director} />
              <DetailItem label="Year" value={film.release_year.toString()} />
              <DetailItem label="Duration" value={film.duration} />
            </div>
          </div>

          <div className="glass p-8 rounded-3xl">
            <h3 className="text-sm font-bold uppercase tracking-[0.3em] text-neon-purple mb-6">AI Credits</h3>
            <p className="text-xs text-white/40 leading-relaxed">
              This film was conceptualized and generated using advanced AI models including Gemini 3.1 for scriptwriting and Stable Diffusion for visual conceptualization.
            </p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function DetailItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-[10px] uppercase tracking-widest text-white/40">{label}</span>
      <span className="text-xs font-bold">{value}</span>
    </div>
  );
}
