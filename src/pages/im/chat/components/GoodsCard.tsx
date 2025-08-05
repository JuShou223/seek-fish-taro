/*
 * @Author: bruce
 * @Date: 2024-10-09 08:13:01
 * @FilePath: /seek-fish-taro/src/pages/im/chat/components/GoodsCard.tsx
 * @Description: 商品卡片
 */
import { View, Text, Image, Input, Textarea, ScrollView, Video } from '@tarojs/components';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import Taro from '@tarojs/taro';
import SFImage from '@/components/SFImage';
import SvgImage from '@/components/base/SvgImage';
import { sendMessage } from '@/libs/openim/index';
import { useMessageStore } from '@/store/message';
import request from '@/utils/request';
import SFTextOverflow from '@/components/SFTextOverflow';

const GoodsCard: React.FC<{ goodsInfo; sendGoodsCard; onClose }> = ({
  goodsInfo,
  sendGoodsCard,
  onClose,
}) => {
  return (
    <View className="box-border flex flex-row w-full px-16 bg-F3F5F7 h-96">
      {goodsInfo.id && (
        <View className="box-border relative flex flex-row items-center w-full p-12 bg-white rounded-4 h-80">
          <View
            className="absolute z-50 flex flex-row items-center justify-center w-24 h-24 top-7 right-10 tap right-12"
            hoverStyle={{ opacity: 0.7 }}
            onClick={onClose}
          >
            <SvgImage name="svg_close-small" className="w-12 h-12" />
          </View>
          <View className="w-56 h-56 mr-8">
            <SFImage
              src={goodsInfo.spuImage}
              className="w-56 h-56 rounded-4"
              cdnWidth={56}
              mode="aspectFill"
            />
          </View>
          <View className="flex flex-col justify-between h-full">
            <SFTextOverflow
              content={`${goodsInfo.brandName} ${goodsInfo.goodsName}`}
              line={1}
              className="font-medium text-black text-12 w-218"
            />
            <View className="flex flex-row items-center justify-between w-255">
              <View className="flex flex-row items-center">
                <Text className="mr-2">¥</Text>
                <Text>{goodsInfo.skuDtoList[0].pubPrice}</Text>
              </View>
              <View
                className="flex flex-row items-center justify-center w-36 h-19 bg-F8BF82 rounded-4"
                onClick={() => {
                  sendGoodsCard({ ...goodsInfo, marketPrice: goodsInfo.skuDtoList[0].pubPrice });
                }}
              >
                <Text className="font-medium text-2C2A2D text-10">发送</Text>
              </View>
            </View>
          </View>
        </View>
      )}
    </View>
  );
};

export default GoodsCard;
