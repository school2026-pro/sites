export type Votes = Partial<Record<'kindness' | 'strictness' | 'humor' | 'clarity' | 'passion', number>>;
export interface Teacher { id: string; name: string; subject?: string; votes?: Votes; summary?: string; tips?: string; voices?: string[] }
export interface Activity { id: string; name: string; category?: string; frequency?: string; atmosphere?: string[]; summary?: string; voices?: string[] }
export interface Voice { category: string; text: string }
export const SCHOOL_DATA: {
  updatedAt: string | null;
  teachers: Teacher[];
  clubs: Activity[];
  committees: Activity[];
  voices: Voice[];
  satisfaction: unknown;
};
