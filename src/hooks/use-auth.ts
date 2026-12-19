import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { errorMessage } from '@/lib/errors';
import { authService } from '@/services/auth.service';
import { useAuthStore } from '@/stores/auth-store';
import { useSelectedPeriodStore } from '@/stores/selected-period-store';
import { showToast } from '@/stores/toast-store';
import type { AuthUser, ProfileInput } from '@/types';

export const useCurrentUser = (): AuthUser | null => useAuthStore((state) => state.user);

export const useAuthReady = (): boolean => useAuthStore((state) => state.isReady);

export const useAuthBootstrap = (): void => {
  const setUser = useAuthStore((state) => state.setUser);
  const setReady = useAuthStore((state) => state.setReady);
  const resetPeriod = useSelectedPeriodStore((state) => state.reset);

  useEffect(() => {
    let isMounted = true;

    authService
      .getCurrentUser()
      .then((user) => {
        if (!isMounted) return;
        setUser(user);
        setReady(true);
      })
      .catch(() => {
        if (isMounted) setReady(true);
      });

    const unsubscribe = authService.onAuthStateChange((user) => {
      setUser(user);
      setReady(true);
      if (!user) resetPeriod();
    });

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, [setUser, setReady, resetPeriod]);
};

export const useSignIn = () => {
  const queryClient = useQueryClient();
  const setUser = useAuthStore((state) => state.setUser);

  return useMutation({
    mutationFn: authService.signInWithGoogle,
    onSuccess: (user) => {
      queryClient.clear();
      setUser(user);
      showToast(`Selamat datang, ${user.displayName}!`, 'success');
    },
    onError: (error: unknown) => {
      const code = (error as { code?: string } | null)?.code;
      if (code === 'cancelled') return;
      showToast(errorMessage(error), 'error');
    },
  });
};

export const useSignOut = () => {
  const queryClient = useQueryClient();
  const setUser = useAuthStore((state) => state.setUser);
  const resetPeriod = useSelectedPeriodStore((state) => state.reset);

  return useMutation({
    mutationFn: authService.signOut,
    onSuccess: () => {
      queryClient.clear();
      setUser(null);
      resetPeriod();
      showToast('Anda telah keluar.', 'info');
    },
    onError: (error: unknown) => showToast(errorMessage(error), 'error'),
  });
};

export const useUpdateProfile = () => {
  const setUser = useAuthStore((state) => state.setUser);

  return useMutation({
    mutationFn: (input: ProfileInput) => authService.updateProfile(input),
    onSuccess: (user) => {
      setUser(user);
      showToast('Profil berhasil diperbarui.', 'success');
    },
    onError: (error: unknown) => showToast(errorMessage(error), 'error'),
  });
};
