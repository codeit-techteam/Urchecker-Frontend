import type { Building } from '@/types/building';
import type { ServiceRequest } from '@/types/request';
import type { UserProfile } from '@/types/user';

const JOURNEY_TOTAL = 5;

/**
 * Derives a 5-star customer journey from real app state.
 * Steps: signed in → building saved → check learned → request started → certificate earned.
 */
export function computeJourneyProgress(input: {
  user: UserProfile | null;
  buildings: Building[];
  requests: ServiceRequest[];
  certificateCount: number;
}): { filled: number; total: number } {
  const { user, buildings, requests, certificateCount } = input;
  let filled = 0;

  if (user) filled += 1;
  if (buildings.length > 0) filled += 1;
  if (buildings.some((b) => b.completedChecks.length > 0)) filled += 1;
  if (requests.length > 0) filled += 1;
  if (certificateCount > 0) filled += 1;

  return { filled: Math.min(JOURNEY_TOTAL, filled), total: JOURNEY_TOTAL };
}

export function buildingCardTitle(building: Building): string {
  const kind =
    building.buildingStage === 'buying'
      ? 'FLAT'
      : building.buildingStage === 'plot'
        ? 'PLOT'
        : building.name.replace(/^My\s+/i, '').toUpperCase();
  const area = building.area?.toUpperCase() ?? '';
  const city = building.city.toUpperCase();
  return area ? `${kind} · ${area}, ${city}` : `${kind} · ${city}`;
}

export function buildingStageSubtitle(building: Building): string {
  const typeLabel =
    building.buildingType.charAt(0).toUpperCase() + building.buildingType.slice(1);
  if (building.buildingStage === 'plot') return `${typeLabel} · Before you build`;
  if (building.buildingStage === 'buying') return `${typeLabel} · Buying a flat`;
  if (building.buildingStage === 'planning') return `${typeLabel} · Planning`;
  if (building.buildingStage === 'construction') return `${typeLabel} · Under construction`;
  return `${typeLabel} · In use`;
}

export const CHECKS_BY_STAGE: Record<string, number> = {
  plot: 4,
  buying: 3,
  construction: 5,
  planning: 4,
  built: 3,
};
