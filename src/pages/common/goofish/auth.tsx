import SFLayout from '@/layouts';
import { navigateWithParams } from '@/utils/router';
import { WebView } from '@tarojs/components';
import Taro, { useRouter } from '@tarojs/taro';

export default function Auth() {
  const { url: _url, type } = useRouter().params;

  if (!_url) {
    return null;
  }
  const url = decodeURIComponent(_url);
  // const url =
  // 'https://static.wuyushepin.com/static/html/goofish.html?code=0_GvbIjjhb2ndc6fS7yNOxuYXE31416';

  return (
    <SFLayout showNavigation navigationOptions={{ showBack: true, title: '闲鱼授权结果' }}>
      <WebView
        src={url}
        onLoad={(e: any) => {
          console.log('🚀 ~ Webview ~ onLoad:', e);
        }}
        onError={e => {
          console.log('🚀 ~ Webview ~ onError:', e);
        }}
        onMessage={e => {
          const strList = e.detail.data;
          if (strList?.length > 0) {
            try {
              const resultString = strList[0];
              const result = JSON.parse(resultString);
              const { event, data } = result;
              if (event === 'goofish_auth_result') {
                navigateWithParams(
                  '/pages/workspace/xianyu/bindResult/index',
                  {
                    code: data,
                  },
                  {
                    type: 'redirectTo',
                  },
                );
              }
            } catch (err: any) {
              console.log('🚀 ~ Auth ~ onMessage ~ err:', err);
            }
          }
          console.log('🚀 ~ Webview ~ onMessage:', e);
        }}
      />
    </SFLayout>
  );
}
