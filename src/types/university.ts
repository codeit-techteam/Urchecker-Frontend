export type CourseLevel = 'beginner' | 'intermediate' | 'advanced';

export type CourseStatus = 'not_started' | 'in_progress' | 'completed';

export type QuizOption = {
  id: string;
  text: string;
  isCorrect: boolean;
};

export type QuizQuestion = {
  id: string;
  prompt: string;
  options: QuizOption[];
  explanation?: string;
};

export type CourseLesson = {
  id: string;
  courseId: string;
  title: string;
  description: string;
  duration: string;
  durationMinutes: number;
  order: number;
  videoUrl?: string;
  thumbnailHint?: string;
  takeaways: string[];
  pdfGuideId?: string;
  pdfTitle?: string;
  quiz?: QuizQuestion[];
  quizPassingScore?: number;
};

export type Course = {
  id: string;
  title: string;
  category: string;
  categoryId: string;
  description: string;
  level: CourseLevel;
  duration: string;
  durationMinutes: number;
  lessonCount: number;
  lessons: CourseLesson[];
  hasPdf: boolean;
  icon: 'soil' | 'report' | 'approvals' | 'contractor' | 'safety' | 'home';
  recommendedNextCourseId?: string;
};

export type PdfGuideTopic = {
  id: string;
  label: string;
  pageIndex: number;
  summary: string;
};

export type PdfGuide = {
  id: string;
  title: string;
  description: string;
  pages: number;
  sizeMb: number;
  fileSizeLabel: string;
  free: boolean;
  author: string;
  /** Remote demo PDF used for real download/share flows. */
  fileUrl: string;
  isDemoDocument: boolean;
  pageContents: string[];
  pageTitles: string[];
  topics: PdfGuideTopic[];
};

export type CourseCategory = {
  id: string;
  title: string;
  courseCount: number;
  icon: 'plot' | 'construction' | 'home' | 'verified';
};

export type UniversityBadgeId =
  | 'first-course'
  | 'soil-basics'
  | 'learning-explorer'
  | 'five-lessons'
  | 'guide-downloader';

export type UniversityBadge = {
  id: UniversityBadgeId;
  title: string;
  description: string;
  earnedAt: string;
};

export type QuizAttemptResult = {
  quizId: string;
  lessonId: string;
  courseId: string;
  correctCount: number;
  totalQuestions: number;
  percentage: number;
  passed: boolean;
  answers: Record<string, string>;
  completedAt: string;
};

export type CourseCertificate = {
  id: string;
  courseId: string;
  courseTitle: string;
  customerName: string;
  certificateNumber: string;
  issuedAt: string;
  isDemo: boolean;
};

export type DownloadedGuide = {
  guideId: string;
  localUri: string;
  downloadedAt: string;
  fileName: string;
};

export type CourseProgressSnapshot = {
  courseId: string;
  completedLessonIds: string[];
  currentLessonId: string | null;
  progressPercentage: number;
  status: CourseStatus;
  completedAt?: string;
};
