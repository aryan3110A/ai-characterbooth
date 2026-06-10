"use client";

import { useState } from "react";
import { WelcomeScreen } from "@/components/WelcomeScreen";
import { CameraCapture } from "@/components/CameraCapture";
import { CharacterSelection, CharacterPreset } from "@/components/CharacterSelection";
import { AILoading } from "@/components/AILoading";
import { ResultScreen } from "@/components/ResultScreen";
import { useInactivityReset } from "@/hooks/useInactivityReset";
import { motion, AnimatePresence } from "framer-motion";
import { AlertCircle, RotateCcw } from "lucide-react";

type ScreenState = "WELCOME" | "CAPTURE" | "SELECTION" | "GENERATING" | "RESULT";

const getApiUrl = (path: string): string => {
  const apiBase = process.env.NEXT_PUBLIC_API_URL || "";
  return `${apiBase}${path}`;
};

export default function Home() {
  const [screen, setScreen] = useState<ScreenState>("WELCOME");
  
  // Transient user states
  const [capturedPhoto, setCapturedPhoto] = useState<string | null>(null);
  const [selectedPreset, setSelectedPreset] = useState<CharacterPreset | null>(null);
  const [generatedPhotoUrl, setGeneratedPhotoUrl] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Inactivity callback: Resets the app to the Welcome Screen and clears all session states
  const handleSessionReset = () => {
    setCapturedPhoto(null);
    setSelectedPreset(null);
    setGeneratedPhotoUrl(null);
    setErrorMessage(null);
    setScreen("WELCOME");
    console.log("[Kiosk Session] Session cleared due to inactivity or exit.");
  };

  // Wire up the inactivity hook (timeout 45s, warning visible 10s before timeout)
  const { showWarning, timeLeft, resetTimers } = useInactivityReset({
    timeoutMs: 45000,
    warningMs: 10000,
    onReset: handleSessionReset,
  });

  // Camera capture confirmed
  const handleCaptureConfirmed = (imageDataUri: string) => {
    setCapturedPhoto(imageDataUri);
    setScreen("SELECTION");
  };

  // Preset selected: trigger AI transformation request
  const handlePresetSelected = async (preset: CharacterPreset) => {
    setSelectedPreset(preset);
    setScreen("GENERATING");
    setErrorMessage(null);

    try {
      const response = await fetch(getApiUrl("/api/transform"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          image_data: capturedPhoto,
          style_id: preset.id,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to generate stylized image");
      }

      setGeneratedPhotoUrl(data.url);
      setScreen("RESULT");
    } catch (err: any) {
      console.error("[Transformation Error]", err);
      setErrorMessage(err.message || "An unexpected error occurred during the AI transformation.");
      setScreen("SELECTION"); // Return to selection so they can retry
    }
  };

  const handleRetryTransformation = () => {
    if (selectedPreset) {
      handlePresetSelected(selectedPreset);
    }
  };

  return (
    <div className="relative min-h-screen w-full select-none text-white overflow-hidden bg-black font-sans">
      
      {/* Screen Render Switcher */}
      <div className="w-full min-h-screen">
        {screen === "WELCOME" && (
          <WelcomeScreen onStart={() => setScreen("CAPTURE")} />
        )}
        
        {screen === "CAPTURE" && (
          <CameraCapture
            onCapture={handleCaptureConfirmed}
            onBack={handleSessionReset}
          />
        )}
        
        {screen === "SELECTION" && (
          <CharacterSelection
            onSelect={handlePresetSelected}
            onBack={() => setScreen("CAPTURE")}
          />
        )}
        
        {screen === "GENERATING" && selectedPreset && (
          <AILoading styleName={selectedPreset.name} />
        )}
        
        {screen === "RESULT" && capturedPhoto && generatedPhotoUrl && selectedPreset && (
          <ResultScreen
            originalImage={capturedPhoto}
            generatedImageUrl={generatedPhotoUrl}
            styleName={selectedPreset.name}
            onReset={handleSessionReset}
            onTryAgain={() => {
              setGeneratedPhotoUrl(null);
              setScreen("SELECTION");
            }}
          />
        )}
      </div>

      {/* Global Error Alert Overlay Modal */}
      <AnimatePresence>
        {errorMessage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/85 backdrop-blur-sm z-50 flex items-center justify-center p-6"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="w-full max-w-md rounded-3xl p-8 glass border-red-500/30 flex flex-col items-center text-center shadow-[0_0_50px_rgba(239,68,68,0.2)]"
            >
              <AlertCircle className="w-12 h-12 text-red-500 animate-bounce mb-4" />
              <h3 className="text-2xl font-extrabold text-white mb-2">Transformation Failed</h3>
              <p className="text-sm text-slate-300 mb-8 leading-relaxed">
                {errorMessage}
              </p>

              <div className="flex gap-4 w-full">
                <button
                  onClick={() => setErrorMessage(null)}
                  className="flex-1 py-3.5 rounded-xl glass-interactive text-slate-300 font-bold border-white/10 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={handleRetryTransformation}
                  className="flex-1 py-3.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold cursor-pointer shadow-lg flex items-center justify-center gap-2"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Retry</span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Kiosk Mode Inactivity Warning Overlay Modal */}
      <AnimatePresence>
        {showWarning && screen !== "WELCOME" && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/90 backdrop-blur-md z-[100] flex items-center justify-center p-6"
          >
            <motion.div
              initial={{ scale: 0.95, y: 10 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 10 }}
              className="w-full max-w-sm rounded-3xl p-8 glass border-purple-500/20 flex flex-col items-center text-center shadow-[0_0_50px_rgba(139,92,246,0.35)]"
            >
              {/* Countdown circle */}
              <div className="w-24 h-24 rounded-full border-4 border-purple-500 flex items-center justify-center mb-6 shadow-[0_0_20px_rgba(139,92,246,0.3)] bg-purple-950/20">
                <span className="text-4xl font-black text-white">{timeLeft}</span>
              </div>

              <h3 className="text-2xl font-black text-white mb-2">Are you still there?</h3>
              <p className="text-sm text-slate-400 mb-8 max-w-[85%] leading-relaxed">
                This booth will automatically reset to the welcome screen in a few seconds to protect your privacy.
              </p>

              <button
                onClick={resetTimers}
                className="w-full py-4 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white font-extrabold text-lg cursor-pointer shadow-[0_0_15px_rgba(236,72,153,0.3)]"
              >
                Keep Exploring!
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
