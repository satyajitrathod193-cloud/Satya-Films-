import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Heart, MessageCircle, Share2, Music, User } from "lucide-react";
import { Film } from "../types";

export default function Reels() {
  const [reels, setReels] = useState<Film[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch("/api/films?category=reel")
      .then(res => res.json())
      .then(data => setReels(data));
  }, []);

  const handleScroll = () => {
    if (!containerRef.current) return;
    const index = Math.round(containerRef.current.scrollTop / window.innerHeight);
    setActiveIndex(index);
  };

  return (
    <div 
      ref={containerRef}
      onScroll={handleScroll}
      className="h-screen w-full overflow-y-scroll snap-y snap-mandatory no-scrollbar bg-black"
    >
      {reels.length === 0 ? (
        <div className="h-screen flex items-center justify-center text-white/20 uppercase tracking-widest">
          No reels uploaded yet
        </div>
      ) : (
        reels.map((reel, index) => (
          <ReelItem 
            key={reel.id} 
            reel={reel} 
            isActive={index === activeIndex} 
          />
        ))
      )}
    </div>
  );
}

function ReelItem({ reel, isActive }: { reel: Film; isActive: boolean }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [liked, setLiked] = useState(false);

  useEffect(() => {
    if (isActive) {
      videoRef.current?.play();
    } else {
      videoRef.current?.pause();
      if (videoRef.current) videoRef.current.currentTime = 0;
    }
  }, [isActive]);

  return (
    <div className="h-screen w-full snap-start relative flex items-center justify-center bg-black">
      <div className="relative h-full aspect-[9/16] bg-zinc-900 overflow-hidden shadow-2xl">
        <video 
          ref={videoRef}
          src={reel.video_url}
          loop
          muted
          playsInline
          className="w-full h-full object-cover"
        />

        {/* Overlay Content */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20 pointer-events-none"></div>

        <div className="absolute bottom-0 left-0 right-0 p-6 flex items-end justify-between gap-4">
          <div className="flex-1 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-neon-blue/20 border border-neon-blue/40 flex items-center justify-center">
                <User className="w-5 h-5 text-neon-blue" />
              </div>
              <div>
                <h3 className="font-bold text-sm">Satyajit Rathod</h3>
                <p className="text-[10px] text-neon-blue uppercase tracking-widest">AI Creator</p>
              </div>
            </div>
            
            <p className="text-sm text-white/80 line-clamp-2 leading-relaxed">
              {reel.description}
            </p>

            <div className="flex items-center gap-2 text-xs text-white/40">
              <Music className="w-3 h-3" />
              <span className="truncate">Original AI Audio — Neon Horizon Soundtrack</span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col gap-6 items-center">
            <button 
              onClick={() => setLiked(!liked)}
              className="flex flex-col items-center gap-1 group pointer-events-auto"
            >
              <div className={`p-3 rounded-full glass transition-all ${liked ? 'bg-red-500/20 text-red-500' : 'hover:bg-white/10'}`}>
                <Heart className={`w-6 h-6 ${liked ? 'fill-current' : ''}`} />
              </div>
              <span className="text-[10px] font-bold uppercase tracking-widest">{reel.likes + (liked ? 1 : 0)}</span>
            </button>

            <button className="flex flex-col items-center gap-1 group pointer-events-auto">
              <div className="p-3 rounded-full glass hover:bg-white/10 transition-all">
                <MessageCircle className="w-6 h-6" />
              </div>
              <span className="text-[10px] font-bold uppercase tracking-widest">24</span>
            </button>

            <button className="flex flex-col items-center gap-1 group pointer-events-auto">
              <div className="p-3 rounded-full glass hover:bg-white/10 transition-all">
                <Share2 className="w-6 h-6" />
              </div>
              <span className="text-[10px] font-bold uppercase tracking-widest">Share</span>
            </button>

            <div className="w-10 h-10 rounded-full border-2 border-white/20 p-1 animate-spin-slow">
              <div className="w-full h-full rounded-full bg-gradient-to-tr from-neon-blue to-neon-purple"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
