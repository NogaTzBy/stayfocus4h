
export interface UserStats {
  secondsToday: number;
  lastActiveDate: string; // ISO String (YYYY-MM-DD)
  streak: number;
  completedDates: string[]; // List of dates where 4h goal was met
  isRunning: boolean;
  lastSessionStartTime: number | null; // Timestamp
}

export const DAILY_GOAL_SECONDS = 14400; // 4 hours
