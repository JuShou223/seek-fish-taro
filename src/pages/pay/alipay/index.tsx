import { useScrollViewHook } from '@/hooks/useScrollViewHook';
import SFLayout from '@/layouts';
import { openSchemaUrl } from '@/libs/tool';
import { isAndroid } from '@/utils/platform';
import { navigateTo, navigateWithParams } from '@/utils/router';
import { WebView } from '@tarojs/components';
import Taro, { useDidHide, useDidShow, useRouter } from '@tarojs/taro';
import { useEffect, useMemo, useRef } from 'react';

export default function Webview() {
  const { containerHeight } = useScrollViewHook();
  const { url: _url, amount = '', tenantOrderId = '', orderId = '' } = useRouter().params;
  const firstShow = useRef(true);
  // const url = decodeURIComponent(_url);
  const url = useMemo(() => {
    if (!_url) {
      return '';
    }
    return decodeURIComponent(_url);
  }, [_url]);

  useDidShow(() => {
    if (firstShow.current) {
      firstShow.current = false;
      return;
    }
    // 处理页面跳转时跳到监听页面
    // 替换页面到支付结果页

    navigateWithParams(
      '/pages/pay/result/index',
      {
        type: '支付宝支付',
        result: 2,
        orderId,
        amount,
        tenantOrderId,
        orderPageType: 1,
      },
      { type: 'redirectTo' },
    );
  });

  useEffect(() => {
    if (isAndroid()) {
      // 通过 Linking 跳过去
      const encodedUrl = encodeURIComponent(url + '?_s=web-other');

      const schemaUrl = `alipays://platformapi/startapp?saId=10000007&qrcode=${encodedUrl}`;
      openSchemaUrl(schemaUrl);
    }
  }, []);

  if (!_url) {
    return null;
  }

  return (
    <SFLayout
      showNavigation
      navigationOptions={{
        title: '支付宝支付',
        showBack: true,
        leftIcon: 'back',
      }}
    >
      <WebView
        style={{ height: containerHeight }}
        src={url}
        onLoad={(e: any) => {
          console.log('🚀 ~ Webview ~ onLoad:', e);
        }}
        onError={e => {
          console.log('🚀 ~ Webview ~ onError:', e);
        }}
        onMessage={e => {
          console.log('🚀 ~ Webview ~ onMessage:', e);
        }}
      />
    </SFLayout>
  );
}
