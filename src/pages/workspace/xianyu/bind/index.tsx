import SFLayout from '@/layouts';
import { Text, View, Image } from '@tarojs/components';
import KeyboardAwareScrollView from '@/components/base/KeyboardAwareScrollView';
import { useScrollViewHook } from '@/hooks/useScrollViewHook';
import { navigateTo } from '@/utils/router';
import FloatLayout from '@/components/base/FloatLayout';
import { useState } from 'react';
import { IGradientConfig } from '@/components/base/FloatLayout/type.d';
import SvgImage from '@/components/base/SvgImage';

import '../index.scss';

export default function XianYuBind() {
  const { containerHeight } = useScrollViewHook({ bottomHeight: 0, topHeight: 0 });
  const [showFeePopup, setShowFeePopup] = useState(false);

  /**
   * 跳转到授权页面
   */
  const goAuthorize = () => {
    navigateTo({
      url: '/pages/workspace/xianyu/authorize/index',
    });
  };

  /**
   * 显示收费说明弹窗
   */
  const showFeeExplanation = () => {
    setShowFeePopup(true);
  };

  /**
   * 关闭收费说明弹窗
   */
  const closeFeePopup = () => {
    setShowFeePopup(false);
  };

  /**
   * 确认收费说明
   */
  const confirmFeeExplanation = () => {
    setShowFeePopup(false);
  };

  console.log(containerHeight);

  // 渐变配置示例
  const gradientConfig: IGradientConfig = {
    enabled: true,
    direction: 'vertical', // 'horizontal' | 'diagonal'
    colors: ['#FEF5E4', '#FFFFFF'],
    locations: [0, 1], // 可选
  };

  return (
    <SFLayout
      navigationOptions={{
        title: '绑定闲鱼账号',
        leftIcon: 'back',
        showLeftIcon: true,
      }}
      showNavigation
    >
      <KeyboardAwareScrollView
        scrollY
        className="box-border relative h-full w-full bg-FEDC45"
        style={{ height: containerHeight }}
        showScrollbar={false}
        // @ts-ignore
        showsVerticalScrollIndicator={false}
      >
        <View style={{ height: containerHeight }}>
          <View className="absolute top-0 left-0 right-0 bottom-0 z-1">
            <Image
              className="h-full w-full"
              mode="scaleToFill"
              src="https://wuyu-public.oss-cn-hangzhou.aliyuncs.com/test/io-service/admin/1753534801701-xianyu-bg.png"
            />
          </View>
          <View className="absolute left-0 right-0 z-2 p-16" style={{ bottom: 36 }}>
            <View className="flex justify-end flex-row mb-7 mr--8">
              <Image
                className="w-55 h-55"
                src="https://wuyu-public.oss-cn-hangzhou.aliyuncs.com/test/io-service/admin/1753443870895-xianyu-rule.png"
                onClick={showFeeExplanation}
              ></Image>
            </View>

            <View className="bg-black p-16 rounded-6 text-center" onClick={goAuthorize}>
              <Text className="text-FDF074 text-center">绑定闲鱼号</Text>
            </View>
          </View>
        </View>
      </KeyboardAwareScrollView>

      {/* 同步闲鱼收费说明弹窗 */}
      <FloatLayout
        isOpened={showFeePopup}
        onClose={closeFeePopup}
        showCloseIcon={false}
        height={480}
        gradientConfig={gradientConfig}
        panelStyle={{ borderTopLeftRadius: 26, borderTopRightRadius: 26 }}
      >
        <View className="box-border w-full rounded-t-8 p-16">
          {/* 弹窗标题 */}
          <View className="flex mb-15 relative flex-row justify-between items-center">
            <View className="font-medium text-2C2A2D text-24 z-3">同步闲鱼收费说明</View>
            <View onClick={confirmFeeExplanation}>
              <SvgImage name="svg_close-small" className="w-16 h-16" />
            </View>
            <Text
              className="bg-F9FF00 rounded-8 h-8 absolute bottom-0 left-0"
              style={{ width: 169 }}
            ></Text>
          </View>

          {/* 收费项目列表 */}
          <View className="w-full">
            {/* 首次绑定 */}
            <View className="flex flex-row items-start w-full mb-15 ml-2">
              <SvgImage name="svg_icon_star" className="w-14 h-14 mt-5" />
              <View className="flex-1 ml-5">
                <View className="font-medium text-2C2A2D text-16 mb-6">首次绑定</View>
                <View className="relative flex">
                  <Text className="text-333333 text-14 z-3">
                    赠送
                    <Text className="text-red font-medium">7天</Text>
                    体验时长
                  </Text>
                  <View
                    className="bg-F9FF00 rounded-8 h-8 absolute bottom-0 left-0"
                    style={{ width: 91 }}
                  ></View>
                </View>
              </View>
            </View>

            {/* 闲鱼同步会员 */}
            <View className="flex flex-row items-start w-full mb-15">
              <SvgImage name="svg_icon_star" className="w-14 h-14 mt-5" />
              <View className="flex-1 ml-5">
                <View className="font-medium text-2C2A2D text-16 mb-6">闲鱼同步会员</View>
                <View className="relative flex">
                  <Text className="text-333333 text-14 font-medium z-3">399元/年/个</Text>

                  <Text
                    className="bg-F9FF00 rounded-8 h-8 absolute bottom-0 left-0"
                    style={{ width: 78 }}
                  ></Text>
                </View>
              </View>
            </View>

            {/* 按绑定账号收取费用 */}
            <View className="flex flex-row items-start w-full mb-15">
              <SvgImage name="svg_icon_star" className="w-14 h-14 mt-5" />
              <View className="flex-1 ml-5">
                <View className="font-medium text-2C2A2D text-16 mb-6">按绑定账号收取费用</View>
                <View className="relative flex flex-row flex-wrap">
                  <Text className="text-333333 text-14 z-3">
                    本服务
                    <Text className="font-bold relative">按账号收取费用</Text>
                    ，同一奢当家账号，换店铺绑定需要重新收费
                  </Text>
                  <Text
                    className="bg-F9FF00 rounded-8 h-8 absolute"
                    style={{ width: 90, top: 13, left: 45 }}
                  ></Text>
                </View>
              </View>
            </View>

            {/* 第三方平台收费 */}
            <View className="flex flex-row items-start w-full mb-24">
              <SvgImage name="svg_icon_star" className="w-14 h-14 mt-5" />
              <View className="flex-1 ml-5">
                <View className="font-medium text-2C2A2D text-16 mb-6">第三方平台收费</View>
                <View className="relative flex flex-row flex-wrap">
                  <Text className="text-333333 text-14 z-3">
                    本服务由第三方平台收费，<Text className="font-bold">开通后无法退款</Text>
                  </Text>
                  <Text
                    className="bg-F9FF00 rounded-8 h-8 absolute"
                    style={{ width: 92, top: 13, right: 0 }}
                  ></Text>
                </View>
              </View>
            </View>
          </View>

          {/* 确认按钮 */}
          <View className="w-full">
            <View
              className="w-full bg-FEE70F rounded-6 h-54 flex flex-row items-center justify-center"
              onClick={confirmFeeExplanation}
            >
              <Text className="text-black text-16 font-medium">我知道了</Text>
            </View>
          </View>
        </View>
      </FloatLayout>
    </SFLayout>
  );
}
