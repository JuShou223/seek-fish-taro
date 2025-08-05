import { IGoodsDetail } from '@/pages/goods/detail/hook';
import { Swiper, SwiperItem, View, Text, Image } from '@tarojs/components';
import classNames from 'classnames';
import React, { useCallback, useMemo } from 'react';
import SFImage from '@/components/SFImage';
import Taro from '@tarojs/taro';
import { isWeapp } from '@/utils/platform';

interface IGoodsDetailInfoProps {
  detail?: IGoodsDetail;
}

const GoodsDetailInfo: React.FC<IGoodsDetailInfoProps> = ({ detail }) => {
  const list = useMemo(() => {
    if (!detail) return [];
    if (!detail.params) return [];
    const params = detail.params;
    try {
      return Object.keys(params).map(key => {
        return {
          title: key,
          value: params[key],
        };
      });
    } catch (e) {
      return [];
    }
  }, [detail]);

  const windowWidth = Taro.getSystemInfoSync().windowWidth;

  return (
    <View className="flex flex-row flex-wrap mt-18 pb-32">
      {detail?.spuDetailImages.map((item, index) =>
        isWeapp ? (
          <SFImage
            className="rounded-12"
            style={{
              width: windowWidth * 0.46 + 'px',
              height: windowWidth * 0.46 + 'px',
              margin: windowWidth * 0.02 + 'px',
              borderRadius: '12px',
            }}
            src={item}
          />
        ) : (
          <SFImage
            className="rounded-12"
            key={index}
            style={{
              width: windowWidth * 0.46,
              height: windowWidth * 0.46,
              margin: windowWidth * 0.02,
            }}
            src={item}
          />
        ),
      )}
    </View>
  );
};

export default React.memo(GoodsDetailInfo);
