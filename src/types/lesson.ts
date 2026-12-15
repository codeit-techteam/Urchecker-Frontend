import type { BuildingStage } from './building';

export type PictureSlide = {
  id: string;
  title: string;
  body: string;
  illustrationKey?: string;
};

export type Lesson = {
  id: string;
  episodeNumber: number;
  title: string;
  description: string;
  tag?: string;
  duration: string;
  durationSeconds: number;
  videoUrl?: string;
  captions?: string;
  pictureSlides: PictureSlide[];
  takeaways: string[];
  stage: BuildingStage;
  checkQuestion: string;
  isCompleted?: boolean;
  progress?: number;
};

export type LessonProgress = {
  lessonId: string;
  progress: number;
  isCompleted: boolean;
  hasSoilTest?: boolean | null;
  completedAt?: string;
};
