import request from '@/utils/request';
import { navigateTo, navigateWithParams } from '@/utils/router';

/**
 * 闲鱼授权
 */
export const callGoofishOAuth = async () => {
  // navigateWithParams('/pages/common/goofish/auth', {});
  // return;

  const { err, res } = await request.get('member-service/authorize/getAuthorizeUrl');
  if (!err && res) {
    console.log('🚀 ~ callGoofishOAuth ~ res:', res);
    navigateWithParams('/pages/common/goofish/auth', {
      url: encodeURIComponent(res),
    });
  }
};
