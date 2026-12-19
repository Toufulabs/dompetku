import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

interface UpdateState {
  dismissedVersion: string | null;
  dismiss: (version: string) => void;
}

export const useUpdateStore = create<UpdateState>()(
  persist(
    (set) => ({
      dismissedVersion: null,
      dismiss: (dismissedVersion) => set({ dismissedVersion }),
    }),
    {
      name: 'dompetku.update',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ dismissedVersion: state.dismissedVersion }),
    },
  ),
);
