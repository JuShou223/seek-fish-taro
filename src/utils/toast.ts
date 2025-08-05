import { emit } from '@/libs/eventBus';

export const DEFAULT_DURATION = 1500;

export const showSuccess = (message: string) => {
  // Taro.showToast({
  //   title: message,
  //   icon: 'success',
  //   duration: 2000,
  // });
  emit('show-toast', {
    title: message,
    icon: 'success',
    duration: DEFAULT_DURATION,
  });
};

export const showError = (message: string) => {
  // Taro.showToast({
  //   title: message,
  //   icon: 'error',
  //   duration: DEFAULT_DURATION,
  // });
  emit('show-toast', {
    title: message,
    icon: 'error',
    duration: DEFAULT_DURATION,
  });
};

export const showInfo = (message: string) => {
  // Taro.showToast({
  //   title: message,
  //   icon: 'none',
  //   duration: DEFAULT_DURATION,
  // });
  emit('show-toast', {
    title: message,
    icon: 'none',
    duration: DEFAULT_DURATION,
  });
};
