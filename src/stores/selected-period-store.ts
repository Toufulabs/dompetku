import { create } from 'zustand';

interface SelectedPeriodState {
  periodId: string | null;
  setPeriodId: (periodId: string | null) => void;
  reset: () => void;
}

export const useSelectedPeriodStore = create<SelectedPeriodState>((set) => ({
  periodId: null,
  setPeriodId: (periodId) => set({ periodId }),
  reset: () => set({ periodId: null }),
}));
