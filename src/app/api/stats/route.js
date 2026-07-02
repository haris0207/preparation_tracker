import { NextResponse } from 'next/server';
import { getSubjects, getLogs } from '@/lib/data';
import {
  calculateOverallProgress, getStatus, getStreak,
  getWeeklyStats, getMonthlyStats, getTodayHours,
  getActivePhase, getRecommendedSubjects, getTotalHoursLogged,
  DAILY_TARGET_HOURS,
} from '@/lib/calculations';

export async function GET() {
  try {
    const subjects = getSubjects();
    const logs = getLogs();
    const now = new Date();

    const overallProgress = calculateOverallProgress(subjects, logs);
    const status = getStatus(overallProgress, now);
    const streak = getStreak(logs);
    const todayHours = getTodayHours(logs);
    const weekly = getWeeklyStats(logs);
    const monthlyHours = getMonthlyStats(logs, now.getMonth(), now.getFullYear());
    const activePhase = getActivePhase(now);
    const recommended = getRecommendedSubjects(subjects, now);
    const totalHoursLogged = getTotalHoursLogged(logs);

    return NextResponse.json({
      overallProgress,
      status,
      streak,
      todayHours,
      weeklyHours: weekly.totalHours,
      weeklyPerSubject: weekly.perSubject,
      monthlyHours,
      activePhase,
      recommendedSubjects: recommended.map(s => s.slug),
      totalHoursLogged,
      dailyTarget: DAILY_TARGET_HOURS,
    });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
