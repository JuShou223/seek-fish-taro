import request from '@/utils/request';
import { create } from 'zustand';

export interface ICategory {
  categoryName: string;
  id: number;
}

export interface ICategoryState {
  list: ICategory[];
  initList: () => Promise<ICategory[]>;
  current: number;
  setCurrent: (index: number) => void;
  currentId?: number;
  // getCurrentId: () => number | undefined;
}

export const useCategoryStore = create<ICategoryState>((set, get) => ({
  list: [],
  current: -1,
  currentId: undefined,

  setCurrent: (index: number) => {
    set({
      current: index,
      currentId: get().list[index]?.id,
    });
  },

  initList: async () => {
    const { err, res } = await request.post<ICategory[]>('goods-service/category/list', {
      categoryLevel: 1,
    });

    if (!err) {
      set({
        list: res || [],
        current: 0,
        currentId: res?.[0]?.id,
      });
      return res!;
    }
    throw err;
  },
}));
