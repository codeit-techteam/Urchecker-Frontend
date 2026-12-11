import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { getSafeStorage } from '@/utils/safeStorage';
import type { Building, BuildingStage, BuildingType } from '@/types';

type BuildingState = {
  buildings: Building[];
  activeBuildingId: string | null;
  selectedStage: BuildingStage;
  selectedType: BuildingType;
  setStage: (stage: BuildingStage) => void;
  setType: (type: BuildingType) => void;
  addBuilding: (building: Omit<Building, 'id' | 'createdAt' | 'completedChecks'>) => string;
  updateBuilding: (id: string, patch: Partial<Building>) => void;
  setActiveBuilding: (id: string) => void;
  markCheckComplete: (checkId: string) => void;
  getActiveBuilding: () => Building | null;
};

const defaultBuilding: Building = {
  id: 'bldg-1',
  name: 'My Plot',
  buildingStage: 'plot',
  buildingType: 'home',
  city: 'Gurugram',
  area: 'Sector 57',
  address: 'Plot 214, Sector 57',
  pinCode: '122003',
  isActive: true,
  isHome: true,
  completedChecks: ['check-1'],
  createdAt: new Date().toISOString(),
};

const secondaryBuilding: Building = {
  id: 'bldg-2',
  name: 'My Flat',
  buildingStage: 'buying',
  buildingType: 'home',
  city: 'Noida',
  area: 'Sector 150',
  address: 'Tower B, Sector 150',
  pinCode: '201310',
  isActive: false,
  isHome: true,
  completedChecks: [],
  createdAt: new Date().toISOString(),
};

export const useBuildingStore = create<BuildingState>()(
  persist(
    (set, get) => ({
      buildings: [defaultBuilding, secondaryBuilding],
      activeBuildingId: defaultBuilding.id,
      selectedStage: 'plot',
      selectedType: 'home',

      setStage: (stage) => {
        set({ selectedStage: stage });
        const activeId = get().activeBuildingId;
        if (activeId) {
          get().updateBuilding(activeId, { buildingStage: stage });
        }
      },

      setType: (type) => {
        set({ selectedType: type });
        const activeId = get().activeBuildingId;
        if (activeId) {
          get().updateBuilding(activeId, { buildingType: type });
        }
      },

      addBuilding: (building) => {
        const id = `bldg-${Date.now()}`;
        const next: Building = {
          ...building,
          id,
          createdAt: new Date().toISOString(),
          completedChecks: [],
        };
        set((s) => ({
          buildings: [
            ...s.buildings.map((b) => ({ ...b, isActive: false })),
            { ...next, isActive: true },
          ],
          activeBuildingId: id,
          selectedStage: next.buildingStage,
          selectedType: next.buildingType,
        }));
        return id;
      },

      updateBuilding: (id, patch) => {
        set((s) => ({
          buildings: s.buildings.map((b) => (b.id === id ? { ...b, ...patch } : b)),
        }));
      },

      setActiveBuilding: (id) => {
        const building = get().buildings.find((b) => b.id === id);
        if (!building) return;
        set((s) => ({
          activeBuildingId: id,
          selectedStage: building.buildingStage,
          selectedType: building.buildingType,
          buildings: s.buildings.map((b) => ({ ...b, isActive: b.id === id })),
        }));
      },

      markCheckComplete: (checkId) => {
        const activeId = get().activeBuildingId;
        if (!activeId) return;
        set((s) => ({
          buildings: s.buildings.map((b) =>
            b.id === activeId && !b.completedChecks.includes(checkId)
              ? { ...b, completedChecks: [...b.completedChecks, checkId] }
              : b,
          ),
        }));
      },

      getActiveBuilding: () => {
        const { buildings, activeBuildingId } = get();
        return buildings.find((b) => b.id === activeBuildingId) ?? null;
      },
    }),
    {
      name: 'urchecker-buildings',
      storage: createJSONStorage(() => getSafeStorage()),
    },
  ),
);
