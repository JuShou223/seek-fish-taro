import { RNPageTransition } from '@/libs/rnPageConfig';

export default definePageConfig({
  navigationStyle: 'custom',
  disableScroll: false,
  enablePullDownRefresh: true,
  backgroundColor: '#fff',

  // 页面config
  ...RNPageTransition.VerticalBottom,
});
