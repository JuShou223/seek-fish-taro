import { navigateTo } from '@/utils/router';

export const jumpToWy = () => {
  navigateTo({
    url:
      '/pages/home/introduce/index?url=' +
      encodeURIComponent('https://static.wuyushepin.com/static/img/0927-8R90je.jpg') +
      '&backType=white',
  });
};
