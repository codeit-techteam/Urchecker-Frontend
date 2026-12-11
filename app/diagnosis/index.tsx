import { Redirect, useLocalSearchParams } from 'expo-router';

function first(value: string | string[] | undefined): string | undefined {
  if (value == null) return undefined;
  return Array.isArray(value) ? value[0] : value;
}

/**
 * Section 3 entry. Prefer routing from Screen 08 answers:
 * - NO, NOT YET → /diagnosis/not-yet
 * - YES, IT'S DONE → /diagnosis/have-report
 */
export default function DiagnosisIndex() {
  const { lessonId, journey } = useLocalSearchParams<{
    lessonId?: string | string[];
    journey?: string | string[];
  }>();
  const id = first(lessonId);
  const path = first(journey);

  if (path === 'already_done') {
    return (
      <Redirect
        href={
          id
            ? { pathname: '/diagnosis/have-report', params: { lessonId: id } }
            : '/diagnosis/have-report'
        }
      />
    );
  }

  if (id) {
    return <Redirect href={{ pathname: '/diagnosis/not-yet', params: { lessonId: id } }} />;
  }

  return <Redirect href="/diagnosis/not-yet" />;
}
