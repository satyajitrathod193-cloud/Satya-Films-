import { motion } from "motion/react";
import { Github, Twitter, Instagram, Youtube, Mail } from "lucide-react";

export default function Profile() {
  return (
    <section className="py-24 px-8 bg-black">
      <div className="max-w-4xl mx-auto glass p-12 rounded-[3rem] relative overflow-hidden">
        {/* Background Glow */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-neon-blue/10 blur-[100px] -z-10"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-neon-purple/10 blur-[100px] -z-10"></div>

        <div className="flex flex-col md:flex-row items-center gap-12">
          <motion.div 
            whileHover={{ scale: 1.05 }}
            className="relative"
          >
            <div className="w-48 h-48 rounded-3xl overflow-hidden border-2 border-neon-blue/20">
              <img 
                src="https://picsum.photos/seed/satyajit/400/400" 
                alt="Satyajit Rathod" 
                className="w-full h-full object-cover"
              />
            </div>
            <div className="absolute -bottom-4 -right-4 p-3 rounded-2xl bg-neon-blue text-black">
              <SparklesIcon className="w-6 h-6" />
            </div>
          </motion.div>

          <div className="flex-1 text-center md:text-left">
            <h2 className="text-4xl font-display font-bold uppercase tracking-tighter mb-2">
              Satyajit <span className="text-neon-blue">Rathod</span>
            </h2>
            <p className="text-neon-blue text-sm font-bold uppercase tracking-[0.3em] mb-6">
              AI Film Creator & Visionary
            </p>
            <p className="text-white/60 leading-relaxed mb-8">
              Pushing the boundaries of storytelling through the lens of artificial intelligence. Satyajit specializes in cinematic AI generation, blending traditional filmmaking techniques with cutting-edge neural networks to create immersive digital worlds.
            </p>

            <div className="flex items-center justify-center md:justify-start gap-6">
              <SocialLink icon={<Instagram className="w-5 h-5" />} href="#" />
              <SocialLink icon={<Twitter className="w-5 h-5" />} href="#" />
              <SocialLink icon={<Youtube className="w-5 h-5" />} href="#" />
              <SocialLink icon={<Github className="w-5 h-5" />} href="#" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function SocialLink({ icon, href }: { icon: React.ReactNode; href: string }) {
  return (
    <a 
      href={href} 
      className="p-3 rounded-xl bg-white/5 hover:bg-neon-blue hover:text-black transition-all duration-300"
    >
      {icon}
    </a>
  );
}

function SparklesIcon({ className }: { className?: string }) {
  return (
    <svg 
      className={className} 
      fill="none" 
      viewBox="0 0 24 24" 
      stroke="currentColor"
    >
      <path 
        strokeLinecap="round" 
        strokeLinejoin="round" 
        strokeWidth={2} 
        d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-7.714 2.143L11 21l-2.286-6.857L1 12l7.714-2.143L11 3z" 
      />
    </svg>
  );
}
