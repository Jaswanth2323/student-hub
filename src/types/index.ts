export type ThemeMode = 'default' | 'day' | 'night';

export type TaskPriority = 'Low' | 'Normal' | 'High';

export type EducationLevel =
  | 'School'
  | 'Intermediate'
  | 'Undergraduate'
  | 'Postgraduate'
  | 'Engineering'
  | 'Competitive Exams'
  | 'UPSC Aspirant'
  | 'Fresher / Job Seeker';

export interface UserProfile {
  id: string;
  full_name: string;
  email: string;
  avatar_url?: string | null;
  education_level: EducationLevel;
  institution: string;
  interests: string[];
  bio: string;
  target_exam: string;
  daily_goal_minutes: number;
  created_at?: string;
  updated_at?: string;
}

export interface UserPreferences {
  theme_mode: ThemeMode;
  pomodoro_focus_minutes: number;
  pomodoro_break_minutes: number;
  email_notifications: boolean;
  exam_reminders: boolean;
}

export interface StudyTask {
  id: string;
  title: string;
  notes?: string;
  subject_name: string;
  priority: TaskPriority;
  due_date?: string | null;
  completed: boolean;
  completed_at?: string | null;
  created_at: string;
  updated_at: string;
}

export interface StudySession {
  id: string;
  subject_name: string;
  duration_minutes: number;
  mode: 'focus' | 'break';
  completed_at: string;
}

export interface TimetableEntry {
  id: string;
  day_of_week: 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun';
  start_time: string;
  end_time: string;
  subject: string;
  room: string;
  color: string;
}

export interface LearningResource {
  id: string;
  title: string;
  category:
    | 'Programming'
    | 'Computer Science'
    | 'Mathematics'
    | 'Science'
    | 'Aptitude'
    | 'Communication'
    | 'Interview Prep'
    | 'Competitive Exams'
    | 'Academic';
  level: 'Beginner' | 'Intermediate' | 'All Levels';
  provider: string;
  description: string;
  url: string;
  isFree: boolean;
  tags: string[];
}

export interface CodingTopic {
  id: string;
  track: 'Python' | 'Java' | 'C' | 'C++' | 'JavaScript' | 'SQL' | 'DSA' | 'Interview Prep';
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  title: string;
  summary: string;
  keyPoints: string[];
  exampleCode: string;
  practiceUrl: string;
  practiceLabel: string;
}

export interface QuizQuestion {
  id: string;
  category:
    | 'General Knowledge'
    | 'Aptitude'
    | 'Logical Reasoning'
    | 'Programming'
    | 'Computer Science'
    | 'English'
    | 'Mathematics'
    | 'UPSC'
    | 'Interview Prep';
  difficulty: 'Easy' | 'Medium' | 'Hard';
  question: string;
  options: [string, string, string, string];
  correct_index: number;
  explanation: string;
}

export interface QuizAttempt {
  id: string;
  category: string;
  difficulty: string;
  total_questions: number;
  correct_count: number;
  score_percent: number;
  duration_seconds: number;
  question_ids: string[];
  completed_at: string;
}

export interface OpportunityItem {
  id: string;
  title: string;
  provider: string;
  category:
    | 'Govt Scholarship'
    | 'Private Scholarship'
    | 'Internship'
    | 'Program'
    | 'Competition'
    | 'Exam Notification';
  eligibility: string;
  deadlineNote: string;
  verification: 'Official Portal' | 'External Platform';
  url: string;
  description: string;
  audience: string;
}

export interface CommunityPost {
  id: string;
  author_id: string;
  author_name: string;
  author_role: string;
  category:
    | 'General'
    | 'Doubt Q&A'
    | 'Programming'
    | 'UPSC'
    | 'Placements'
    | 'Study Group'
    | 'Resources';
  title: string;
  body: string;
  tags: string[];
  upvotes: number;
  created_at: string;
  comments_count?: number;
}

export interface CommunityComment {
  id: string;
  post_id: string;
  author_id: string;
  author_name: string;
  body: string;
  created_at: string;
}

export interface ActivityLog {
  id: string;
  action: string;
  category: string;
  created_at: string;
}

export interface ResumeData {
  template: 'minimal' | 'modern' | 'academic';
  fullName: string;
  email: string;
  phone: string;
  location: string;
  linkedin: string;
  github: string;
  summary: string;
  education: Array<{ degree: string; institution: string; year: string; score: string }>;
  experience: Array<{ role: string; company: string; duration: string; points: string }>;
  projects: Array<{ name: string; tech: string; link: string; description: string }>;
  skills: string;
  certifications: string;
}

export interface FlashcardItem {
  id: string;
  deck: string;
  front: string;
  back: string;
}

export interface UpscNote {
  id: string;
  title: string;
  paper: string;
  content: string;
  created_at: string;
}
