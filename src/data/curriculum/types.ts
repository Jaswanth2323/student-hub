export type TrackGroup = 'Languages' | 'CS & Core' | 'IT & Tech Stacks';

export type LessonLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export interface Lesson {
  id: string;
  week: number;
  order: number;
  title: string;
  level: LessonLevel;
  readTime: string;
  summary: string;
  explanation: string[];
  analogy?: string;
  keyPoints: string[];
  codeLabel?: string;
  code: string;
  output?: string;
  commonMistakes: string[];
  practicePrompt: string;
  practiceSolution: string;
}

export interface CurriculumWeek {
  week: number;
  title: string;
  level: LessonLevel;
  goal: string;
  lessons: Lesson[];
}

export interface CurriculumTrack {
  id: string;
  name: string;
  group: TrackGroup;
  tagline: string;
  audience: string;
  weeks: CurriculumWeek[];
}
