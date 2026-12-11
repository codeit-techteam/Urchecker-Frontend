/**
 * Re-export lesson catalogue from mocks so screens can import from a
 * centralized data path as specified in the Section 2 architecture.
 */
export {
  LESSONS_BY_STAGE,
  getLessonsForStage,
  getLessonById,
  getHomeHeadline,
} from '@/mocks/lessons';

export {
  SOIL_TEST_SLIDES,
  SOIL_TEST_TAKEAWAYS,
  SOIL_TEST_CAPTION,
  SOIL_TEST_DESCRIPTION,
} from './soil-test-slides';
