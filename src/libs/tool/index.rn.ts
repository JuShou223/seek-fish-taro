import { Linking, AppState } from 'react-native';

export const openSchemaUrl = (url: string) => {
  Linking.openURL(url);
};

export const isAppActive = (): boolean => {
  return AppState.currentState === 'active';
};

export const addAppActiveListener = (callback: () => void) => {
  const subscription = AppState.addEventListener('change', state => {
    if (state === 'active') {
      callback();
      subscription.remove();
    }
  });
};
