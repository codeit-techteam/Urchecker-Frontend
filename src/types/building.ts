export type BuildingStage =
  | 'plot'
  | 'planning'
  | 'construction'
  | 'buying'
  | 'built';

export type BuildingType = 'home' | 'office' | 'shop' | 'factory' | 'other';

export type Building = {
  id: string;
  name: string;
  buildingStage: BuildingStage;
  buildingType: BuildingType;
  city: string;
  area?: string;
  address?: string;
  pinCode?: string;
  isActive: boolean;
  isHome?: boolean;
  completedChecks: string[];
  createdAt: string;
};

export const BUILDING_STAGE_LABELS: Record<BuildingStage, string> = {
  plot: 'I have a plot',
  planning: 'Planning and design',
  construction: 'Under construction',
  buying: 'Buying a flat or space',
  built: 'Already built and in use',
};

export const BUILDING_STAGE_SHORT: Record<BuildingStage, string> = {
  plot: 'Before you build',
  planning: 'Planning',
  construction: 'Under construction',
  buying: 'Buying',
  built: 'In use',
};

export const BUILDING_TYPE_LABELS: Record<BuildingType, string> = {
  home: 'Home',
  office: 'Office',
  shop: 'Shop',
  factory: 'Factory',
  other: 'Other',
};
