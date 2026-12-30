import type {Application} from '../types';

/**
 * Formats a Date object as YYYY-MM-DD in the user's local timezone
 * so calendar dots and submission streaks never drift by a day.
 */
export function toLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Parses a local YYYY-MM-DD string into a Date at local midnight.
 */
export function parseLocalDateKey(dateKey: string): Date {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1, 0, 0, 0, 0);
}

/**
 * Returns a local YYYY-MM-DD string offset by `days` from today.
 */
export function offsetLocalDateKey(days: number): string {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + days);
  return toLocalDateKey(d);
}

/**
 * Formats YYYY-MM-DD into a calm readable date like "Dec 28, 2026".
 */
export function formatReadableDate(dateKey?: string): string {
  if (!dateKey) return '';
  const date = parseLocalDateKey(dateKey);
  if (Number.isNaN(date.getTime())) return dateKey;
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatShortDate(dateKey?: string): string {
  if (!dateKey) return '';
  const date = parseLocalDateKey(dateKey);
  if (Number.isNaN(date.getTime())) return dateKey;
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });
}

export interface DeadlineInfo {
  label: string;
  tone: 'overdue' | 'soon' | 'upcoming' | 'none';
  daysRemaining: number | null;
}

export function getDeadlineInfo(deadline?: string): DeadlineInfo {
  if (!deadline) {
    return {label: 'No deadline set', tone: 'none', daysRemaining: null};
  }
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = parseLocalDateKey(deadline);
  const diffMs = due.getTime() - today.getTime();
  const days = Math.round(diffMs / 86400000);

  if (days < 0) {
    const abs = Math.abs(days);
    return {
      label: abs === 1 ? '1 day past deadline' : `${abs} days past deadline`,
      tone: 'overdue',
      daysRemaining: days,
    };
  }
  if (days === 0) {
    return {label: 'Due today', tone: 'soon', daysRemaining: 0};
  }
  if (days === 1) {
    return {label: 'Due tomorrow', tone: 'soon', daysRemaining: 1};
  }
  if (days <= 7) {
    return {label: `Due in ${days} days`, tone: 'soon', daysRemaining: days};
  }
  return {label: `Due in ${days} days`, tone: 'upcoming', daysRemaining: days};
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function safeExternalUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export interface CalendarCell {
  dateKey: string;
  dayNumber: number;
  inCurrentMonth: boolean;
  isToday: boolean;
}

/**
 * Generates a full 6-row (or 5-row when exact) Sunday-start month grid.
 */
export function buildMonthGrid(year: number, monthIndex: number): CalendarCell[] {
  const firstOfMonth = new Date(year, monthIndex, 1);
  const startDayOfWeek = firstOfMonth.getDay(); // 0 = Sun
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const todayKey = toLocalDateKey(new Date());

  const totalCells = Math.ceil((startDayOfWeek + daysInMonth) / 7) * 7;
  const cells: CalendarCell[] = [];

  for (let i = 0; i < totalCells; i++) {
    const cellDate = new Date(year, monthIndex, 1 - startDayOfWeek + i);
    const key = toLocalDateKey(cellDate);
    cells.push({
      dateKey: key,
      dayNumber: cellDate.getDate(),
      inCurrentMonth: cellDate.getMonth() === monthIndex,
      isToday: key === todayKey,
    });
  }
  return cells;
}

function getMondayWeekKey(date: Date): string {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = d.getDay(); // 0=Sun, 1=Mon
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  return toLocalDateKey(d);
}

export interface StreakStats {
  currentDayStreak: number;
  currentWeekStreak: number;
  longestDayStreak: number;
  submittedThisMonth: number;
}

export function computeSubmissionStreaks(
  submittedApps: Application[],
  now: Date = new Date()
): StreakStats {
  const dateSet = new Set<string>();
  const weekSet = new Set<string>();
  let submittedThisMonth = 0;

  const curYear = now.getFullYear();
  const curMonth = now.getMonth();

  for (const app of submittedApps) {
    if (!app.submittedAt) continue;
    dateSet.add(app.submittedAt);
    const parsed = parseLocalDateKey(app.submittedAt);
    weekSet.add(getMondayWeekKey(parsed));
    if (parsed.getFullYear() === curYear && parsed.getMonth() === curMonth) {
      submittedThisMonth += 1;
    }
  }

  // Current daily streak: forgiving check starts today, or yesterday if none sent yet today.
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const todayKey = toLocalDateKey(today);
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayKey = toLocalDateKey(yesterday);

  let currentDayStreak = 0;
  let cursor = dateSet.has(todayKey)
    ? new Date(today)
    : dateSet.has(yesterdayKey)
    ? new Date(yesterday)
    : null;

  if (cursor) {
    while (dateSet.has(toLocalDateKey(cursor))) {
      currentDayStreak += 1;
      cursor.setDate(cursor.getDate() - 1);
    }
  }

  // Longest daily streak
  const sortedDates = Array.from(dateSet).sort();
  let longestDayStreak = 0;
  let run = 0;
  let prevDate: Date | null = null;

  for (const key of sortedDates) {
    const d = parseLocalDateKey(key);
    if (prevDate) {
      const diff = Math.round((d.getTime() - prevDate.getTime()) / 86400000);
      run = diff === 1 ? run + 1 : 1;
    } else {
      run = 1;
    }
    if (run > longestDayStreak) longestDayStreak = run;
    prevDate = d;
  }

  // Current weekly streak (also forgiving: checks this week or last week)
  const thisWeekKey = getMondayWeekKey(today);
  const lastWeekDate = new Date(today);
  lastWeekDate.setDate(lastWeekDate.getDate() - 7);
  const lastWeekKey = getMondayWeekKey(lastWeekDate);

  let currentWeekStreak = 0;
  let weekCursor = weekSet.has(thisWeekKey)
    ? parseLocalDateKey(thisWeekKey)
    : weekSet.has(lastWeekKey)
    ? parseLocalDateKey(lastWeekKey)
    : null;

  if (weekCursor) {
    while (weekSet.has(toLocalDateKey(weekCursor))) {
      currentWeekStreak += 1;
      weekCursor.setDate(weekCursor.getDate() - 7);
    }
  }

  return {
    currentDayStreak,
    currentWeekStreak,
    longestDayStreak,
    submittedThisMonth,
  };
}
