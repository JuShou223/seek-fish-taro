import SFLayout from '@/layouts';
import { WebView } from '@tarojs/components';
import env from '@/store/env';
import request from '@/utils/request';

export default function XianYuAuthorize() {
  const platform = env.getState().systemInfo?.platform;
  console.log('===', platform);
  const handleMessage = async (e: any) => {
    console.log(typeof e, e, e.detail.data);
    console.log('code', JSON.parse(e.detail.data[0]).code);
    const code = JSON.parse(e.detail.data[0]).code;
    if (code) {
      const params = {
        sellerInfo: {
          xianYuAccessCode: code,
          xianYuShopName: 'hxh',
        },
      };
      const { err, res } = await request.post('member-service/authorize/authGooFishStore', params);
      console.log('err', err, 'res', res);
      if (res) {
      }
    }
  };

  return (
    <SFLayout
      navigationOptions={{
        title: '闲鱼账号授权',
        leftIcon: 'back',
        showLeftIcon: true,
      }}
      showNavigation
    >
      <WebView src={`https://h5-test.seeease.com?platform=${platform}`} onMessage={handleMessage} />
    </SFLayout>
  );
}
