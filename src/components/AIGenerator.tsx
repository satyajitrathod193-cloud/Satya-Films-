import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Sparkles, Loader2, Play, Download, Image as ImageIcon, Mic, AlertCircle } from "lucide-react";
import { generateFilmPoster, generateFilmNarration, generateFilmScript } from "../services/ai";

export default function AIGenerator() {
  const [title, setTitle] = useState("");
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    poster: string | null;
    audio: string | null;
    script: string | null;
  } | null>(null);

  const handleGenerate = async () => {
    if (!title || !prompt) return;
    setLoading(true);
    setResult(null);
    setError(null);
    try {
      const [poster, audio, script] = await Promise.all([
        generateFilmPoster(title, prompt),
        generateFilmNarration(title, prompt),
        generateFilmScript(title, prompt)
      ]);
      
      if (!poster && !audio && script.includes("failed")) {
        throw new Error("All AI models failed to respond. Please try again later.");
      }
      
      setResult({ poster, audio, script });
    } catch (error) {
      console.error("Generation failed", error);
      setError(error instanceof Error ? error.message : "Internal error encountered. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="py-24 px-8 bg-gradient-to-b from-black to-zinc-950">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-neon-purple/10 text-neon-purple text-xs font-bold uppercase tracking-widest mb-4 border border-neon-purple/20">
            <Sparkles className="w-4 h-4" />
            Experimental AI Lab
          </div>
          <h2 className="text-5xl font-display font-bold uppercase tracking-tighter mb-4">
            AI Film <span className="text-neon-purple">Generator</span>
          </h2>
          <p className="text-white/60 max-w-2xl mx-auto">
            Input your story idea and let our AI models generate a cinematic poster, voice narration, and trailer script in seconds.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
          {/* Input Panel */}
          <div className="glass p-8 rounded-3xl space-y-6">
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-white/40">Film Title</label>
              <input 
                type="text" 
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Neon Horizon"
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-neon-purple transition-colors"
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-white/40">Story Prompt</label>
              <textarea 
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Describe your film's atmosphere, characters, and plot..."
                rows={4}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-neon-purple transition-colors resize-none"
              />
            </div>
            <button 
              onClick={handleGenerate}
              disabled={loading || !title || !prompt}
              className="w-full py-4 bg-neon-purple text-white font-bold uppercase tracking-widest rounded-xl hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Generating Magic...
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  Generate Concept
                </>
              )}
            </button>
          </div>

          {/* Result Panel */}
          <div className="relative min-h-[400px] flex items-center justify-center">
            <AnimatePresence mode="wait">
              {!result && !loading && (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="text-center text-white/20"
                >
                  <Sparkles className="w-16 h-16 mx-auto mb-4 opacity-10" />
                  <p className="uppercase tracking-widest text-sm">Your creation will appear here</p>
                </motion.div>
              )}

              {loading && (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex flex-col items-center gap-4"
                >
                  <div className="w-12 h-12 border-4 border-neon-purple border-t-transparent rounded-full animate-spin"></div>
                  <p className="text-neon-purple font-bold uppercase tracking-widest animate-pulse">Processing AI Models</p>
                </motion.div>
              )}

              {error && (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-center space-y-4"
                >
                  <div className="w-12 h-12 rounded-full bg-red-500/10 flex items-center justify-center mx-auto text-red-500">
                    <AlertCircle className="w-6 h-6" />
                  </div>
                  <p className="text-red-500 text-xs font-bold uppercase tracking-widest">{error}</p>
                  <button 
                    onClick={handleGenerate}
                    className="text-[10px] text-white/40 hover:text-white underline uppercase tracking-widest"
                  >
                    Try Again
                  </button>
                </motion.div>
              )}

              {result && !loading && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="w-full space-y-6"
                >
                  <div className="grid grid-cols-2 gap-4">
                    <div className="aspect-[3/4] rounded-2xl overflow-hidden glass relative group">
                      {result.poster && (
                        <img src={result.poster} alt="AI Poster" className="w-full h-full object-cover" />
                      )}
                      <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                        <button className="p-2 rounded-full bg-white/10 hover:bg-white/20"><Download className="w-4 h-4" /></button>
                      </div>
                    </div>
                    <div className="space-y-4">
                      <div className="glass p-4 rounded-2xl">
                        <div className="flex items-center gap-2 mb-2 text-neon-purple">
                          <Mic className="w-4 h-4" />
                          <span className="text-[10px] font-bold uppercase tracking-widest">AI Narration</span>
                        </div>
                        {result.audio && (
                          <audio controls src={result.audio} className="w-full h-8 opacity-60" />
                        )}
                      </div>
                      <div className="glass p-4 rounded-2xl h-[calc(100%-80px)] overflow-y-auto">
                        <div className="flex items-center gap-2 mb-2 text-neon-blue">
                          <Sparkles className="w-4 h-4" />
                          <span className="text-[10px] font-bold uppercase tracking-widest">Trailer Script</span>
                        </div>
                        <p className="text-xs text-white/60 leading-relaxed italic">
                          {result.script}
                        </p>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
