import { create } from 'zustand';
import { api } from '../api/client.js';

export const useSettingsStore = create((set) => ({
  settings: null,
  loading: false,
  fetch: async () => {
    set({ loading: true });
    try {
      const { data } = await api.get('/settings');
      set({ settings: data.settings });
    } finally {
      set({ loading: false });
    }
  },
  setSettings: (settings) => set({ settings }),
}));
