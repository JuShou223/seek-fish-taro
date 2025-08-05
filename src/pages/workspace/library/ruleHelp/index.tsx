import SFLayout from '@/layouts';
import { Text, View } from '@tarojs/components';
import React from 'react';
import Taro from '@tarojs/taro';
import KeyboardAwareScrollView from '@/components/base/KeyboardAwareScrollView';
import { useScrollViewHook } from '@/hooks/useScrollViewHook';

export default function RuleHelp() {
  const makePhoneCall = phoneNumber => {
    Taro.makePhoneCall({
      phoneNumber,
    }).catch((err: any) => {
      Taro.showToast({ title: '拨打电话失败', icon: 'error' });
    });
  };

  const { containerHeight } = useScrollViewHook({ bottomHeight: 0, topHeight: 0 });

  return (
    <SFLayout
      navigationOptions={{
        title: '了解商品寄售规则',
        leftIcon: 'back',
        showLeftIcon: true,
      }}
      showNavigation
    >
      <KeyboardAwareScrollView
        scrollY
        className="box-border"
        style={{ height: containerHeight }}
        showScrollbar={false}
        // @ts-ignore
        showsVerticalScrollIndicator={false}
      >
        <View className="p-12 pb-30">
          <View>
            <Text className="text-14 font-medium">什么是商品寄售？</Text>
          </View>
          <View>
            <Text>
              <Text className="text-14 font-medium">商品寄售</Text>
              <Text className="text-14">是物鱼平台提供的一种特殊销售方式，指</Text>
              <Text className="text-14 font-medium underline">货主（简称寄售方）</Text>
              <Text className="text-14">将商品交给物鱼合作的</Text>
              <Text className="text-14 font-medium underline">物鱼基地（简称管理方）</Text>
              <Text className="text-14">或</Text>
              <Text className="text-14 font-medium underline">
                物鱼官方认证的严选商家（简称受托方）
              </Text>
              <Text className="text-14">
                进行销售，管理方或受托方在商品售出后向寄售方支付寄售结算款项。
              </Text>
            </Text>
          </View>
          <View>
            <Text className="text-14">
              依托管理方和受托方的销售能力和渠道资源有助于实现商品快速流通，帮助寄售方提升资金利用效率。
            </Text>
          </View>
          <View className="mt-20">
            <Text className="text-14 font-medium">如何进行商品寄售？</Text>
          </View>
          <View>
            <Text>
              <Text className="text-14">若寄售方需要将商品寄售到物鱼，请提前致电</Text>
              <Text
                className="text-14 font-normal text-007AFF"
                onClick={() => makePhoneCall('0571-85805537')}
              >
                0571-85805537
              </Text>
              <Text className="text-14">
                ，物鱼平台将根据寄售方的商品类目，商家所在地分配业务人员进行对接，帮助寄售方选择合适的寄售方式。
              </Text>
            </Text>
          </View>
          <View>
            <Text className="text-14">
              物鱼平台共支持3种寄售方式：1、直接寄售给管理方；2、直接寄售给受托方；3、寄送商品到管理方进行质检鉴定或维修后，再寄售给受托方。
            </Text>
          </View>
          <View className="mt-20">
            <Text className="text-14">
              当寄售方已明确业务人员工号和寄售方式后，可登录物鱼APP/小程序，前往工作台 {'>'} 商品库{' '}
              {'>'} 创建商品，创建寄售商品的基础信息，提交寄售需求并填写发货的物流信息。
            </Text>
          </View>
          <View className="mt-20">
            <Text className="text-14 font-medium">如何了解寄售进展？</Text>
          </View>
          <View>
            <Text className="text-14">
              在工作台 {'>'} 商品库 {'>'}{' '}
              寄售商品中，可点击商品，随时查看寄售商品的库存状态。以下为不同库存状态的说明：
            </Text>
          </View>
          <View>
            <Text>
              <Text className="text-14 font-medium">·未寄售</Text>
              <Text className="text-14">：未寄出寄售商品。</Text>
            </Text>
          </View>
          <View>
            <Text>
              <Text className="text-14 font-medium">·在途</Text>
              <Text className="text-14">：已提供包裹信息后，商品状态为在途。</Text>
            </Text>
          </View>
          <View>
            <Text>
              <Text className="text-14 font-medium">·寄售中</Text>
              <Text className="text-14">：包裹的物流状态为已签收时，变为寄售中。</Text>
            </Text>
          </View>
          <View>
            <Text>
              <Text className="text-14 font-medium">·已结算</Text>
              <Text className="text-14">：受托方/管理方成功支付未结算订单时，状态变为已结算。</Text>
            </Text>
          </View>
          <View>
            <Text>
              <Text className="text-14 font-medium">·已取消</Text>
              <Text className="text-14">
                ：寄售方提交取消寄售或商品在物鱼基地被退回时，状态变为已取消。
              </Text>
            </Text>
          </View>
          <View className="mt-20">
            <Text className="text-14 font-medium">寄售服务如何收费和结算？</Text>
          </View>
          <View>
            <Text className="text-14">
              当管理方或受托方成功售出寄售商品后，将在物鱼平台创建受托结算订单并进行支付，支付完成时将自动实时结算至寄售方。寄售方可在工作台{' '}
              {'>'} 寄售结算中查看所有的已结算的寄售订单。
            </Text>
          </View>
          <View className="mt-20">
            <Text className="text-14">注意：</Text>
          </View>
          <View>
            <Text>
              <Text className="text-14">
                1、寄售过程中，当商品的寄售价格根据市场的波动有所变动时，
              </Text>
              <Text className="text-14 font-medium underline">
                寄售方若希望调整寄售价时，请提前联系对应的受托方或管理方进行沟通，在支付受托结算订单前进行改价。
              </Text>
            </Text>
          </View>
          <View>
            <Text className="text-14">支付成功后，只能通过线下补差价。</Text>
          </View>
          <View>
            <Text>
              <Text className="text-14">2、</Text>
              <Text className="text-14 font-medium underline">
                受托方或管理方在受托商品过程中，若使用了物鱼基地的服务，将由其自行确认并承担服务费。
              </Text>
            </Text>
          </View>
          <View>
            <Text>
              <Text className="text-14">3、</Text>
              <Text className="text-14 font-medium underline">
                寄售商品进行受托结算时产生的交易手续费由寄售方承担。使用物鱼钱包支付收取0.3%，其他支付方式收取0.6%，如有疑问，请咨询物鱼官方团队。
              </Text>
            </Text>
          </View>
        </View>
      </KeyboardAwareScrollView>
    </SFLayout>
  );
}
