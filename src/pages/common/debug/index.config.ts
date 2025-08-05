import { RNPageTransition } from '@/libs/rnPageConfig';

export default definePageConfig({
  navigationStyle: 'custom',
  disableScroll: true,
  backgroundColor: '#fff',

  // 页面config
  ...RNPageTransition.VerticalBottom,
});
