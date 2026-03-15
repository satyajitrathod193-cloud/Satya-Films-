import { motion } from "motion/react";
import { Play, Clock, Star, Share2 } from "lucide-react";
import { Link } from "react-router-dom";
import { Film } from "../types";
import { cn } from "../lib/utils";

interface FilmGridProps {
  title: string;
  films: Film[];
  category: string;
}

export default function FilmGrid({ title, films, category }: FilmGridProps) {
  return (
    <section className="py-24 px-8 max-w-7xl mx-auto">
      <div className="flex items-end justify-between mb-12">
        <div>
          <h2 className="text-4xl font-display font-bold uppercase tracking-tighter mb-2">
            {title}
          </h2>
          <div className="h-1 w-24 bg-neon-blue"></div>
        </div>
        <Link to={`/category/${category}`} className="text-sm text-white/40 hover:text-neon-blue transition-colors uppercase tracking-widest">
          View All
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {films.map((film, index) => (
          <motion.div
            key={film.id}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            viewport={{ once: true }}
            className="group relative"
          >
            <Link to={`/film/${film.id}`}>
              <div className="relative aspect-[16/9] overflow-hidden rounded-2xl glass">
                <img 
                  src={film.thumbnail_url || `https://picsum.photos/seed/${film.id}/800/450`} 
                  alt={film.title}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  referrerPolicy="no-referrer"
                />
                
                {/* Hover Overlay */}
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                  <div className="p-4 rounded-full bg-neon-blue text-black transform scale-0 group-hover:scale-100 transition-transform duration-500">
                    <Play className="w-8 h-8 fill-current" />
                  </div>
                </div>

                {/* Duration Badge */}
                <div className="absolute bottom-4 right-4 px-2 py-1 rounded bg-black/80 text-[10px] font-bold tracking-widest uppercase">
                  {film.duration}
                </div>
              </div>

              <div className="mt-4 space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-bold tracking-tight group-hover:text-neon-blue transition-colors">
                    {film.title}
                  </h3>
                  <span className="text-[10px] text-white/40 uppercase tracking-widest border border-white/10 px-2 py-0.5 rounded">
                    {film.genre}
                  </span>
                </div>
                <p className="text-sm text-white/60 line-clamp-2 font-light leading-relaxed">
                  {film.description}
                </p>
                
                <div className="flex items-center gap-4 pt-2">
                  <div className="flex items-center gap-1 text-[10px] text-white/40 uppercase tracking-widest">
                    <Star className="w-3 h-3 text-neon-blue" />
                    {film.likes} Likes
                  </div>
                  <div className="flex items-center gap-1 text-[10px] text-white/40 uppercase tracking-widest">
                    <Clock className="w-3 h-3" />
                    {film.release_year}
                  </div>
                </div>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
