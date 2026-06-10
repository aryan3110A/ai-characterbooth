"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Sparkles, Camera } from "lucide-react";

interface WelcomeScreenProps {
  onStart: () => void;
}

interface Particle {
  id: number;
  size: number;
  x: number;
  y: number;
  driftX: number;
  duration: number;
  delay: number;
}

export function WelcomeScreen({ onStart }: WelcomeScreenProps) {
  const [particles, setParticles] = useState<Particle[]>([]);

  useEffect(() => {
    const list = Array.from({ length: 15 }, (_, i) => ({
      id: i,
      size: Math.random() * 8 + 4,
      x: Math.random() * 100,
      y: Math.random() * 100,
      driftX: Math.random() * 40 - 20,
      duration: Math.random() * 10 + 10,
      delay: Math.random() * 5,
    }));
    setParticles(list);
  }, []);

  return (
    <div className="relative min-h-screen w-full flex flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-[#060012] via-[#0b0324] to-[#03000a]">
      {/* Radial glow background effect */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary-glow rounded-full blur-[120px] pointer-events-none opacity-40 animate-pulse-slow" />
      <div className="absolute top-1/3 left-1/4 w-[400px] h-[400px] bg-secondary-glow rounded-full blur-[100px] pointer-events-none opacity-30 animate-pulse-slow" />

      {/* Floating particles background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {particles.map((p) => (
          <motion.div
            key={p.id}
            className="absolute rounded-full bg-purple-400/20"
            style={{
              width: p.size,
              height: p.size,
              left: `${p.x}%`,
              top: `${p.y}%`,
            }}
            animate={{
              y: ["0px", "-100px", "0px"],
              x: ["0px", `${p.driftX}px`, "0px"],
              opacity: [0.2, 0.6, 0.2],
            }}
            transition={{
              duration: p.duration,
              repeat: Infinity,
              delay: p.delay,
              ease: "easeInOut",
            }}
          />
        ))}
      </div>

      {/* Main content container */}
      <div className="relative z-10 text-center max-w-4xl px-6 flex flex-col items-center select-none">
        {/* Floating animated badge */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="flex items-center gap-2 px-4 py-2 rounded-full glass border-purple-500/30 text-purple-300 text-sm font-semibold tracking-wider uppercase mb-8 shadow-[0_0_15px_rgba(139,92,246,0.1)]"
        >
          <Sparkles className="w-4 h-4 text-purple-400 animate-spin-slow" />
          <span>Interactive AI Experience</span>
        </motion.div>

        {/* Big animated heading */}
        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="text-5xl md:text-7xl lg:text-8xl font-extrabold tracking-tight text-white mb-6 leading-tight select-none"
        >
          Become Anyone <br />
          <span className="bg-gradient-to-r from-purple-400 via-pink-500 to-amber-300 bg-clip-text text-transparent text-glow-primary">
            You Imagine
          </span>
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.4 }}
          className="text-lg md:text-2xl text-slate-300 max-w-2xl mb-12 font-medium leading-relaxed select-none"
        >
          Step in front of the camera, pick a magical theme, and watch our AI instantly transform you into legendary royalty, warriors, and heroes.
        </motion.p>

        {/* Start Button */}
        <motion.button
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          transition={{ duration: 0.3, type: "spring", stiffness: 300, damping: 15 }}
          onClick={onStart}
          className="relative group flex items-center gap-3 px-10 py-5 rounded-2xl bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold text-xl md:text-2xl cursor-pointer shadow-[0_0_30px_rgba(236,72,153,0.3)] hover:shadow-[0_0_40px_rgba(139,92,246,0.5)] overflow-hidden transition-all duration-300 select-none"
        >
          {/* Glowing button background slide on hover */}
          <div className="absolute inset-0 bg-gradient-to-r from-pink-600 to-purple-600 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          
          <Camera className="w-6 h-6 md:w-8 md:h-8 relative z-10 animate-pulse" />
          <span className="relative z-10">Start Experience</span>

          {/* Sparkle effects */}
          <span className="absolute -top-6 -right-6 w-12 h-12 bg-white/20 rounded-full blur-xl group-hover:scale-150 transition-transform duration-500" />
        </motion.button>
      </div>

      {/* Decorative side banners to mimic theme parks */}
      <div className="absolute bottom-6 left-6 text-xs text-slate-500 tracking-wider uppercase font-semibold">
        AI Character Booth v1.0
      </div>
      <div className="absolute bottom-6 right-6 text-xs text-slate-500 tracking-wider uppercase font-semibold">
        Touch to begin
      </div>
    </div>
  );
}
