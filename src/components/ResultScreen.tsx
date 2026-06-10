"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Download, QrCode, RotateCcw, Home, Sparkles, X, Share2 } from "lucide-react";
import confetti from "canvas-confetti";
import QRCode from "qrcode";
import Image from "next/image";

interface ResultScreenProps {
  originalImage: string;
  generatedImageUrl: string;
  styleName: string;
  onReset: () => void;
  onTryAgain: () => void;
}

export function ResultScreen({
  originalImage,
  generatedImageUrl,
  styleName,
  onReset,
  onTryAgain,
}: ResultScreenProps) {
  const [sliderPosition, setSliderPosition] = useState(50);
  const [isDragging, setIsDragging] = useState(false);
  const [qrCodeUrl, setQrCodeUrl] = useState<string | null>(null);
  const [showQrModal, setShowQrModal] = useState(false);
  
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Trigger confetti and generate QR code on mount
  useEffect(() => {
    // Fire confetti
    const duration = 2.5 * 1000;
    const end = Date.now() + duration;

    const frame = () => {
      confetti({
        particleCount: 4,
        angle: 60,
        spread: 55,
        origin: { x: 0, y: 0.8 },
        colors: ["#a855f7", "#ec4899", "#3b82f6"],
      });
      confetti({
        particleCount: 4,
        angle: 120,
        spread: 55,
        origin: { x: 1, y: 0.8 },
        colors: ["#a855f7", "#ec4899", "#3b82f6"],
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    };
    frame();

    // Generate QR Code containing the generated image URL
    if (generatedImageUrl) {
      QRCode.toDataURL(
        generatedImageUrl,
        {
          width: 300,
          margin: 2,
          color: {
            dark: "#0b0324",
            light: "#ffffff",
          },
        },
        (err, url) => {
          if (err) {
            console.error("QR Code generation error:", err);
          } else {
            setQrCodeUrl(url);
          }
        }
      );
    }
  }, [generatedImageUrl]);

  // Handle slider sweep drag event
  const handleMove = (clientX: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    const position = Math.max(0, Math.min(100, (x / rect.width) * 100));
    setSliderPosition(position);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length > 0) {
      handleMove(e.touches[0].clientX);
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (e.buttons === 1 || isDragging) {
      handleMove(e.clientX);
    }
  };

  // Direct image download trigger
  const handleDownload = async () => {
    try {
      const response = await fetch(generatedImageUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `booth-transform-${styleName.toLowerCase().replace(/\s+/g, "-")}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (e) {
      // Fallback: Open URL in new window
      window.open(generatedImageUrl, "_blank");
    }
  };

  return (
    <div className="relative min-h-screen w-full flex flex-col justify-between p-6 bg-gradient-to-b from-[#03000a] via-[#08021d] to-[#04010d]">
      
      {/* Top Header */}
      <div className="w-full flex items-center justify-between z-10 select-none">
        <button
          onClick={onReset}
          className="flex items-center gap-2 px-4 py-2 rounded-xl glass-interactive text-slate-300 font-semibold cursor-pointer"
        >
          <Home className="w-5 h-5" />
          <span>Home</span>
        </button>
        <h2 className="text-white text-xl md:text-2xl font-bold tracking-wide flex items-center gap-2 text-glow-primary">
          <Sparkles className="w-5 h-5 text-purple-400" />
          <span>Your Masterpiece</span>
        </h2>
        <button
          onClick={handleDownload}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-purple-600/35 hover:bg-purple-600 border border-purple-500/20 text-white font-semibold cursor-pointer transition-colors shadow-lg"
        >
          <Download className="w-5 h-5" />
          <span className="hidden sm:inline">Save</span>
        </button>
      </div>

      {/* Main interactive split slider comparison */}
      <div className="flex-1 w-full max-w-lg mx-auto flex items-center justify-center my-6 select-none">
        <div
          ref={containerRef}
          onMouseMove={handleMouseMove}
          onTouchMove={handleTouchMove}
          onMouseDown={() => setIsDragging(true)}
          onMouseUp={() => setIsDragging(false)}
          onMouseLeave={() => setIsDragging(false)}
          className="relative w-full aspect-square rounded-3xl overflow-hidden glass shadow-[0_0_50px_rgba(139,92,246,0.25)] border border-purple-500/20 cursor-ew-resize select-none"
        >
          {/* Left / Original image (stays behind) */}
          <div className="absolute inset-0 w-full h-full select-none">
            <img
              src={originalImage}
              alt="Original Capture"
              className="w-full h-full object-cover pointer-events-none"
            />
            {/* Original label */}
            <div className="absolute bottom-6 left-6 px-3 py-1.5 rounded-lg bg-black/60 backdrop-blur-md text-xs font-bold text-slate-300 pointer-events-none">
              Original
            </div>
          </div>

          {/* Right / Generated image (sweeps over) */}
          <div
            className="absolute inset-y-0 right-0 overflow-hidden select-none"
            style={{ left: `${sliderPosition}%` }}
          >
            <div
              className="absolute inset-y-0 right-0 w-[448px] h-[448px]"
              style={{ width: containerRef.current?.getBoundingClientRect().width || "100%" }}
            >
              <img
                src={generatedImageUrl}
                alt={`Transformed ${styleName}`}
                className="w-full h-full object-cover pointer-events-none"
              />
            </div>
            {/* Transformed label */}
            <div className="absolute bottom-6 right-6 px-3 py-1.5 rounded-lg bg-purple-900/80 backdrop-blur-md text-xs font-bold text-white border border-purple-500/30 pointer-events-none">
              {styleName}
            </div>
          </div>

          {/* Divider Drag handle */}
          <div
            className="absolute inset-y-0 w-1 bg-gradient-to-b from-purple-400 via-pink-500 to-purple-400 cursor-ew-resize pointer-events-none"
            style={{ left: `${sliderPosition}%` }}
          >
            {/* Center bubble */}
            <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-[0_0_15px_rgba(139,92,246,0.6)] border border-purple-500 pointer-events-none">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-6 w-6 text-purple-600 rotate-90"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2.5}
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 9l4-4 4 4m0 6l-4 4-4-4" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Control Action Buttons */}
      <div className="w-full max-w-md mx-auto flex flex-col gap-4 z-10 select-none">
        
        {/* Share / QR trigger */}
        <div className="flex gap-4">
          <button
            onClick={() => setShowQrModal(true)}
            className="flex-1 flex items-center justify-center gap-2 py-4 rounded-2xl glass-interactive text-purple-300 font-bold border-purple-500/20 cursor-pointer shadow-lg shadow-purple-950/20"
          >
            <QrCode className="w-5 h-5" />
            <span>Scan QR Code</span>
          </button>
          
          <button
            onClick={handleDownload}
            className="flex-1 flex items-center justify-center gap-2 py-4 rounded-2xl glass-interactive text-pink-300 font-bold border-pink-500/20 cursor-pointer shadow-lg shadow-pink-950/20"
          >
            <Download className="w-5 h-5" />
            <span>Download</span>
          </button>
        </div>

        {/* Retry / Try presets */}
        <div className="flex gap-4">
          <button
            onClick={onTryAgain}
            className="flex-1 flex items-center justify-center gap-2 py-4.5 rounded-2xl bg-gradient-to-r from-purple-600 to-pink-600 text-white font-extrabold text-lg cursor-pointer shadow-[0_0_20px_rgba(139,92,246,0.3)] hover:shadow-[0_0_30px_rgba(236,72,153,0.4)]"
          >
            <RotateCcw className="w-5 h-5" />
            <span>Try Another Style</span>
          </button>
        </div>

        <button
          onClick={onReset}
          className="text-xs text-slate-500 hover:text-slate-400 font-semibold uppercase tracking-widest text-center cursor-pointer transition-colors mt-2"
        >
          Exit Session
        </button>
      </div>

      {/* QR Code Sharing Modal */}
      <AnimatePresence>
        {showQrModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/80 backdrop-blur-md z-30 flex items-center justify-center p-6"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative w-full max-w-sm rounded-3xl p-8 glass border-purple-500/30 flex flex-col items-center shadow-[0_0_50px_rgba(139,92,246,0.3)] text-center select-none"
            >
              {/* Close Button */}
              <button
                onClick={() => setShowQrModal(false)}
                className="absolute top-4 right-4 text-slate-400 hover:text-white cursor-pointer transition-colors p-2.5 rounded-full hover:bg-white/5"
              >
                <X className="w-6 h-6" />
              </button>

              <QrCode className="w-8 h-8 text-purple-400 animate-pulse mb-2" />
              <h3 className="text-xl font-extrabold text-white mb-2">Scan to Download</h3>
              <p className="text-xs text-slate-400 max-w-[85%] mb-6">
                Scan this QR code using your smartphone camera or scanner to view and download your AI portrait instantly.
              </p>

              {/* QR Image Container */}
              <div className="bg-white p-4.5 rounded-2xl shadow-inner mb-6 shadow-purple-950/20">
                {qrCodeUrl ? (
                  <img src={qrCodeUrl} alt="Download QR Code" className="w-48 h-48" />
                ) : (
                  <div className="w-48 h-48 flex items-center justify-center text-slate-800 font-bold">
                    Generating...
                  </div>
                )}
              </div>

              <span className="text-[10px] text-slate-500 font-semibold tracking-wider uppercase">
                Generated image link expires in 24 hours.
              </span>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
