/*
 * @Author: bruce
 * @Date: 2024-11-16 19:47:31
 * @FilePath: /seek-fish-taro/src/pages/order/entrusted/created/components/ConsignorPopup.tsx
 * @Description: 寄售方弹窗
 */
import FloatLayout from '@/components/base/FloatLayout';
import OrderSearchHeader from '@/pages/order/componnets/OrderSearchHeader';
import { bottomSafeArea, px2pix } from '@/utils/screen';
import { View, Text, ScrollView } from '@tarojs/components';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import SFImage from '@/components/SFImage';
import request from '@/utils/request';

const scrollViewHeight = 324;

const ConsignorPopup: React.FC<{
  show: boolean;
  onCancel: any;
  confirmConsignor: any;
}> = ({ show = false, onCancel, confirmConsignor }) => {
  const [list, setList] = useState<any[]>([]);
  const storeName = useRef<string>('');

  const floatLayoutHeight = useMemo(() => {
    const bottomHeight = bottomSafeArea() > 0 ? bottomSafeArea() : 20;
    const popupHeight = px2pix(64 + 60, 1) + scrollViewHeight + bottomHeight;
    return popupHeight;
  }, []);

  const handleSearch = (data: string) => {
    storeName.current = data;
  };

  const onScrollToLower = () => {};

  const handleSelect = (consignorItem: any) => {
    confirmConsignor(consignorItem);
    onCancel();
  };

  const getList = async () => {
    const { res, err } = await request.get<any>('trade-service/commissionOrder/getStoreList', {
      storeName: storeName.current,
    });
    if (!err) {
      setList(res || []);
    }
  };

  useEffect(() => {
    getList();
  }, []);

  return (
    <FloatLayout
      isOpened={show}
      onClose={onCancel}
      height={floatLayoutHeight}
      showCloseIcon={false}
    >
      <View className="box-border w-full bg-white rounded-t-8">
        <View className="box-border flex items-center justify-center h-64 border-b-1px">
          <OrderSearchHeader
            placeholder="请输入"
            onSearch={handleSearch}
            showBackIcon={false}
            className="px-0"
          />
        </View>

        <ScrollView
          className="w-full"
          scrollY
          enhanced
          showScrollbar={false}
          style={{ height: scrollViewHeight }}
          // @ts-ignore
          showsVerticalScrollIndicator={false}
          onScrollToLower={onScrollToLower}
        >
          <View className="box-border w-full h-full px-16">
            {list.length > 0 &&
              list.map((item, index) => {
                return (
                  <View
                    key={item.storeId}
                    className="flex flex-row items-center w-full h-54 border-b-1px"
                    onClick={() => handleSelect(item)}
                  >
                    <View className="w-24 h-24 mr-8">
                      <SFImage
                        src={item.storeLogo}
                        className="w-full h-full rounded-full"
                        cdnWidth={24}
                        mode="aspectFill"
                      />
                    </View>
                    <Text className="font-medium text-2C2A2D text-14">{item.storeName}</Text>
                  </View>
                );
              })}
          </View>
        </ScrollView>

        <View className="flex flex-row items-center justify-center h-60 " onClick={onCancel}>
          <Text className="text-001833 text-20">取消</Text>
        </View>
      </View>
    </FloatLayout>
  );
};

export default React.memo(ConsignorPopup);
