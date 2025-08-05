import type { IPushyCheckResult, IPushyCurrentVersionInfo, IPushyHook } from '@/hooks/native/type';
import { SEEK_FISH_VERSION } from '@/libs/nativeInfo';

export const usePushyHook: () => IPushyHook = () => {
  const getCurrentVersionInfo: () => Promise<IPushyCurrentVersionInfo> = () => {
    return new Promise(resolve => {
      resolve({});
    });
  };

  return {
    updateInfo: {},
    packageVersion: SEEK_FISH_VERSION,
    getCurrentVersionInfo,
  };
};
