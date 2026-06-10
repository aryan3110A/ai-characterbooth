"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles } from "lucide-react";

interface AILoadingProps {
  styleName: string;
}

const LOADING_STEPS = [
  "Securing camera capture...",
  "Analyzing facial structures...",
  "Locking in skin tone & details...",
  "Preparing AI transformation filters...",
  "Casting magical generation spell...",
  "Stitching thematic outfit details...",
  "Drawing fantasy landscape background...",
  "Polishing details & micro-shading...",
  "Unveiling your final masterpiece...",
];

export function AILoading({ styleName }: AILoadingProps) {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentStepIndex((prev) => (prev + 1) % LOADING_STEPS.length);
    }, 2500);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="relative min-h-screen w-full flex flex-col items-center justify-center p-6 bg-gradient-to-b from-[#03000a] via-[#0b0324] to-[#03000a] overflow-hidden select-none">
      
      {/* Background glow effects */}
      <div className="absolute w-[500px] h-[500px] bg-primary-glow rounded-full blur-[120px] pointer-events-none opacity-30 animate-pulse-slow" />
      <div className="absolute w-[300px] h-[300px] bg-secondary-glow rounded-full blur-[90px] pointer-events-none opacity-35 animate-pulse-slow" style={{ animationDelay: "1s" }} />

      {/* Rotating outer ring */}
      <div className="relative flex items-center justify-center w-64 h-64">
        
        {/* Animated glowing orbit lines */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
          className="absolute inset-0 rounded-full border-4 border-dashed border-purple-500/20"
        />

        <motion.div
          animate={{ rotate: -360 }}
          transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
          className="absolute inset-4 rounded-full border border-dotted border-pink-500/30"
        />

        {/* Pulsing core glow */}
        <motion.div
          animate={{
            scale: [0.95, 1.05, 0.95],
            opacity: [0.5, 0.8, 0.5],
          }}
          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          className="absolute w-44 h-44 rounded-full bg-gradient-to-tr from-purple-600/20 to-pink-600/20 blur-xl"
        />

        {/* Central glowing rotating symbol */}
        <motion.div
          animate={{
            rotate: 360,
            scale: [1, 1.08, 1],
          }}
          transition={{
            rotate: { duration: 8, repeat: Infinity, ease: "linear" },
            scale: { duration: 2.5, repeat: Infinity, ease: "easeInOut" },
          }}
          className="relative z-10 w-36 h-36 rounded-full bg-gradient-to-r from-purple-600 to-pink-600 flex items-center justify-center shadow-[0_0_35px_rgba(139,92,246,0.4)]"
        >
          <Sparkles className="w-16 h-16 text-white text-glow-primary animate-pulse" />
        </motion.div>
      </div>

      {/* Title */}
      <h2 className="text-3xl md:text-4xl font-extrabold text-white mt-12 mb-3 tracking-wide text-center">
        Creating Your{" "}
        <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
          {styleName}
        </span>
      </h2>
      <p className="text-slate-400 text-sm md:text-base font-semibold mb-12 uppercase tracking-widest">
        AI Photo Booth transformation
      </p>

      {/* Messages Carousel with AnimatePresence */}
      <div className="h-10 flex items-center justify-center">
        <AnimatePresence mode="wait">
          <motion.p
            key={currentStepIndex}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.5 }}
            className="text-lg md:text-xl text-slate-200 font-medium tracking-wide text-center"
          >
            {LOADING_STEPS[currentStepIndex]}
          </motion.p>
        </AnimatePresence>
      </div>

      {/* Micro-loading dots */}
      <div className="flex gap-2.5 mt-8">
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            animate={{
              y: ["0px", "-10px", "0px"],
              backgroundColor: ["rgba(168,85,247,0.3)", "rgba(236,72,153,0.8)", "rgba(168,85,247,0.3)"],
            }}
            transition={{
              duration: 1.2,
              repeat: Infinity,
              delay: i * 0.2,
              ease: "easeInOut",
            }}
            className="w-3.5 h-3.5 rounded-full"
          />
        ))}
      </div>
    </div>
  );
}
