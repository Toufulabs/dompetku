import { create } from 'zustand';

export interface ConfirmOptions {
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
}

interface ConfirmState {
  options: ConfirmOptions | null;
  resolver: ((confirmed: boolean) => void) | null;
  open: (options: ConfirmOptions) => Promise<boolean>;
  resolve: (confirmed: boolean) => void;
}

/**
 * Dialog konfirmasi berbasis store supaya bisa dipanggil imperatif:
 * `if (await confirm({ title, message, destructive: true })) { ... }`
 */
export const useConfirmStore = create<ConfirmState>((set, get) => ({
  options: null,
  resolver: null,
  open: (options) =>
    new Promise<boolean>((resolve) => {
      set({ options, resolver: resolve });
    }),
  resolve: (confirmed) => {
    const { resolver } = get();
    set({ options: null, resolver: null });
    resolver?.(confirmed);
  },
}));

export const confirm = (options: ConfirmOptions): Promise<boolean> =>
  useConfirmStore.getState().open(options);
