import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { getSafeStorage } from '@/utils/safeStorage';
import type { Building, BuildingStage, BuildingType } from '@/types';

type BuildingState = {
  buildings: Building[];
  activeBuildingId: string | null;
  selectedStage: BuildingStage;
  selectedType: BuildingType;
  isHydrated: boolean;
  setHydrated: () => void;
  setStage: (stage: BuildingStage) => void;
  setType: (type: BuildingType) => void;
  addBuilding: (building: Omit<Building, 'id' | 'createdAt' | 'completedChecks'>) => string;
  updateBuilding: (id: string, patch: Partial<Building>) => void;
  setActiveBuilding: (id: string) => void;
  markCheckComplete: (checkId: string) => void;
  ensureOnboardingBuilding: () => string;
  getActiveBuilding: () => Building | null;
};

function buildingNameFor(stage: BuildingStage, type: BuildingType): string {
  if (stage === 'plot') return 'My Plot';
  if (stage === 'buying') return 'My Flat';
  if (type === 'home') return 'My Home';
  if (type === 'office') return 'My Office';
  if (type === 'shop') return 'My Shop';
  if (type === 'factory') return 'My Factory';
  return 'My Building';
}

export const useBuildingStore = create<BuildingState>()(
  persist(
    (set, get) => ({
      buildings: [],
      activeBuildingId: null,
      selectedStage: 'plot',
      selectedType: 'home',
      isHydrated: false,

      setHydrated: () => set({ isHydrated: true }),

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

      ensureOnboardingBuilding: () => {
        const { selectedStage, selectedType, buildings, activeBuildingId } = get();
        const active = buildings.find((b) => b.id === activeBuildingId);
        if (active) {
          get().updateBuilding(active.id, {
            buildingStage: selectedStage,
            buildingType: selectedType,
            name: active.name || buildingNameFor(selectedStage, selectedType),
          });
          return active.id;
        }
        return get().addBuilding({
          name: buildingNameFor(selectedStage, selectedType),
          buildingStage: selectedStage,
          buildingType: selectedType,
          city: '',
          isActive: true,
          isHome: selectedType === 'home',
        });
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
      partialize: (s) => ({
        buildings: s.buildings,
        activeBuildingId: s.activeBuildingId,
        selectedStage: s.selectedStage,
        selectedType: s.selectedType,
      }),
      onRehydrateStorage: () => (_state, error) => {
        if (error) {
          console.warn('[buildings] persist rehydrate failed', error);
        }
        useBuildingStore.getState().setHydrated();
      },
    },
  ),
);

if (typeof setTimeout !== 'undefined') {
  setTimeout(() => {
    if (!useBuildingStore.getState().isHydrated) {
      useBuildingStore.getState().setHydrated();
    }
  }, 2500);
}
