
import React, { useState, useEffect, useCallback } from 'react';
import { ProgressCircle } from './components/ProgressCircle';
import { getStoredData, saveStats } from './services/storageService';
import { DAILY_GOAL_SECONDS, UserStats } from './types';

const App: React.FC = () => {
  const [stats, setStats] = useState<UserStats>(() => getStoredData());
  const [, setTick] = useState(0);

  // Sync state to storage whenever it changes
  useEffect(() => {
    saveStats(stats);
  }, [stats]);

  // Robust time calculation based on timestamps (ignores system sleep/backgrounding)
  const getCurrentSecondsToday = useCallback(() => {
    if (!stats.isRunning || !stats.lastSessionStartTime) {
      return stats.secondsToday;
    }
    const elapsedSinceStart = Math.floor((Date.now() - stats.lastSessionStartTime) / 1000);
    return stats.secondsToday + elapsedSinceStart;
  }, [stats]);

  useEffect(() => {
    let interval: number;

    if (stats.isRunning) {
      interval = window.setInterval(() => {
        const currentTotal = getCurrentSecondsToday();
        
        // Handle Goal Completion & Streak logic
        if (currentTotal >= DAILY_GOAL_SECONDS && !stats.completedDates.includes(stats.lastActiveDate)) {
          setStats(prev => ({
            ...prev,
            streak: prev.streak + 1,
            completedDates: [...prev.completedDates, prev.lastActiveDate]
          }));
        }
        
        setTick(t => t + 1);
      }, 1000);
    }

    return () => clearInterval(interval);
  }, [stats.isRunning, stats.lastActiveDate, stats.completedDates, getCurrentSecondsToday]);

  // Auto-refresh when coming back to the app
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        setStats(getStoredData());
      }
    };
    window.addEventListener('visibilitychange', handleVisibilityChange);
    return () => window.removeEventListener('visibilitychange', handleVisibilityChange);
  }, []);

  const toggleTimer = () => {
    if (stats.isRunning) {
      const finalSeconds = getCurrentSecondsToday();
      setStats(prev => ({
        ...prev,
        isRunning: false,
        secondsToday: finalSeconds,
        lastSessionStartTime: null
      }));
    } else {
      setStats(prev => ({
        ...prev,
        isRunning: true,
        lastSessionStartTime: Date.now()
      }));
    }
  };

  const formatDisplayTime = (totalSeconds: number) => {
    if (totalSeconds < DAILY_GOAL_SECONDS) {
      // Countdown mode: Time remaining to goal
      const remaining = DAILY_GOAL_SECONDS - totalSeconds;
      const h = Math.floor(remaining / 3600);
      const m = Math.floor((remaining % 3600) / 60);
      const s = remaining % 60;
      return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    } else {
      // Overtime mode: Show extra time with a plus sign
      const extra = totalSeconds - DAILY_GOAL_SECONDS;
      const h = Math.floor(extra / 3600);
      const m = Math.floor((extra % 3600) / 60);
      const s = extra % 60;
      return `+${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    }
  };

  const currentSeconds = getCurrentSecondsToday();
  const progress = Math.min(currentSeconds / DAILY_GOAL_SECONDS, 1);
  const isGoalMet = currentSeconds >= DAILY_GOAL_SECONDS;

  return (
    <div className="h-screen w-full flex flex-col items-center justify-between py-12 px-8 overflow-hidden bg-[#F5F5F7] select-none cursor-default">
      
      {/* Top Bar - Apple Info Style */}
      <div className="w-full max-w-sm flex justify-between items-start pt-8 no-drag">
        <div className="space-y-1">
          <p className="text-[10px] font-bold tracking-[0.2em] uppercase text-[#86868B] opacity-70">Daily Goal</p>
          <p className="text-2xl font-semibold tracking-tight text-[#1D1D1F]">4.0h</p>
        </div>
        <div className="flex flex-col items-end space-y-1">
          <p className="text-[10px] font-bold tracking-[0.2em] uppercase text-[#86868B] opacity-70">Current Streak</p>
          <div className="flex items-center space-x-2">
            <span className="text-2xl font-bold tracking-tight text-[#1D1D1F]">{stats.streak}</span>
            <div className={`w-2 h-2 rounded-full transition-all duration-1000 ${stats.streak >= 2 ? 'bg-orange-500 shadow-[0_0_8px_rgba(249,115,22,0.5)]' : 'bg-[#D2D2D7]'}`} />
          </div>
        </div>
      </div>

      {/* Center - Minimalist Progress Circle */}
      <div className="flex-1 flex flex-col items-center justify-center w-full max-w-lg no-drag">
        <div className="relative flex items-center justify-center">
          <ProgressCircle progress={progress} size={320} strokeWidth={5}>
            <div className="flex flex-col items-center text-center">
              <span className={`text-[72px] font-extralight tracking-[-0.06em] tabular-nums leading-none mb-4 transition-all duration-700 ${stats.isRunning ? 'text-black opacity-100' : 'text-[#86868B] opacity-60'}`}>
                {formatDisplayTime(currentSeconds)}
              </span>
              <div className="h-6 flex items-center justify-center">
                {stats.isRunning && <div className="w-1.5 h-1.5 rounded-full bg-black animate-pulse mr-3" />}
                <span className={`text-[11px] font-bold uppercase tracking-[0.3em] transition-all duration-500 ${isGoalMet ? 'text-green-600' : stats.isRunning ? 'text-black' : 'text-[#86868B]'}`}>
                  {isGoalMet ? 'Extra Credit' : stats.isRunning ? 'Focusing' : 'Paused'}
                </span>
              </div>
            </div>
          </ProgressCircle>
        </div>
      </div>

      {/* Footer - Actions & Signature */}
      <div className="w-full max-w-[300px] flex flex-col items-center no-drag">
        <button
          onClick={toggleTimer}
          className={`group relative w-full py-5 rounded-[22px] text-[17px] font-semibold transition-all duration-300 active:scale-[0.97] active:brightness-95 apple-shadow-lg ${
            stats.isRunning 
            ? 'bg-white text-black border border-[#D2D2D7] hover:border-[#86868B]' 
            : 'bg-black text-white hover:bg-[#1D1D1F]'
          }`}
        >
          {stats.isRunning ? 'Pause' : 'Start Focus'}
        </button>

        <p className="mt-8 text-[#86868B] text-[13px] font-medium tracking-tight text-center leading-relaxed h-12">
          {isGoalMet 
            ? "You've crushed it today! Every extra minute counts." 
            : stats.isRunning 
              ? "Stay in the flow. Data is safe."
              : "Ready to continue?"}
        </p>

        {/* Subtle Brand Signature */}
        <div className="mt-12 opacity-10 hover:opacity-40 transition-opacity duration-1000">
          <span className="text-[7px] font-medium tracking-[0.4em] text-[#1D1D1F] uppercase">
            Created by Fede Maccio
          </span>
        </div>
      </div>
    </div>
  );
};

export default App;
