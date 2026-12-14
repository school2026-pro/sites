import type {Activity} from './school-data';
export interface QuizOption { label: string; tags: string[] }
export interface Quiz {
  title: string; intro: string; caution: string;
  questions: { text: string; options: QuizOption[] }[];
  profiles: Record<string, { tags: string[]; reason: string }>;
}
export const GUIDE_QUIZZES: Record<'clubs' | 'committees', Quiz>;
export function scoreGuideQuiz(type: 'clubs' | 'committees', answers: number[], items: Activity[]): { item: Activity; score: number; reason: string }[];
