/*
 * @Author: bruce
 * @Date: 2024-11-16 19:47:31
 * @FilePath: /seek-fish-taro/src/pages/workspace/stock/components/TipsModal.tsx
 * @Description:
 */
import FloatLayout from '@/components/base/FloatLayout';
import { View, Text, ScrollView } from '@tarojs/components';
import React from 'react';

const TipsModal: React.FC<{ show: boolean; onCancel: any }> = ({ show = false, onCancel }) => {
  return (
    <FloatLayout isOpened={show} height={710} onClose={onCancel} showCloseIcon>
      <View className="box-border w-full pb-20 rounded-t-8">
        <View className="flex flex-row items-center justify-center bg-white h-54">
          <Text className="font-semibold text-18 text-2C2A2D">状态名词解释</Text>
        </View>
        <ScrollView
          className="w-full"
          style={{ height: 650 }}
          scrollY
          enhanced
          showScrollbar={false}
          // @ts-ignore
          showsVerticalScrollIndicator={false}
        >
          <View className="box-border w-full px-12 pt-12 pb-12">
            <View className="w-full mb-12">
              <Text className="font-medium text-000 text-18">寄售商品</Text>
            </View>
            <Text className="w-full">
              <Text className="mr-8 font-semibold text-2C2A2D text-14">·未寄售：</Text>
              <Text className="text-14 text-6A6A6A" style={{ flex: 1 }}>
                未寄出寄售商品。
              </Text>
            </Text>
            <View className="w-full mt-16">
              <Text className="w-full">
                <Text className="mr-8 font-semibold text-2C2A2D text-14">·在途：</Text>
                <Text className="text-14 text-6A6A6A" style={{ flex: 1 }}>
                  已提供包裹信息后，商品状态为在途。
                </Text>
              </Text>
            </View>
            <View className="w-full mt-16">
              <Text className="w-full">
                <Text className="mr-8 font-semibold text-2C2A2D text-14">·寄售中：</Text>
                <Text className="text-14 text-6A6A6A" style={{ flex: 1 }}>
                  包裹的物流状态为已签收时，变为寄售中。
                </Text>
              </Text>
            </View>
            <View className="w-full mt-16">
              <Text className="w-full">
                <Text className="mr-8 font-semibold text-2C2A2D text-14">·已结算：</Text>
                <Text className="text-14 text-6A6A6A" style={{ flex: 1 }}>
                  受托方/管理方成功支付未结算订单时，状态变为已结算。
                </Text>
              </Text>
            </View>
            <View className="w-full mt-16">
              <Text className="w-full">
                <Text className="mr-8 font-semibold text-2C2A2D text-14">·已取消：</Text>
                <Text className="text-14 text-6A6A6A" style={{ flex: 1 }}>
                  寄售方提交取消寄售或商品在物鱼基地被退回时，状态变为已取消。
                </Text>
              </Text>
            </View>
            <View className="w-full mb-12 mt-31">
              <Text className="font-medium text-000 text-18">受托商品</Text>
            </View>
            <Text className="w-full">
              <Text className="mr-8 font-semibold text-2C2A2D text-14">·在途：</Text>
              <Text className="text-14 text-6A6A6A" style={{ flex: 1 }}>
                受托方或管理方未收到寄售商品。
              </Text>
            </Text>
            <View className="w-full mt-16">
              <Text className="w-full">
                <Text className="mr-8 font-semibold text-2C2A2D text-14">·待销售：</Text>
                <Text className="text-14 text-6A6A6A" style={{ flex: 1 }}>
                  包裹的物流状态为已签收时，变为待销售。
                </Text>
              </Text>
            </View>
            <View className="w-full mt-16">
              <Text className="w-full">
                <Text className="mr-8 font-semibold text-2C2A2D text-14">·已锁定：</Text>
                <Text className="text-14 text-6A6A6A" style={{ flex: 1 }}>
                  受托商品在物鱼店铺产生售卖订单时变为已锁定。若订单中该商品被取消或退货，则状态变为待销售。
                </Text>
              </Text>
            </View>

            <View className="w-full mt-16">
              <Text className="w-full">
                <Text className="mr-8 font-semibold text-2C2A2D text-14">·未结算：</Text>
                <Text className="text-14 text-6A6A6A" style={{ flex: 1 }}>
                  售卖订单已结算时自动创建待结算的受托订单或通过手动创建的待结算受托订单，则状态变为未结算。
                </Text>
              </Text>
            </View>
            <View className="w-full mt-16">
              <Text className="w-full">
                <Text className="text-14 text-6A6A6A" style={{ flex: 1 }}>
                  待销售+已锁定+未结算的总数在寄售方对应寄售中状态。
                </Text>
              </Text>
            </View>
            <View className="w-full mt-16">
              <Text className="w-full">
                <Text className="mr-8 font-semibold text-2C2A2D text-14">·已结算：</Text>
                <Text className="text-14 text-6A6A6A" style={{ flex: 1 }}>
                  成功支付未结算订单时，状态变为已结算。
                </Text>
              </Text>
            </View>
            <View className="w-full mt-16">
              <Text className="w-full">
                <Text className="mr-8 font-semibold text-2C2A2D text-14">·已取消：</Text>
                <Text className="text-14 text-6A6A6A" style={{ flex: 1 }}>
                  寄售方提交取消寄售或商品在物鱼基地被退回时，状态变为已取消。
                </Text>
              </Text>
            </View>
          </View>
        </ScrollView>
      </View>
    </FloatLayout>
  );
};

export default React.memo(TipsModal);
