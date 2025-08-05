import { WebView } from '@tarojs/components';
import Taro, { useRouter } from '@tarojs/taro';

export default function Webview() {
  const { url: _url, title, type } = useRouter().params;
  if (title) {
    Taro.setNavigationBarTitle({
      title,
    });
  }

  if (!_url) {
    return null;
  }
  const url = decodeURIComponent(_url);

  return (
    <WebView
      src={url}
      onLoad={(e: any) => {
        console.log('🚀 ~ Webview ~ onLoad:', e);
      }}
      onError={e => {
        console.log('🚀 ~ Webview ~ onError:', e);
      }}
    />
  );
}
