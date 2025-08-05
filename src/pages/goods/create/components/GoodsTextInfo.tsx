import SvgImage from '@/components/base/SvgImage';
import SFTextarea from '@/components/SFTextarea';
import Block from '@/pages/goods/create/components/Block';
import Title from '@/pages/goods/create/components/Title';
import { useGoodsStore } from '@/store';
import { View } from '@tarojs/components';
import React, { useCallback } from 'react';

const GoodsTextInfo: React.FC<any> = ({}) => {
  const description = useGoodsStore(state => state.description);
  const setGoodsState = useGoodsStore(state => state.setState);

  const setText = useCallback((value: string) => {
    setGoodsState({
      description: value,
    });
  }, []);

  return (
    <Block className="mt-13">
      <View className="flex flex-row items-center">
        <SvgImage name="svg_create_goods_text_info" className="w-14 h-16" />
        <Title required={false} className="ml-8">
          商品简介
        </Title>
      </View>
      <SFTextarea
        value={description}
        placeholder="请简单介绍商品"
        textClassName="h-55 w-full text-14 text-2C2A2D font-medium"
        className="h-61 w-full bg-F3F5F7 rounded-4 px-6 py-3 box-border mt-8"
        onChange={setText}
      />
    </Block>
  );
};

export default React.memo(GoodsTextInfo);
