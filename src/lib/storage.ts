import type { Topic } from '../types';

const NOTES_KEY = 'noty_notes_v3';
const TOPICS_KEY = 'noty_topics_v2';

export const DEFAULT_TOPICS: Topic[] = [
  { id: 'work', name: 'Work & Tech', color: '#7dd3fc' },
  { id: 'react-ts', name: 'React & TS', color: '#f472b6' },
  { id: 'backend', name: 'Backend & DB', color: '#c084fc' },
  { id: 'general', name: 'General', color: '#67e8f9' },
];

export function loadLocalTopics(): Topic[] {
  try {
    const raw = localStorage.getItem(TOPICS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Topic[];
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // ignore
  }
  localStorage.setItem(TOPICS_KEY, JSON.stringify(DEFAULT_TOPICS));
  return DEFAULT_TOPICS;
}

export function saveLocalTopics(topics: Topic[]): void {
  localStorage.setItem(TOPICS_KEY, JSON.stringify(topics));
}

export function clearLocalNotes(): void {
  try {
    localStorage.removeItem(NOTES_KEY);
    localStorage.removeItem('noty_notes_v2');
    localStorage.removeItem('noty_notes_v1');
  } catch {
    // ignore
  }
}
