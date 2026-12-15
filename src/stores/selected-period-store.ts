import { create } from 'zustand';

interface SelectedPeriodState {
  /** Periode yang sedang dilihat di dashboard & laporan. */
  periodId: string | null;
  setPeriodId: (periodId: string | null) => void;
  reset: () => void;
}

export const useSelectedPeriodStore = create<SelectedPeriodState>((set) => ({
  periodId: null,
  setPeriodId: (periodId) => set({ periodId }),
  reset: () => set({ periodId: null }),
}));
