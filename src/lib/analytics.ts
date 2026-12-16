import {
  addDays,
  differenceInCalendarDays,
  eachDayOfInterval,
  eachMonthOfInterval,
  endOfMonth,
  endOfWeek,
  endOfYear,
  format,
  isWithinInterval,
  parseISO,
  startOfDay,
  startOfMonth,
  startOfWeek,
  startOfYear,
  subDays,
} from 'date-fns';
import type { LearningNote, Timeframe, Topic } from '../types';

export function getPeriodBounds(
  timeframe: Timeframe,
  anchorDate: Date
): { start: Date; end: Date; label: string } {
  switch (timeframe) {
    case 'day': {
      const start = startOfDay(anchorDate);
      return { start, end: start, label: format(start, 'EEE, MMM d, yyyy') };
    }
    case 'week': {
      const start = startOfWeek(anchorDate, { weekStartsOn: 1 });
      const end = endOfWeek(anchorDate, { weekStartsOn: 1 });
      return { start, end, label: `${format(start, 'MMM d')} – ${format(end, 'MMM d, yyyy')}` };
    }
    case 'month': {
      const start = startOfMonth(anchorDate);
      const end = endOfMonth(anchorDate);
      return { start, end, label: format(start, 'MMMM yyyy') };
    }
    case 'year': {
      const start = startOfYear(anchorDate);
      const end = endOfYear(anchorDate);
      return { start, end, label: format(start, 'yyyy') };
    }
  }
}

export function filterNotesByTimeframe(
  notes: LearningNote[],
  timeframe: Timeframe,
  anchorDate: Date,
  topicId: string | null
): LearningNote[] {
  const { start, end } = getPeriodBounds(timeframe, anchorDate);
  return notes
    .filter((n) => {
      if (topicId && n.topicId !== topicId) return false;
      const d = parseISO(n.date);
      if (timeframe === 'day') {
        return n.date === format(start, 'yyyy-MM-dd');
      }
      return isWithinInterval(d, { start: startOfDay(start), end: startOfDay(end) });
    })
    .sort((a, b) => (a.date === b.date ? b.updatedAt - a.updatedAt : b.date.localeCompare(a.date)));
}

export interface ActivityPoint {
  label: string;
  date: string;
  notesCount: number;
}

export function buildActivityChart(
  notes: LearningNote[],
  timeframe: Timeframe,
  anchorDate: Date
): ActivityPoint[] {
  if (timeframe === 'year') {
    const start = startOfYear(anchorDate);
    const end = endOfYear(anchorDate);
    return eachMonthOfInterval({ start, end }).map((m) => {
      const mStart = startOfMonth(m);
      const mEnd = endOfMonth(m);
      const count = notes.filter((n) => {
        const d = parseISO(n.date);
        return isWithinInterval(d, { start: mStart, end: mEnd });
      }).length;
      return {
        label: format(m, 'MMM'),
        date: format(m, 'yyyy-MM'),
        notesCount: count,
      };
    });
  }

  const end = timeframe === 'month' ? endOfMonth(anchorDate) : startOfDay(anchorDate);
  const start =
    timeframe === 'month'
      ? startOfMonth(anchorDate)
      : timeframe === 'week'
      ? subDays(end, 13)
      : subDays(end, 13);

  const byDate = new Map<string, number>();
  for (const n of notes) {
    byDate.set(n.date, (byDate.get(n.date) ?? 0) + 1);
  }

  return eachDayOfInterval({ start, end }).map((day) => {
    const key = format(day, 'yyyy-MM-dd');
    return {
      label: format(day, 'MMM d'),
      date: key,
      notesCount: byDate.get(key) ?? 0,
    };
  });
}

export interface TopicCountItem {
  topicId: string;
  name: string;
  color: string;
  notesCount: number;
}

export function buildTopicBreakdown(notes: LearningNote[], topics: Topic[]): TopicCountItem[] {
  const counts = new Map<string, number>();
  for (const n of notes) {
    counts.set(n.topicId, (counts.get(n.topicId) ?? 0) + 1);
  }

  return topics
    .map((t) => {
      const notesCount = counts.get(t.id) ?? 0;
      if (notesCount === 0) return null;
      return { topicId: t.id, name: t.name, color: t.color, notesCount };
    })
    .filter((x): x is TopicCountItem => x !== null)
    .sort((a, b) => b.notesCount - a.notesCount);
}

export interface HeatmapCell {
  date: string;
  notesCount: number;
  level: 0 | 1 | 2 | 3;
}

export function buildHeatmap(notes: LearningNote[], weeks = 16): HeatmapCell[][] {
  const today = startOfDay(new Date());
  const currentWeekEnd = endOfWeek(today, { weekStartsOn: 1 });
  const totalDays = weeks * 7;
  const gridStart = subDays(currentWeekEnd, totalDays - 1);

  const byDate = new Map<string, number>();
  for (const n of notes) {
    byDate.set(n.date, (byDate.get(n.date) ?? 0) + 1);
  }

  const columns: HeatmapCell[][] = [];
  for (let w = 0; w < weeks; w++) {
    const col: HeatmapCell[] = [];
    for (let d = 0; d < 7; d++) {
      const cellDate = addDays(gridStart, w * 7 + d);
      const key = format(cellDate, 'yyyy-MM-dd');
      const count = byDate.get(key) ?? 0;
      const level: 0 | 1 | 2 | 3 = count === 0 ? 0 : count === 1 ? 1 : count === 2 ? 2 : 3;
      col.push({ date: key, notesCount: count, level });
    }
    columns.push(col);
  }
  return columns;
}

export function computeStreak(notes: LearningNote[]): { currentStreak: number; activeDays: number } {
  const uniqueDates = Array.from(new Set(notes.map((n) => n.date))).sort();
  if (uniqueDates.length === 0) {
    return { currentStreak: 0, activeDays: 0 };
  }

  const todayKey = format(new Date(), 'yyyy-MM-dd');
  const yesterdayKey = format(subDays(new Date(), 1), 'yyyy-MM-dd');
  const dateSet = new Set(uniqueDates);

  let currentStreak = 0;
  let cursor = dateSet.has(todayKey)
    ? new Date()
    : dateSet.has(yesterdayKey)
    ? subDays(new Date(), 1)
    : null;

  while (cursor) {
    const key = format(cursor, 'yyyy-MM-dd');
    if (dateSet.has(key)) {
      currentStreak++;
      cursor = subDays(cursor, 1);
    } else {
      break;
    }
  }

  return { currentStreak, activeDays: uniqueDates.length };
}

export function getDaysAgoLabel(dateStr: string): string {
  const diff = differenceInCalendarDays(startOfDay(new Date()), parseISO(dateStr));
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Yesterday';
  return `${diff}d ago`;
}
