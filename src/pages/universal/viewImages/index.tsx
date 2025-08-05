import SFImage from '@/components/SFImage';
import SFLayout from '@/layouts';
import { useOtherStore } from '@/store';
import { Swiper, SwiperItem, Text } from '@tarojs/components';
import { useRouter } from '@tarojs/taro';
import { useMemo, useRef, useState } from 'react';
import { useScrollViewHook } from '@/hooks/useScrollViewHook';

export default function Album() {
  const { params } = useRouter();
  const imageUrlList = useOtherStore(state => state.viewImageUrls);
  const paramIndex = params.index ? parseInt(params.index) : 0;
  const [current, setCurrent] = useState(paramIndex);
  const { containerHeight } = useScrollViewHook({ bottomHeight: 0, topHeight: 41 });

  const title = useMemo(() => {
    return `图片预览 ${current + 1}/${imageUrlList?.length}`;
  }, [imageUrlList, current]);

  const onChange = e => {
    setCurrent(e.detail.current);
  };

  return (
    <SFLayout
      showNavigation
      navigationOptions={{
        title,
        leftIcon: 'back',
        showLeftIcon: true,
        className: 'bg-white',
      }}
      bgClass="bg-2C2A2D"
    >
      <Swiper
        className="w-full grow shrink-0"
        onChange={onChange}
        current={current}
        style={{ height: containerHeight }}
      >
        {imageUrlList?.map((url, index) => {
          return (
            <SwiperItem key={index} className="w-375 flex flex-col items-center justify-center">
              <SFImage className="w-375 h-full" src={url} cdnWidth={375} mode="aspectFit" />
            </SwiperItem>
          );
        })}
      </Swiper>
    </SFLayout>
  );
}
