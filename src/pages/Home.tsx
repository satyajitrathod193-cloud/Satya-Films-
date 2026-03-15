import { useState, useEffect } from "react";
import Hero from "../components/Hero";
import FilmGrid from "../components/FilmGrid";
import AIGenerator from "../components/AIGenerator";
import Profile from "../components/Profile";
import { Film } from "../types";
import { motion } from "motion/react";

export default function Home() {
  const [films, setFilms] = useState<Film[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/films")
      .then((res) => res.json())
      .then((data) => {
        setFilms(data);
        setLoading(false);
      });
  }, []);

  const categorizedFilms = (category: string) => 
    films.filter(f => f.category === category);

  return (
    <motion.main
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <Hero />
      
      <FilmGrid 
        title="Cinematic Films" 
        category="film" 
        films={categorizedFilms("film")} 
      />
      
      <FilmGrid 
        title="Short Stories" 
        category="short" 
        films={categorizedFilms("short")} 
      />
      
      <div className="bg-zinc-950 py-12">
        <FilmGrid 
          title="AI Animated Cartoons" 
          category="cartoon" 
          films={categorizedFilms("cartoon")} 
        />
      </div>

      <AIGenerator />
      
      <Profile />

      {/* Footer */}
      <footer className="py-12 px-8 border-t border-white/5 text-center text-white/20 text-xs uppercase tracking-[0.5em]">
        © 2026 SATYA FILMS — Satyajit Rathod
      </footer>
    </motion.main>
  );
}
