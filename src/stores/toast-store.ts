import { create } from 'zustand';

export type ToastVariant = 'success' | 'error' | 'info';

export interface ToastMessage {
  id: number;
  message: string;
  variant: ToastVariant;
}

interface ToastState {
  current: ToastMessage | null;
  show: (message: string, variant?: ToastVariant) => void;
  hide: () => void;
}

let toastCounter = 0;

/** Pengganti SnackBar: satu toast aktif, dipanggil dari mana saja. */
export const useToastStore = create<ToastState>((set) => ({
  current: null,
  show: (message, variant = 'info') => {
    toastCounter += 1;
    set({ current: { id: toastCounter, message, variant } });
  },
  hide: () => set({ current: null }),
}));

export const showToast = (message: string, variant: ToastVariant = 'info') =>
  useToastStore.getState().show(message, variant);
