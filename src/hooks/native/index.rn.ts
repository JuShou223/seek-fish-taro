import { usePushy } from 'react-native-update';
import type { IPushyCheckResult, IPushyCurrentVersionInfo, IPushyHook } from '@/hooks/native/type';

export const usePushyHook: () => IPushyHook = () => {
  const { updateInfo, packageVersion, getCurrentVersionInfo } = usePushy() as any;

  return {
    updateInfo: updateInfo as IPushyCheckResult,
    packageVersion,
    getCurrentVersionInfo: getCurrentVersionInfo as () => Promise<IPushyCurrentVersionInfo>,
  };
};
