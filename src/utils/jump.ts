import { navigateWithParams } from '@/utils/router';

/**
 * 跳转到隐私协议页面
 */
export const jumpToPrivacyPolicy = () => {
  navigateWithParams(
    '/pages/common/webview/index',
    {
      url: encodeURIComponent('https://static.wuyushepin.com/static/html/privacypolicy.html'),
      title: '隐私政策',
    },
    { needLogin: false, type: 'navigateTo' },
  );
};
