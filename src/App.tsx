import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import FilmDetail from "./pages/FilmDetail";
import Reels from "./pages/Reels";
import Admin from "./pages/Admin";
import Contact from "./pages/Contact";
import { motion, AnimatePresence } from "motion/react";
import { MessageCircle } from "lucide-react";

export default function App() {
  return (
    <Router>
      <div className="min-h-screen bg-black text-white selection:bg-neon-blue/30">
        <Navbar />
        <AnimatePresence mode="wait">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/film/:id" element={<FilmDetail />} />
            <Route path="/reels" element={<Reels />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="/contact" element={<Contact />} />
          </Routes>
        </AnimatePresence>
        
        {/* Floating WhatsApp Button */}
        <a 
          href="https://wa.me/919579997001?text=Hello%20Satyajit,%20I'm%20interested%20in%20your%20cinematography%20services." 
          target="_blank" 
          rel="noopener noreferrer"
          className="fixed bottom-8 right-8 z-[60] group"
        >
          <div className="absolute inset-0 bg-emerald-500 rounded-full blur-xl opacity-20 group-hover:opacity-40 transition-opacity"></div>
          <div className="relative w-14 h-14 bg-emerald-500 rounded-full flex items-center justify-center shadow-2xl hover:scale-110 active:scale-95 transition-all">
            <MessageCircle className="w-7 h-7 text-white" />
          </div>
        </a>

        {/* Cinematic Grain Overlay */}
        <div className="fixed inset-0 pointer-events-none opacity-[0.03] z-50 bg-[url('https://grainy-gradients.vercel.app/noise.svg')]"></div>
      </div>
    </Router>
  );
}
