"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Camera, RotateCcw, Check, ArrowLeft, RefreshCw } from "lucide-react";

interface CameraCaptureProps {
  onCapture: (imageDataUri: string) => void;
  onBack: () => void;
}

export function CameraCapture({ onCapture, onBack }: CameraCaptureProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [isCountingDown, setIsCountingDown] = useState(false);
  const [countdown, setCountdown] = useState(3);
  const [isCameraActive, setIsCameraActive] = useState(false);

  // Web Audio API Synthesizer to play countdown beeps and camera shutter sounds
  const playSynthSound = (frequency: number, duration: number, type: OscillatorType = "sine") => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(frequency, ctx.currentTime);
      
      gainNode.gain.setValueAtTime(0.1, ctx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + duration);

      osc.connect(gainNode);
      gainNode.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch (e) {
      console.warn("Sound blocked or not supported:", e);
    }
  };

  // Start webcam
  const startCamera = async () => {
    setCameraError(null);
    setIsCameraActive(false);
    try {
      // Clean up previous stream if any
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }

      // First attempt: Ideal Kiosk constraints (1080x1080 square user-facing stream)
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 1080 },
          height: { ideal: 1080 },
          aspectRatio: 1, // Prefer square framing for character transforms
          facingMode: "user", // front camera
        },
        audio: false,
      });

      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        videoRef.current.onloadedmetadata = () => {
          setIsCameraActive(true);
        };
      }
    } catch (err: any) {
      console.warn("First webcam attempt failed, retrying with basic constraints:", err);
      try {
        // Fallback: Permissive constraints to fetch any available active camera device (e.g. desktop USB camera)
        const fallbackStream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: false,
        });
        setStream(fallbackStream);
        if (videoRef.current) {
          videoRef.current.srcObject = fallbackStream;
          videoRef.current.onloadedmetadata = () => {
            setIsCameraActive(true);
          };
        }
      } catch (fallbackErr: any) {
        console.error("Webcam fallback access failed:", fallbackErr);
        setCameraError(
          "Could not access your camera. Please ensure a camera device is connected and permissions are granted."
        );
      }
    }
  };

  useEffect(() => {
    startCamera();
    return () => {
      // Clean up stream on unmount
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  // Countdown and snapshot capture
  const handleStartCountdown = () => {
    if (isCountingDown || capturedImage) return;

    setIsCountingDown(true);
    setCountdown(3);
    playSynthSound(600, 0.15, "triangle"); // Start countdown beep

    let count = 3;
    const interval = setInterval(() => {
      count -= 1;
      if (count > 0) {
        setCountdown(count);
        playSynthSound(600, 0.15, "triangle"); // Standard countdown beep
      } else {
        clearInterval(interval);
        // Play camera shutter sound
        playSynthSound(1000, 0.3, "sawtooth");
        takeSnapshot();
        setIsCountingDown(false);
      }
    }, 1000);
  };

  const takeSnapshot = () => {
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    
    // Set canvas dimensions to create a high-quality square selfie
    const size = Math.min(video.videoWidth, video.videoHeight);
    canvas.width = size;
    canvas.height = size;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Flip horizontal to replicate mirror selfie effect
    ctx.translate(size, 0);
    ctx.scale(-1, 1);

    // Crop center square of video stream
    const sx = (video.videoWidth - size) / 2;
    const sy = (video.videoHeight - size) / 2;

    ctx.drawImage(video, sx, sy, size, size, 0, 0, size, size);

    // Get Base64 data URI
    const dataUri = canvas.toDataURL("image/jpeg", 0.9);
    setCapturedImage(dataUri);

    // Stop camera stream to save resources while reviewing
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      setStream(null);
    }
  };

  const handleRetake = () => {
    setCapturedImage(null);
    startCamera();
  };

  const handleAcceptImage = () => {
    if (capturedImage) {
      onCapture(capturedImage);
    }
  };

  return (
    <div className="relative min-h-screen w-full flex flex-col items-center justify-between p-6 bg-gradient-to-b from-[#03000a] via-[#09021e] to-[#04010d]">
      {/* Hidden offscreen canvas for snapshot rendering */}
      <canvas ref={canvasRef} className="hidden" />

      {/* Top Header */}
      <div className="w-full flex items-center justify-between z-10 max-w-2xl select-none">
        <button
          onClick={onBack}
          className="flex items-center gap-2 px-4 py-2 rounded-xl glass-interactive text-slate-300 font-semibold cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Back</span>
        </button>
        <h2 className="text-white text-xl md:text-2xl font-bold tracking-wide">
          {capturedImage ? "Review Photo" : "Capture Selfie"}
        </h2>
        <div className="w-20" /* placeholder to balance back button */ />
      </div>

      {/* Camera Stream/Capture Area */}
      <div className="relative w-full max-w-md aspect-square rounded-3xl overflow-hidden glass shadow-[0_0_50px_rgba(139,92,246,0.15)] my-6">
        
        {/* Face guide template overlay (only visible when camera is active and not counting down) */}
        {!capturedImage && isCameraActive && !isCountingDown && (
          <div className="absolute inset-0 z-10 pointer-events-none flex flex-col items-center justify-center p-8 select-none">
            {/* Dotted face outline */}
            <div className="w-[70%] h-[75%] border-2 border-dashed border-purple-400/40 rounded-full flex flex-col items-center justify-center relative">
              <div className="absolute top-[35%] w-[80%] h-px border-t border-dotted border-purple-400/20" />
              <span className="text-xs text-purple-300/40 tracking-wider font-semibold uppercase absolute bottom-8">
                Position Face Here
              </span>
            </div>
          </div>
        )}

        {/* Live Video */}
        {!capturedImage && (
          <div className="w-full h-full relative">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover scale-x-[-1]" // mirror display
            />
            
            {/* Camera loading state */}
            {!isCameraActive && !cameraError && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/60 text-slate-300 gap-3">
                <RefreshCw className="w-8 h-8 animate-spin text-purple-400" />
                <span className="font-semibold tracking-wider">Activating Camera...</span>
              </div>
            )}
            
            {/* Camera Permission Errors */}
            {cameraError && (
              <div className="absolute inset-0 flex flex-col items-center justify-center p-8 bg-black/85 text-center text-red-400 gap-4">
                <p className="font-medium text-sm leading-relaxed">{cameraError}</p>
                <button
                  onClick={startCamera}
                  className="px-6 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-semibold flex items-center gap-2 cursor-pointer shadow-lg shadow-purple-900/30"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Retry Connection</span>
                </button>
              </div>
            )}
          </div>
        )}

        {/* Captured Photo Preview */}
        {capturedImage && (
          <img
            src={capturedImage}
            alt="Selfie Preview"
            className="w-full h-full object-cover"
          />
        )}

        {/* Countdown overlay */}
        <AnimatePresence>
          {isCountingDown && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/40 z-20 flex items-center justify-center pointer-events-none"
            >
              <motion.span
                key={countdown}
                initial={{ scale: 0.2, opacity: 0 }}
                animate={{ scale: 1.5, opacity: 1 }}
                exit={{ scale: 2.5, opacity: 0 }}
                transition={{ duration: 0.9 }}
                className="text-9xl font-black text-transparent bg-gradient-to-b from-purple-400 to-pink-500 bg-clip-text text-glow-primary"
              >
                {countdown}
              </motion.span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Interactive Controls Panel */}
      <div className="w-full max-w-md flex flex-col items-center justify-center gap-6 z-10 select-none">
        
        {/* Camera capture triggers */}
        {!capturedImage && (
          <div className="flex flex-col items-center gap-2">
            <button
              disabled={!isCameraActive || isCountingDown}
              onClick={handleStartCountdown}
              className="w-24 h-24 rounded-full bg-white flex items-center justify-center cursor-pointer shadow-[0_0_35px_rgba(255,255,255,0.3)] disabled:opacity-40 hover:scale-105 active:scale-95 disabled:pointer-events-none transition-transform duration-200"
            >
              <div className="w-[84px] h-[84px] rounded-full border-4 border-slate-900 bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center">
                <Camera className="w-8 h-8 text-white animate-pulse" />
              </div>
            </button>
            <span className="text-xs text-slate-400 font-semibold tracking-widest uppercase">
              Capture in 3s
            </span>
          </div>
        )}

        {/* Photo review actions */}
        {capturedImage && (
          <div className="flex items-center gap-8 w-full px-4">
            <button
              onClick={handleRetake}
              className="flex-1 flex items-center justify-center gap-2 py-4 rounded-2xl glass-interactive text-rose-400 font-bold border-rose-500/20 cursor-pointer shadow-lg"
            >
              <RotateCcw className="w-5 h-5" />
              <span>Retake</span>
            </button>
            <button
              onClick={handleAcceptImage}
              className="flex-1 flex items-center justify-center gap-2 py-4 rounded-2xl bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold cursor-pointer shadow-[0_0_20px_rgba(139,92,246,0.3)] hover:shadow-[0_0_30px_rgba(236,72,153,0.4)]"
            >
              <Check className="w-5 h-5" />
              <span>Confirm</span>
            </button>
          </div>
        )}

        {/* Footer info message */}
        <p className="text-xs text-slate-500 font-medium text-center max-w-[80%]">
          {!capturedImage
            ? "Tip: Align your head within the guide and look directly into the camera lens."
            : "Review your photo. Ensure your face is fully visible with clear studio lighting."}
        </p>
      </div>
    </div>
  );
}
