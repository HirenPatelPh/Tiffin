import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useAuthStore = create(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      setSession: ({ user, accessToken }) => set({ user, accessToken }),
      clearSession: () => set({ user: null, accessToken: null }),
      updateUser: (user) => set({ user }),
    }),
    { name: 'tiffin-auth', partialize: (s) => ({ user: s.user }) }, // only persist user
  ),
);
