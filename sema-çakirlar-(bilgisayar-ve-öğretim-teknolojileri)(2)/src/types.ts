export interface Student {
  id: string;
  name: string;
  number?: string;
  email?: string;
  branch?: string;
  addedAt: number;
}

export interface Resource {
  id: string;
  title: string;
  description: string;
  url: string;
  category: 'web' | 'app' | 'source' | 'document';
  addedAt: number;
}

export interface DailyNote {
  id: string;
  content: string;
  date: string;
  type: 'plan' | 'note' | 'reminder';
}

export interface UserMessage {
  id: string;
  studentId: string;
  studentName: string;
  content: string;
  timestamp: string;
}
