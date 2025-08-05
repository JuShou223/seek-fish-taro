/*
 * @Author: bruce
 * @Date: 2024-08-15 21:04:58
 * @FilePath: /seek-fish-taro/src/pages/im/chat/components/GoodsListPopup.tsx
 * @Description: 改价弹窗
 */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import FloatLayout from '@/components/base/FloatLayout';
import { View, Text, Input, ScrollView } from '@tarojs/components';
import request from '@/utils/request';
import Taro from '@tarojs/taro';
import { bottomSafeArea, px2pix } from '@/utils/screen';
import SFSort from '@/components/SFSort';
import classNames from 'classnames';
import SFTextOverflow from '@/components/SFTextOverflow';
import SvgImage from '@/components/base/SvgImage';
import SFImage from '@/components/SFImage';
import ChatGoodsItem from './ChatGoodsItem';
import { useGoods } from '../../hooks/useGoods';

interface IGoodsListPopupProps {
  show: boolean;
  goodsList: any[];
  onClose: any;
  onChange: any;
  curIndex: number;
  sortData: any[];
  onSendGoodsMsg: any;
  selectSku: any;
  onScrollToLower: any;
}

const GoodsListPopup: React.FC<IGoodsListPopupProps> = ({
  goodsList,
  show = false,
  curIndex,
  sortData,
  onChange,
  onClose,
  onSendGoodsMsg,
  selectSku,
  onScrollToLower,
}) => {
  const floatLayoutHeight = useMemo(() => {
    const bottomHeight = bottomSafeArea() > 0 ? bottomSafeArea() : 20;
    const popupHeight = px2pix(600, 1) + bottomHeight;
    return popupHeight;
  }, []);

  return (
    <FloatLayout isOpened={show} onClose={onClose} height={floatLayoutHeight} showCloseIcon>
      <View className="flex flex-row items-center justify-center w-full h-44">
        <Text className="font-medium text-18 text-2C2A2D">选择商品</Text>
      </View>
      <View className="box-border w-full bg-white">
        <SFSort
          className={classNames('px-16 box-inner h-36')}
          list={sortData}
          initActive={curIndex}
          onChange={onChange}
        />
        {goodsList.length > 0 && (
          <ScrollView
            className="w-full"
            scrollY
            enhanced
            showScrollbar={false}
            style={{ height: 500 }}
            // @ts-ignore
            showsVerticalScrollIndicator={false}
            onScrollToLower={onScrollToLower}
          >
            <View className="box-border w-full px-16">
              {goodsList.map(item => {
                return (
                  <ChatGoodsItem
                    curIndex={curIndex}
                    goodsItem={item}
                    key={item.id}
                    onSendGoodsMsg={onSendGoodsMsg}
                    selectSku={selectSku}
                  />
                );
              })}
            </View>
          </ScrollView>
        )}
        {goodsList.length === 0 && (
          <View className="flex flex-row items-center justify-center w-ful h-500">
            <View className="flex flex-col items-center justify-center">
              <SvgImage name="svg_sale_empty" className="w-72 h-72" />
              <Text className="mt-12 font-medium text-black text-18">暂无商品</Text>
            </View>
          </View>
        )}
      </View>
    </FloatLayout>
  );
};

export default React.memo(GoodsListPopup);
