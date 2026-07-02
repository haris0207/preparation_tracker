export const START_DATE = '2026-07-01';
export const SYLLABUS_DONE_DATE = '2026-11-30';
export const EXAM_DATE = '2027-02-01';
export const EFFECTIVE_DAYS = 185;
export const DAILY_TARGET_HOURS = 8;

const MONTH_NAMES = ['January','February','March','April','May','June','July','August','September','October','November','December'];

export function calculateSubjectProgress(subject, logs) {
  const subjectLogs = logs.filter(l => l.subjectSlug === subject.slug);
  const hoursCompleted = subjectLogs.reduce((sum, l) => sum + (l.hoursLogged || 0), 0);
  const totalHours = subject.totalHours || 1;
  const percentage = Math.min(100, Math.round((hoursCompleted / totalHours) * 100));
  return { hoursCompleted: Math.round(hoursCompleted * 10) / 10, totalHours, percentage };
}

export function calculateOverallProgress(subjects, logs) {
  const totalHours = subjects.reduce((sum, s) => sum + (s.totalHours || 0), 0);
  const completedHours = logs.reduce((sum, l) => sum + (l.hoursLogged || 0), 0);
  return totalHours > 0 ? Math.min(100, Math.round((completedHours / totalHours) * 100)) : 0;
}

export function getTotalHoursLogged(logs) {
  return Math.round(logs.reduce((sum, l) => sum + (l.hoursLogged || 0), 0) * 10) / 10;
}

export function getStatus(overallProgress, currentDate = new Date()) {
  const start = new Date(START_DATE);
  const end = new Date(SYLLABUS_DONE_DATE);
  const now = new Date(currentDate);

  if (now < start) return 'not-started';
  if (now > end) return overallProgress >= 100 ? 'completed' : 'critical';

  const totalDays = (end - start) / (1000 * 60 * 60 * 24);
  const elapsedDays = (now - start) / (1000 * 60 * 60 * 24);
  const expectedProgress = Math.round((elapsedDays / totalDays) * 100);

  const diff = overallProgress - expectedProgress;
  if (diff >= 10) return 'ahead';
  if (diff >= -5) return 'on-track';
  if (diff >= -15) return 'behind';
  return 'critical';
}

export function getStreak(logs) {
  if (!logs.length) return 0;
  const dates = [...new Set(logs.map(l => l.date))].sort().reverse();
  const today = new Date().toISOString().split('T')[0];
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = yesterday.toISOString().split('T')[0];

  if (dates[0] !== today && dates[0] !== yesterdayStr) return 0;

  let streak = 1;
  for (let i = 0; i < dates.length - 1; i++) {
    const curr = new Date(dates[i]);
    const prev = new Date(dates[i + 1]);
    const diffDays = (curr - prev) / (1000 * 60 * 60 * 24);
    if (diffDays === 1) streak++;
    else break;
  }
  return streak;
}

export function getWeeklyStats(logs) {
  const now = new Date();
  const dayOfWeek = now.getDay();
  const monday = new Date(now);
  monday.setDate(now.getDate() - ((dayOfWeek + 6) % 7));
  monday.setHours(0, 0, 0, 0);
  const mondayStr = monday.toISOString().split('T')[0];

  const weekLogs = logs.filter(l => l.date >= mondayStr);
  const totalHours = weekLogs.reduce((sum, l) => sum + (l.hoursLogged || 0), 0);

  const perSubject = {};
  weekLogs.forEach(l => {
    perSubject[l.subjectSlug] = (perSubject[l.subjectSlug] || 0) + (l.hoursLogged || 0);
  });

  return { totalHours: Math.round(totalHours * 10) / 10, perSubject, startDate: mondayStr };
}

export function getMonthlyStats(logs, month, year) {
  const monthStr = String(month + 1).padStart(2, '0');
  const prefix = `${year}-${monthStr}`;
  const monthLogs = logs.filter(l => l.date.startsWith(prefix));
  return Math.round(monthLogs.reduce((sum, l) => sum + (l.hoursLogged || 0), 0) * 10) / 10;
}

export function getTodayHours(logs) {
  const today = new Date().toISOString().split('T')[0];
  return Math.round(logs.filter(l => l.date === today).reduce((sum, l) => sum + (l.hoursLogged || 0), 0) * 10) / 10;
}

export function getActivePhase(currentDate = new Date()) {
  const month = new Date(currentDate).getMonth();
  if (month === 6) return 1;
  if (month === 7) return 2;
  if (month === 8) return 3;
  if (month === 9) return 4;
  if (month >= 10) return 5;
  return 1;
}

export function getRecommendedSubjects(subjects, currentDate = new Date()) {
  const date = new Date(currentDate);
  const monthName = MONTH_NAMES[date.getMonth()];
  
  // Prioritize pinned subjects
  const pinned = subjects.filter(s => s.isPinned);
  const recommended = subjects.filter(s => s.activeMonths && s.activeMonths.includes(monthName) && !s.isPinned);
  
  return [...pinned, ...recommended];
}
