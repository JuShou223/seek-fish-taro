/*
 * @Author: bruce
 * @Date: 2024-08-16 22:15:59
 * @FilePath: /seek-fish-taro/src/pages/im/chat/components/ChatGoodsItem.tsx
 * @Description: 标准组件，可直接复用
 */
import React, { useMemo } from 'react';
import { View, Text } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { getIntAndDecimal } from '@/utils/tools';
import SFTextOverflow from '@/components/SFTextOverflow';
import SFImage from '@/components/SFImage';
import SvgImage from '@/components/base/SvgImage';
import { isRN } from '@/utils/platform';
import classNames from 'classnames';

interface IProps {
  goodsItem: any;
  onSendGoodsMsg: any;
  selectSku: any;
  curIndex: number;
}

const ChatGoodsItem: React.FC<IProps> = ({ goodsItem, curIndex, onSendGoodsMsg, selectSku }) => {
  // 去除字符串中的null和undefined
  const replaceEmpty = (content: string) => {
    return content.replace(/null|undefined/g, '');
  };

  return (
    <View className="box-border py-10 border-b-1px border-F3F5F7">
      <View className="flex flex-row justify-between">
        <View className="relative w-57 h-57">
          <SFImage
            src={goodsItem.spuImageUrl}
            className="w-57 h-57"
            cdnWidth={57}
            mode="aspectFill"
          />
        </View>
        <View className="ml-8 w-279">
          <View className="flex flex-row items-center justify-between">
            <View className="w-200">
              <Text className="font-semibold text-000 text-12">{goodsItem.brandEnName}</Text>
              <SFTextOverflow
                content={`${goodsItem.brandName} ${goodsItem.goodsName}`}
                line={1}
                className="w-200 text-2C2A2D text-10"
                style={{ width: 200, color: '#2C2A2D', fontSize: 10 }}
              />
            </View>
            <View className="flex flex-row items-center justify-end font-semibold text-000 text-12 ">
              <Text className="mr-4">¥</Text>
              <Text className="text-10">{goodsItem.pubPrice}</Text>
            </View>
          </View>

          {goodsItem.skuProperties && (
            <View className="flex flex-row justify-between w-full mb-4">
              <Text className="text-2C2A2D text-10">{goodsItem.skuProperties}</Text>
            </View>
          )}
          {goodsItem.skuCode && (
            <View className="flex flex-row justify-between w-full mb-4">
              <Text className="text-2C2A2D text-10">{goodsItem.skuCode}</Text>
            </View>
          )}
        </View>
      </View>
      <View className="flex flex-row justify-end w-full mt-4">
        {[0, 1].includes(curIndex) && goodsItem.skuList?.length > 1 && (
          <View
            className="flex flex-row items-center justify-center mr-12 border border-solid border-F8BF82 rounded-4 w-53"
            onClick={() => selectSku({ ...goodsItem, id: goodsItem.spuId })}
          >
            <Text className="font-medium text-F8BF82 text-10">选择规格</Text>
          </View>
        )}
        <View
          className="flex flex-row items-center justify-center w-32 border border-solid border-F8BF82 rounded-4"
          onClick={() =>
            onSendGoodsMsg({
              ...goodsItem,
              spuImage: goodsItem.spuImageUrl,
              brandName: goodsItem.brandName,
              marketPrice: goodsItem.marketPrice,
            })
          }
        >
          <Text className="font-medium text-F8BF82 text-10">发送</Text>
        </View>
      </View>
    </View>
  );
};

export default React.memo(ChatGoodsItem);
