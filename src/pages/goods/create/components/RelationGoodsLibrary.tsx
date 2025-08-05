/*
 * @Author: bruce
 * @Date: 2024-12-08 19:13:57
 * @FilePath: /seek-fish-taro/src/pages/goods/create/components/RelationGoodsLibrary.tsx
 * @Description: 关联商品库
 */
import { IGlobalComponent } from '@/types/global';
import { Text, View } from '@tarojs/components';
import React from 'react';
import Block from '@/pages/goods/create/components/Block';
import Title from '@/pages/goods/create/components/Title';
import SFTextOverflow from '@/components/SFTextOverflow';
import SvgImage from '@/components/base/SvgImage';
import SFImage from '@/components/SFImage';

const RelationGoodsLibrary: React.FC<any> = React.memo(({ goodsItem }) => {
  // 去除字符串中的null和undefined
  const replaceEmpty = (content: string) => {
    return content.replace(/null|undefined/g, '');
  };

  return (
    goodsItem.id && (
      <Block className="mt-13">
        <View className="w-full mb-8">
          <Text className="font-semibold text-16 text-2C2A2D">关联的商品库商品</Text>
        </View>
        <View className="box-border py-12 border border-solid rounded-4 border-F3F5F7">
          <View className="box-border flex flex-row justify-between py-6">
            <View className="relative w-64 h-64">
              {goodsItem.supportWy === 1 && (
                <View className="absolute top-0 left-0 flex w-32 h-12 z-1">
                  <SvgImage name="svg_logistics_wuyu-tag" className="w-32 h-12" />
                </View>
              )}
              {goodsItem.isConsignment && (
                <View className="absolute top-0 right-0 flex w-12 h-12 z-1">
                  <SvgImage name="svg_order_consignment" className="w-12 h-12" />
                </View>
              )}
              <SFImage
                src={goodsItem.spuImageUrl}
                className="w-64 h-64"
                cdnWidth={64}
                mode="aspectFill"
              />
            </View>
            <View className="flex flex-col justify-between ml-8 w-267">
              <View className="w-full">
                <SFTextOverflow
                  content={goodsItem.brandEnName}
                  line={1}
                  className="w-267 text-2C2A2D text-14"
                />
              </View>
              <View className="flex flex-row justify-between w-full mb-4">
                <SFTextOverflow
                  content={replaceEmpty(`${goodsItem.brandName} ${goodsItem.goodsName}`)}
                  line={2}
                  className="w-267 text-2C2A2D text-10"
                  style={{ width: 267, color: '#2C2A2D', fontSize: 10 }}
                />
              </View>
              <View className="flex flex-row items-center font-semibold text-000 text-12">
                <Text className="mr-4">¥</Text>
                <Text>{goodsItem.pubPrice}</Text>
              </View>
            </View>
          </View>
        </View>
      </Block>
    )
  );
});
export default RelationGoodsLibrary;
