import { motion } from "motion/react";
import { Play, Info } from "lucide-react";
import { useEffect, useRef } from "react";
import * as THREE from "three";

export default function Hero() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    
    renderer.setSize(window.innerWidth, window.innerHeight);
    containerRef.current.appendChild(renderer.domElement);

    const particlesGeometry = new THREE.BufferGeometry();
    const particlesCount = 2000;
    const posArray = new Float32Array(particlesCount * 3);

    for (let i = 0; i < particlesCount * 3; i++) {
      posArray[i] = (Math.random() - 0.5) * 10;
    }

    particlesGeometry.setAttribute("position", new THREE.BufferAttribute(posArray, 3));
    const particlesMaterial = new THREE.PointsMaterial({
      size: 0.005,
      color: "#00f2ff",
      transparent: true,
      opacity: 0.5,
    });

    const particlesMesh = new THREE.Points(particlesGeometry, particlesMaterial);
    scene.add(particlesMesh);

    camera.position.z = 3;

    const animate = () => {
      requestAnimationFrame(animate);
      particlesMesh.rotation.y += 0.001;
      particlesMesh.rotation.x += 0.0005;
      renderer.render(scene, camera);
    };

    animate();

    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };

    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
      renderer.dispose();
    };
  }, []);

  return (
    <section className="relative h-screen w-full overflow-hidden flex items-center justify-center">
      {/* Background Video Placeholder */}
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-black/80 z-10"></div>
        <video 
          autoPlay 
          muted 
          loop 
          className="w-full h-full object-cover opacity-60"
          src="https://assets.mixkit.co/videos/preview/mixkit-stars-in-the-night-sky-11640-large.mp4"
        ></video>
      </div>

      {/* Three.js Particles */}
      <div ref={containerRef} className="absolute inset-0 z-0 pointer-events-none"></div>

      <div className="relative z-20 text-center px-4">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: "easeOut" }}
        >
          <h1 className="text-6xl md:text-8xl font-display font-bold tracking-tighter mb-4 uppercase">
            SATYA <span className="text-neon-blue">FILMS</span>
          </h1>
          <p className="text-xl md:text-2xl text-white/60 font-light tracking-widest mb-12 uppercase">
            By Satyajit Rathod — Creating Stories with AI
          </p>
          
          <div className="flex flex-col md:flex-row items-center justify-center gap-6">
            <button className="group relative px-8 py-4 bg-white text-black font-bold uppercase tracking-widest rounded-full overflow-hidden transition-all hover:scale-105 active:scale-95">
              <span className="relative z-10 flex items-center gap-2">
                <Play className="w-5 h-5 fill-current" />
                Watch Films
              </span>
              <div className="absolute inset-0 bg-neon-blue translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
            </button>
            
            <button className="px-8 py-4 glass rounded-full font-bold uppercase tracking-widest hover:bg-white/10 transition-all">
              <span className="flex items-center gap-2">
                <Info className="w-5 h-5" />
                Explore Studio
              </span>
            </button>
          </div>
        </motion.div>
      </div>

      {/* Scroll Indicator */}
      <motion.div 
        animate={{ y: [0, 10, 0] }}
        transition={{ duration: 2, repeat: Infinity }}
        className="absolute bottom-12 left-1/2 -translate-x-1/2 z-20"
      >
        <div className="w-[1px] h-16 bg-gradient-to-b from-neon-blue to-transparent"></div>
      </motion.div>
    </section>
  );
}
