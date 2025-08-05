import { useMemo, useState } from 'react';
import { useAppStore } from '@/store';

export const useScrollViewHook = (options: { topHeight?: number; bottomHeight?: number } = {}) => {
  const { topHeight = 0, bottomHeight = 0 } = options || {};
  const navigationHeight = useAppStore(state => state.navigationHeight);
  const containerHeight = useMemo(
    () => useAppStore.getState().getContainerHeight() - topHeight - bottomHeight,
    [navigationHeight, topHeight, bottomHeight],
  );

  return { containerHeight };
};
