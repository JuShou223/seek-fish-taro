import Divider from '@/components/base/Divider';
import SvgImage from '@/components/base/SvgImage';
import SFButton from '@/components/SFButton';
import SFKeyValue from '@/components/SFKeyValue';
import { useScrollViewHook } from '@/hooks/useScrollViewHook';
import SFLayout from '@/layouts';
import Block from '@/pages/goods/create/components/Block';
import Title from '@/pages/goods/create/components/Title';
import { hoverOpacity } from '@/style/tools';
import { navigateTo } from '@/utils/router';
import { ScrollView, View, Text } from '@tarojs/components';
import { useState } from 'react';

export default function ConsignmentChange() {
  const { containerHeight } = useScrollViewHook();

  const [address, setAddress] = useState<any>(null);

  // TODO: 监听地址
  // useEventBus('select-address', ({ address: _address }) => {
  //   useOrderStore.setState({ address: _address, userAddressId: _address.id });
  // });

  // 原受托信息
  const renderBlock0 = () => {
    return (
      <Block className="mt-12">
        <View className="flex flex-row items-center mb-12">
          <Title required={false} className="">
            原受托信息
          </Title>
        </View>
        <SFKeyValue
          title="受托方"
          value="南京天界"
          showMore={false}
          // onClick={() => {}}
        />
        <SFKeyValue
          title="管理方"
          value="物鱼杭州基地"
          showMore={false}
          // onClick={() => {}}
        />
      </Block>
    );
  };

  // 受托信息
  const renderBlock1 = () => {
    return (
      <Block className="mt-12">
        <View className="flex flex-row items-center">
          <Title required={false} className="ml-2">
            新受托信息
          </Title>
        </View>
        <View className="text-12 text-6A6A6A mb-12 mt-4">
          至少需选择一个受托方（直接受托进行销售）或管理方（受托管理，并由其自行分配受托方）
        </View>
        <SFKeyValue
          title="受托方"
          // value={}
          onClick={() => {}}
        />
        <SFKeyValue
          title="管理方"
          // value={}
          onClick={() => {}}
        />
      </Block>
    );
  };

  const renderAddressSelect = () => {
    return address ? (
      <View
        key="select-address"
        className="w-full py-12 flex flex-col py-12"
        onClick={() => navigateTo({ url: '/pages/order/address/list/index?select=1&type=1' })}
        {...hoverOpacity}
      >
        <View className="flex flex-row items-center">
          <SvgImage name="svg_goods_order_location" className="w-12 h-12" />
          <View className="ml-6 text-14 text-2C2A2D font-medium">{address.name}</View>
          <View className="ml-6 text-14 text-2C2A2D font-medium ml-12">{address.phoneNumber}</View>
        </View>
        <View className="flex flex-row justify-between items-center">
          <Text numberOfLines={1} className="text-14 text-2C2A2D ellipsis-single-line mr-12">
            {address.userAddress?.replace(/\n/g, '')}
          </Text>
          <SvgImage name="svg_right-arrow" className="h-12 w-7 shrink-0" />
        </View>
      </View>
    ) : (
      <View
        key="select-address"
        {...hoverOpacity}
        className="flex flex-row items-center justify-between w-full py-12"
        onClick={() => navigateTo({ url: '/pages/order/address/list/index?select=1&type=1' })}
      >
        <Text className="text-14 text-BDBDBD">请选择</Text>
        <SvgImage name="svg_right-arrow" className="h-12 w-7" />
      </View>
    );
  };

  const renderBlock2 = () => {
    return (
      <Block className="mt-12">
        <View className="flex flex-row items-center">
          <SvgImage name="svg_goods_goods-info" className="w-20 h-20" />
          <Title required={false} className="ml-2">
            寄货信息
          </Title>
        </View>
        <View className="flex flex-row items-center my-12">
          <View className="text-16 text-2C2A2D font-medium">收货地址</View>
          <View className="text-12 text-BDBDBD mx-12">请将商品寄到以下收货地址</View>
          <SvgImage name="color_enable_svg_copy" className="w-12 h-12" color="#BDC5CD" />
        </View>
        <View className="text-14 text-2C2A2D">物鱼宝收货中心 13685774534</View>
        <View className="text-14 text-2C2A2D mt-8 mb-12">浙江省杭州市滨江区阿里中心4号楼1001</View>
        <Divider />
        <View className="flex flex-row items-center my-12">
          <View className="text-16 text-2C2A2D font-medium">退货地址</View>
          <View className="text-12 text-BDBDBD mx-12">当商品质量有问题，按将以下地址退货</View>
        </View>
        {renderAddressSelect()}
        <Divider />
      </Block>
    );
  };

  return (
    <SFLayout
      showNavigation
      navigationOptions={{
        title: '变更受托信息',
        showLeftIcon: true,
        leftIcon: 'back',
        className: 'bg-white',
      }}
      bgClass="bg-EFEFEF"
    >
      <ScrollView
        scrollY
        className="box-border px-8"
        style={{ height: containerHeight }}
        showScrollbar={false}
        // @ts-ignore
        showsVerticalScrollIndicator={false}
      >
        {renderBlock0()}
        {renderBlock1()}
        {renderBlock2()}
        <SFButton size="custom" className="h-54 text-16 font-semibold mt-20" type="black">
          确定
        </SFButton>
      </ScrollView>
    </SFLayout>
  );
}
