
import { UserStats, DAILY_GOAL_SECONDS } from '../types';

const STORAGE_KEY = 'focus_streak_data';

export const getStoredData = (): UserStats => {
  const data = localStorage.getItem(STORAGE_KEY);
  const today = new Date().toISOString().split('T')[0];
  
  if (!data) {
    return {
      secondsToday: 0,
      lastActiveDate: today,
      streak: 0,
      completedDates: [],
      isRunning: false,
      lastSessionStartTime: null
    };
  }

  let parsed: UserStats = JSON.parse(data);
  
  // Si hemos cambiado de día
  if (parsed.lastActiveDate !== today) {
    const wasGoalMetYesterday = parsed.secondsToday >= DAILY_GOAL_SECONDS;
    let newStreak = parsed.streak;

    // Si no se cumplió el objetivo ayer, se rompe la racha
    if (!wasGoalMetYesterday) {
      newStreak = 0;
    }

    // Reiniciamos para el nuevo día
    parsed = {
      ...parsed,
      secondsToday: 0,
      lastActiveDate: today,
      streak: newStreak,
      isRunning: false,
      lastSessionStartTime: null
    };
  }

  return parsed;
};

export const saveStats = (stats: UserStats) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(stats));
};
