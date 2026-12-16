export type Timeframe = 'day' | 'week' | 'month' | 'year';

export const ACCENT_SWATCHES = [
  '#f472b6', // Pink
  '#7dd3fc', // Light Blue
  '#fb7185', // Rose
  '#38bdf8', // Sky
  '#f9a8d4', // Soft Pink
  '#93c5fd', // Soft Blue
  '#c084fc', // Lavender
  '#67e8f9', // Cyan
];

export interface Topic {
  id: string;
  name: string;
  color: string;
}

export interface LearningNote {
  id: string;
  date: string; // YYYY-MM-DD
  title: string;
  content: string;
  topicId: string;
  createdAt: number;
  updatedAt: number;
}

export interface FirebaseConfigInput {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket?: string;
  messagingSenderId?: string;
  appId: string;
}

export type SyncStatus = 'local' | 'connecting' | 'synced' | 'error';
