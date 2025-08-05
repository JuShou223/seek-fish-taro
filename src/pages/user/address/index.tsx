import SFLayout from '@/layouts';
import { View, Text, Image } from '@tarojs/components';
import { hoverOpacity } from '@/style/tools';
import Divider from '@/components/base/Divider';
import { navigateTo } from '@/utils/router';
import SvgImage from '@/components/base/SvgImage';

export default function Address() {
  const handleClick = (type: string) => {
    // 0 退货地址，1 收货地址
    navigateTo({ url: `/pages/order/address/list/index?type=${type}` });
  };

  return (
    <SFLayout
      bgClass="bg-F3F5F7"
      showNavigation
      navigationOptions={{
        title: '地址库',
        leftIcon: 'back',
        showLeftIcon: true,
        className: 'bg-white',
      }}
    >
      <View className="w-screen h-136 bg-white rounded-4 mt-16 p-12 box-border flex flex-col">
        <View
          className="flex flex-row items-center justify-between h-56"
          {...hoverOpacity}
          onClick={() => handleClick('1')}
        >
          <View className="flex flex-col justify-center h-56  ">
            <Text className="text-14 text-2C2A2D font-medium">收件地址</Text>
            <Text className="text-12 text-6A6A6A mt-4">购买商品时的收货地址</Text>
          </View>
          <SvgImage name="svg_right-arrow" className="w-7 h-12" />
        </View>
        <Divider />
        <View
          className="flex flex-row items-center justify-between h-56"
          {...hoverOpacity}
          onClick={() => handleClick('0')}
        >
          <View className="flex flex-col justify-center h-56  ">
            <Text className="text-14 text-2C2A2D font-medium">退货地址</Text>
            <Text className="text-12 text-6A6A6A mt-4">订单或寄售商品退货时的退货地址</Text>
          </View>
          <SvgImage name="svg_right-arrow" className="w-7 h-12" />
        </View>
      </View>
    </SFLayout>
  );
}
