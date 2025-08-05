import { create } from 'zustand';
import { devtools, persist, createJSONStorage } from 'zustand/middleware';

import { TaroStorage } from '@/libs/taroStorage';

interface ISearchState {
  history: string[];
  addHistory: (key: string) => void;
  removeHistory: (key: string) => void;
  clearHistory: () => void;
}

export const useSearchStore = create<ISearchState>()(
  persist(
    (set, get) => ({
      history: [],
      addHistory: (key: string) => {
        const history = [...get().history];
        if (history.includes(key)) {
          // 先删了
          history.splice(history.indexOf(key), 1);
        }
        if (history.length >= 10) {
          // 移除最旧的一个
          history.pop();
        }
        set({ history: [key, ...history] });
      },
      removeHistory: (key: string) => {
        const history = [...get().history];
        if (history.includes(key)) {
          history.splice(history.indexOf(key), 1);
        }
        set({ history });
      },
      clearHistory: () => {
        set({ history: [] });
      },
    }),
    {
      name: 'search-storage',
      storage: createJSONStorage(() => TaroStorage),
      skipHydration: true,
    },
  ),
);
