import { useState } from "react";
import { Link } from "react-router-dom";
import { Film, Play, User, Settings, Clapperboard, Menu, X } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <motion.nav 
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 md:px-12 py-5 bg-black/80 backdrop-blur-md border-b border-white/5"
    >
      <Link to="/" className="flex items-center gap-2 group">
        <div className="p-2 rounded-lg bg-neon-blue/10 group-hover:bg-neon-blue/20 transition-colors">
          <Clapperboard className="w-6 h-6 text-neon-blue" />
        </div>
        <span className="text-xl font-display font-bold tracking-tighter uppercase">
          SATYA <span className="text-neon-blue">FILMS</span>
        </span>
      </Link>

      {/* Desktop Menu */}
      <div className="hidden md:flex items-center gap-8">
        <Link to="/" className="text-sm font-medium hover:text-neon-blue transition-colors uppercase tracking-widest">Studio</Link>
        <Link to="/reels" className="text-sm font-medium hover:text-neon-blue transition-colors uppercase tracking-widest">Reels</Link>
        <Link to="/contact" className="text-sm font-medium hover:text-neon-blue transition-colors uppercase tracking-widest">Contact</Link>
        <Link to="/admin" className="p-2 rounded-full hover:bg-white/10 transition-colors">
          <Settings className="w-5 h-5 text-white/60" />
        </Link>
      </div>

      {/* Mobile Menu Button */}
      <button 
        className="md:hidden p-2 text-white"
        onClick={() => setIsOpen(!isOpen)}
      >
        {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
      </button>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, x: "100%" }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: "100%" }}
            className="fixed inset-0 top-[73px] bg-black z-40 flex flex-col p-8 gap-8 md:hidden"
          >
            <Link 
              to="/" 
              onClick={() => setIsOpen(false)}
              className="text-2xl font-display font-bold uppercase tracking-widest hover:text-neon-blue"
            >
              Studio
            </Link>
            <Link 
              to="/reels" 
              onClick={() => setIsOpen(false)}
              className="text-2xl font-display font-bold uppercase tracking-widest hover:text-neon-blue"
            >
              Reels
            </Link>
            <Link 
              to="/admin" 
              onClick={() => setIsOpen(false)}
              className="text-2xl font-display font-bold uppercase tracking-widest hover:text-neon-blue flex items-center gap-2"
            >
              <Settings className="w-6 h-6" />
              Admin
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
}
