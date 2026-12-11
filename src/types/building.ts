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
  plot: 'I HAVE A PLOT',
  planning: 'PLANNING AND DESIGN',
  construction: 'UNDER CONSTRUCTION',
  buying: 'BUYING A FLAT OR SPACE',
  built: 'ALREADY BUILT AND IN USE',
};

export const BUILDING_STAGE_SHORT: Record<BuildingStage, string> = {
  plot: 'BEFORE YOU BUILD',
  planning: 'PLANNING',
  construction: 'UNDER CONSTRUCTION',
  buying: 'BUYING',
  built: 'IN USE',
};

export const BUILDING_TYPE_LABELS: Record<BuildingType, string> = {
  home: 'Home',
  office: 'Office',
  shop: 'Shop',
  factory: 'Factory',
  other: 'Other',
};
