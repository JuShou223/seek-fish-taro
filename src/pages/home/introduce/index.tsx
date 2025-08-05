import SFImage from '@/components/SFImage';
import SFLayout from '@/layouts';
import { ScrollView, View, Image } from '@tarojs/components';
import Taro, { useRouter, useUnload } from '@tarojs/taro';
import { useEffect, useMemo } from 'react';
import { useAppStore } from '@/store';
import { hoverOpacity } from '@/style/tools';
import { navigateBack } from '@/utils/router';
import SvgImage from '@/components/base/SvgImage';

export default function Introduce() {
  const { url: _url, backType = 'black' } = useRouter().params;
  const url = decodeURIComponent(_url || '');

  const { statusBarHeight, navigationHeight, updateStatus } = useAppStore(state => state);

  const currentIcon = useMemo(() => {
    if (backType === 'black') {
      return 'svg_home_back-black-round';
    }
    if (backType === 'white') {
      return 'svg_home_back-white-round';
    }
    if (backType === 'blue') {
      return 'svg_home_back-blue-round';
    }
    return 'svg_home_back-black-round';
  }, [backType]);

  useEffect(() => {
    Taro.showLoading();
    const systemInfo = Taro.getSystemInfoSync();
    const height = systemInfo.statusBarHeight || 0;
    if (statusBarHeight !== height) {
      updateStatus({ statusBarHeight: height });
    }
  }, []);

  useUnload(() => {
    Taro.hideLoading();
  });

  return (
    <SFLayout>
      <View
        className="absolute left-9 z-10"
        style={{ top: statusBarHeight + 14 }}
        {...hoverOpacity}
        onClick={() => {
          navigateBack();
        }}
      >
        <SvgImage name={currentIcon} className="w-24 h-24" />
      </View>
      <ScrollView className="w-375 h-screen" scrollY>
        <SFImage
          className="w-375"
          src={url}
          mode="widthFix"
          // cdnWidth={375}
          quality={70}
          onLoad={e => {
            Taro.hideLoading();
          }}
        />
      </ScrollView>
    </SFLayout>
  );
}
