import { useEffect, useState, useRef, useCallback } from "react";

interface InactivityConfig {
  timeoutMs?: number;      // Total time before reset (default: 45s)
  warningMs?: number;      // Time before reset to show warning (default: 10s)
  onReset: () => void;     // Callback when timer expires
}

export function useInactivityReset({
  timeoutMs = 45000,
  warningMs = 10000,
  onReset,
}: InactivityConfig) {
  const [showWarning, setShowWarning] = useState(false);
  const [timeLeft, setTimeLeft] = useState(Math.round(warningMs / 1000));
  
  const resetTimerRef = useRef<NodeJS.Timeout | null>(null);
  const warningTimerRef = useRef<NodeJS.Timeout | null>(null);
  const countdownIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const clearTimers = useCallback(() => {
    if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
    if (warningTimerRef.current) clearTimeout(warningTimerRef.current);
    if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);
  }, []);

  const startTimers = useCallback(() => {
    clearTimers();
    setShowWarning(false);

    const timeBeforeWarning = Math.max(0, timeoutMs - warningMs);

    // Timer to trigger the warning state
    warningTimerRef.current = setTimeout(() => {
      setShowWarning(true);
      setTimeLeft(Math.round(warningMs / 1000));
      
      // Countdown interval for the warning text
      let secondsRemaining = Math.round(warningMs / 1000);
      countdownIntervalRef.current = setInterval(() => {
        secondsRemaining -= 1;
        setTimeLeft(Math.max(0, secondsRemaining));
      }, 1000);
    }, timeBeforeWarning);

    // Timer to trigger the final reset
    resetTimerRef.current = setTimeout(() => {
      clearTimers();
      onReset();
    }, timeoutMs);
  }, [timeoutMs, warningMs, onReset, clearTimers]);

  useEffect(() => {
    const activityEvents = [
      "mousedown",
      "mousemove",
      "keypress",
      "scroll",
      "touchstart",
    ];

    const handleActivity = () => {
      startTimers();
    };

    // Initialize timers on mount asynchronously to prevent setState-in-render warnings
    const mountTimer = setTimeout(() => {
      startTimers();
    }, 0);

    // Attach listeners
    activityEvents.forEach((event) => {
      window.addEventListener(event, handleActivity);
    });

    // Clean up
    return () => {
      clearTimeout(mountTimer);
      clearTimers();
      activityEvents.forEach((event) => {
        window.removeEventListener(event, handleActivity);
      });
    };
  }, [startTimers, clearTimers]);

  return {
    showWarning,
    timeLeft,
    resetTimers: startTimers,
  };
}
