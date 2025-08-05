import SFLayout from '@/layouts';
import { View, Text, Input } from '@tarojs/components';
import SvgImage from '@/components/base/SvgImage';
import Taro from '@tarojs/taro';

export default function Success() {
  const handleCreateGoods = () => {
    Taro.redirectTo({ url: '/pages/sale/index?autoCreate=1' });
  };

  return (
    <SFLayout
      showNavigation
      navigationOptions={{ title: '申请物鱼卖家', showLeftIcon: true, leftIcon: 'back' }}
    >
      <View className="box-border w-full h-full bg-white">
        <View className="w-full pt-114 bg-white">
          <View className="flex flex-col items-center justify-center">
            <SvgImage name="svg_order_pay_pay-success" className="w-56 h-56"></SvgImage>
            <View className="flex flex-row items-center justify-center w-full mt-12">
              <Text className="font-semibold text-2C2A2D text-16">恭喜你已成为物鱼卖家</Text>
            </View>
            <View className="flex flex-row items-center justify-center w-203 mt-12">
              <Text className="font-medium text-2C2A2D text-14 text-center">
                开始创建商品并发布到你的物鱼店铺吧
              </Text>
            </View>
          </View>
          <View className="flex flex-row items-center justify-center w-full mt-43">
            <View
              className="box-border flex flex-row items-center justify-center border border-solid border-2C2A2D w-128 rounded-4 h-38 bg-2C2A2D"
              onClick={handleCreateGoods}
            >
              <Text className="font-medium text-white text-16">创建商品</Text>
            </View>
          </View>
        </View>
      </View>
    </SFLayout>
  );
}
