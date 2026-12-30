import { PYTHON_TRACK } from './python';
import { JAVA_TRACK, C_TRACK, CPP_TRACK } from './javaAndC';
import { JAVASCRIPT_TRACK, TYPESCRIPT_TRACK, SQL_TRACK } from './webAndSql';
import { DSA_TRACK, INTERVIEW_TRACK } from './csAndInterview';
import { DEVOPS_TRACK, AI_TRACK, SAP_TRACK, CLOUD_TRACK, SECURITY_TRACK } from './itStacks';
import type { CurriculumTrack, Lesson, TrackGroup } from './types';

export * from './types';

export const TRACK_GROUPS: TrackGroup[] = ['Languages', 'CS & Core', 'IT & Tech Stacks'];

export const CURRICULUM_TRACKS: CurriculumTrack[] = [
  // Languages
  PYTHON_TRACK,
  JAVA_TRACK,
  C_TRACK,
  CPP_TRACK,
  JAVASCRIPT_TRACK,
  TYPESCRIPT_TRACK,
  SQL_TRACK,
  // CS & Core
  DSA_TRACK,
  INTERVIEW_TRACK,
  // IT & Tech Stacks
  DEVOPS_TRACK,
  AI_TRACK,
  SAP_TRACK,
  CLOUD_TRACK,
  SECURITY_TRACK,
];

export interface FlattenedLesson extends Lesson {
  trackId: string;
  trackName: string;
  weekTitle: string;
}

export const ALL_LESSONS: FlattenedLesson[] = CURRICULUM_TRACKS.flatMap((track) =>
  track.weeks.flatMap((week) =>
    week.lessons.map((lesson) => ({
      ...lesson,
      trackId: track.id,
      trackName: track.name,
      weekTitle: week.title,
    }))
  )
);

export function getTrackLessons(track: CurriculumTrack): FlattenedLesson[] {
  return track.weeks.flatMap((week) =>
    week.lessons.map((lesson) => ({
      ...lesson,
      trackId: track.id,
      trackName: track.name,
      weekTitle: week.title,
    }))
  );
}
