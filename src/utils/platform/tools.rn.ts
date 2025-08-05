import { Platform } from 'react-native';

export const getSystemVersion = (): string | number | undefined => {
  const Version = Platform.constants['Version'];
  return Version;
};
