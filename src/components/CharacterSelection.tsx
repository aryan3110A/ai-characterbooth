"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, Sparkles } from "lucide-react";
import Image from "next/image";

export interface CharacterPreset {
  id: string;
  name: string;
  thumbnail: string;
  description: string;
  color: string; // Tailwind glow border color class
}

const PRESETS: CharacterPreset[] = [
  {
    id: "maharaja",
    name: "Royal Maharaja",
    thumbnail: "/characters/maharaja.png",
    description: "Vibrant Indian royalty sherwani & gems",
    color: "hover:border-purple-500 hover:shadow-[0_0_20px_rgba(168,85,247,0.3)] border-purple-500/10",
  },
  {
    id: "cyberpunk",
    name: "Cyberpunk Hero",
    thumbnail: "/characters/cyberpunk.png",
    description: "Futuristic neon visors & cyber-suits",
    color: "hover:border-cyan-500 hover:shadow-[0_0_20px_rgba(6,182,212,0.3)] border-cyan-500/10",
  },
  {
    id: "viking",
    name: "Viking Raider",
    thumbnail: "/characters/viking.png",
    description: "Fierce chainmail & majestic sunset hills",
    color: "hover:border-amber-500 hover:shadow-[0_0_20px_rgba(245,158,11,0.3)] border-amber-500/10",
  },
  {
    id: "astronaut",
    name: "Space Commander",
    thumbnail: "/characters/astronaut.png",
    description: "Detailed astronaut suits & planet bridge",
    color: "hover:border-blue-500 hover:shadow-[0_0_20px_rgba(59,130,246,0.3)] border-blue-500/10",
  },
  {
    id: "maharani",
    name: "Royal Maharani",
    thumbnail: "/characters/maharaja.png", // sharing maharaja asset as fallback preview
    description: "Crimson silk sari & heavy gold jewelry",
    color: "hover:border-rose-500 hover:shadow-[0_0_20px_rgba(244,63,94,0.3)] border-rose-500/10",
  },
  {
    id: "samurai",
    name: "Samurai Warrior",
    thumbnail: "/characters/viking.png", // sharing viking asset as fallback preview
    description: "Traditional lacquered armor & cherry blossoms",
    color: "hover:border-red-500 hover:shadow-[0_0_20px_rgba(239,68,68,0.3)] border-red-500/10",
  },
  {
    id: "wizard",
    name: "Wizard of Magic",
    thumbnail: "/characters/maharaja.png",
    description: "Mystical velvet robes & glowing orb staff",
    color: "hover:border-indigo-500 hover:shadow-[0_0_20px_rgba(99,102,241,0.3)] border-indigo-500/10",
  },
  {
    id: "superhero",
    name: "Superhero",
    thumbnail: "/characters/cyberpunk.png",
    description: "Metallic hero suits & towering skyscrapers",
    color: "hover:border-emerald-500 hover:shadow-[0_0_20px_rgba(16,185,129,0.3)] border-emerald-500/10",
  },
  {
    id: "elf",
    name: "Fantasy Elf",
    thumbnail: "/characters/astronaut.png",
    description: "Green-silver robes & mystical glowing forest",
    color: "hover:border-teal-500 hover:shadow-[0_0_20px_rgba(20,184,166,0.3)] border-teal-500/10",
  },
  {
    id: "emperor",
    name: "Ancient Emperor",
    thumbnail: "/characters/viking.png",
    description: "Gold laurel wreaths & Roman marble halls",
    color: "hover:border-yellow-500 hover:shadow-[0_0_20px_rgba(234,179,8,0.3)] border-yellow-500/10",
  }
];

interface CharacterSelectionProps {
  onSelect: (preset: CharacterPreset) => void;
  onBack: () => void;
}

export function CharacterSelection({ onSelect, onBack }: CharacterSelectionProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const handleSelectPreset = (id: string) => {
    setSelectedId(id);
  };

  const handleConfirm = () => {
    const selectedPreset = PRESETS.find((p) => p.id === selectedId);
    if (selectedPreset) {
      onSelect(selectedPreset);
    }
  };

  return (
    <div className="relative min-h-screen w-full flex flex-col justify-between p-6 bg-gradient-to-b from-[#03000a] via-[#08021d] to-[#04010d]">
      
      {/* Top Header */}
      <div className="w-full flex items-center justify-between z-10 select-none">
        <button
          onClick={onBack}
          className="flex items-center gap-2 px-4 py-2 rounded-xl glass-interactive text-slate-300 font-semibold cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Back</span>
        </button>
        <h2 className="text-white text-xl md:text-2xl font-bold tracking-wide flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-purple-400" />
          <span>Select Character Style</span>
        </h2>
        <div className="w-20" /* balancer */ />
      </div>

      {/* Grid of Styles */}
      <div className="flex-1 w-full max-w-5xl mx-auto overflow-y-auto no-scrollbar py-6 flex flex-col items-center justify-center">
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5 w-full px-2 max-h-[60vh] overflow-y-auto no-scrollbar">
          {PRESETS.map((preset) => {
            const isSelected = selectedId === preset.id;
            return (
              <motion.div
                key={preset.id}
                onClick={() => handleSelectPreset(preset.id)}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className={`relative flex flex-col rounded-2xl overflow-hidden glass cursor-pointer border transition-all duration-300 ${
                  isSelected
                    ? "border-purple-400 ring-2 ring-purple-500 shadow-[0_0_25px_rgba(168,85,247,0.4)]"
                    : preset.color
                }`}
              >
                {/* Image Aspect Box */}
                <div className="relative aspect-[4/5] w-full bg-slate-950 overflow-hidden">
                  <Image
                    src={preset.thumbnail}
                    alt={preset.name}
                    fill
                    sizes="(max-width: 768px) 50vw, (max-width: 1200px) 25vw, 20vw"
                    priority
                    className="object-cover"
                  />
                  {/* Selected Indicator Checkbox icon */}
                  {isSelected && (
                    <div className="absolute top-3 right-3 bg-purple-600 text-white rounded-full p-1 border-2 border-white shadow-lg z-10">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-4.5 w-4.5"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={3}
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                  )}

                  {/* Gradient bottom shadow to fade in typography */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/35 to-transparent pointer-events-none" />
                </div>

                {/* Info Text panel */}
                <div className="p-3 bg-slate-900/90 flex flex-col gap-1 select-none">
                  <span className="font-extrabold text-sm text-slate-100 truncate">
                    {preset.name}
                  </span>
                  <span className="text-[10px] text-slate-400 leading-tight line-clamp-2">
                    {preset.description}
                  </span>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Footer transform trigger */}
      <div className="w-full max-w-md mx-auto flex flex-col items-center gap-4 z-10 select-none">
        <button
          disabled={!selectedId}
          onClick={handleConfirm}
          className="w-full relative group flex items-center justify-center gap-3 px-8 py-4.5 rounded-2xl bg-gradient-to-r from-purple-600 to-pink-600 text-white font-extrabold text-lg md:text-xl cursor-pointer disabled:opacity-40 disabled:pointer-events-none shadow-[0_0_20px_rgba(236,72,153,0.25)] hover:shadow-[0_0_30px_rgba(139,92,246,0.4)] transition-all duration-300"
        >
          <Sparkles className="w-5 h-5 animate-spin-slow" />
          <span>Transform Me!</span>
        </button>
        <span className="text-xs text-slate-500 font-semibold tracking-wide text-center">
          Selected character presets are optimized for face-matching algorithms.
        </span>
      </div>
    </div>
  );
}
