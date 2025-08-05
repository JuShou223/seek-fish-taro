import SFLayout from '@/layouts';
import { Text, View, Image } from '@tarojs/components';
import KeyboardAwareScrollView from '@/components/base/KeyboardAwareScrollView';
import { useScrollViewHook } from '@/hooks/useScrollViewHook';
import SelectCreateTypePanel from '@/pages/workspace/components/SelectCreateTypePanel';
import { useCallback, useState } from 'react';
import { useUserStore } from '@/store';
import ViewExample from './/ViewExample';
import Taro from '@tarojs/taro';

export default function SellerHelp() {
  const { containerHeight } = useScrollViewHook({ bottomHeight: 0, topHeight: 0 });
  const [showExample, setShowExample] = useState(false);

  const openExample = () => {
    // 显示弹窗
    setShowExample(true);
  };

  const closeExample = useCallback(() => {
    setShowExample(false);
  }, []);

  return (
    <SFLayout
      navigationOptions={{
        title: '闲鱼严选卖家报名 & 卖家服务开通指引',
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
            <Text className="text-14 font-medium">一、报名前准备工作</Text>
          </View>
          <View>
            <Text className="text-14 font-medium">· 准备闲鱼账号</Text>
          </View>
          <View>
            <Text className="text-14">下载闲鱼App，完成闲鱼账号注册。</Text>
          </View>
          <View className="mt-20">
            <Text className="text-14 font-medium">· 签署服务委托书</Text>
          </View>
          <View>
            <Text className="text-14">
              联系物鱼商务对接人Kim（钉钉号：kimweng，手机号：13665737992），沟通并签署闲鱼严选托管服务委托书。
              注意：若注册了多个闲鱼账号，可体现在1份委托书中。
            </Text>
          </View>
          <View onClick={openExample}>
            <Text className="text-14 text-007AFF">查看示例</Text>
          </View>
          <View className="mt-20">
            <Text className="text-14 font-medium">二、正式报名</Text>
          </View>
          <View>
            <Text className="text-14 font-medium">· 登录闲鱼App</Text>
          </View>
          <View>
            <Text className="text-14">
              需要报名的闲鱼会员账号，先登录闲鱼App（不要用手机号登录，用闲鱼会员名登录闲鱼App），再用闲鱼App扫一扫报名二维码。
            </Text>
          </View>
          <View className="w-200 mt-20">
            <Image
              className="w-full"
              mode="widthFix"
              src="https://static.wuyushepin.com/static/img/0102-xSnd3S.png"
            />
          </View>
          <View className="mt-20">
            <Text className="text-14 font-medium">· 提交资料</Text>
          </View>
          <View>
            <Text className="text-14">按以下要求填写并提交资料。</Text>
          </View>
          <View className="w-full mt-20">
            <Image
              className="w-full"
              mode="widthFix"
              src="https://static.wuyushepin.com/static/img/0102-FW8yS6.png"
            />
          </View>
          <View className="mt-20">
            <Text className="text-14 font-medium">· 报名信息同步小二</Text>
          </View>
          <View>
            <Text className="text-14">
              服务商将报名的闲鱼会员名同步小二，一般两个工作日内审核。 审核通过后，可在闲鱼App上查看消息通知。
            </Text>
          </View>
          <View className="w-full mt-20">
            <Image
              className="w-full"
              mode="widthFix"
              src="https://static.wuyushepin.com/static/img/0102-D3WwfF.png"
            />
          </View>
          <View className="mt-20">
            <Text className="text-14 font-medium">三、开通严选卖家服务</Text>
          </View>
          <View>
            <Text className="text-14">卖家成功入驻严选后，需要完成发布商品的准备工作。</Text>
          </View>
          <View>
            <Text className="text-14 font-medium">· 开通服务保障</Text>
          </View>
          <View>
            <Text className="text-14">
              收到审核通过的通知后，开通服务。路径：闲鱼App &gt; 我的 &gt; 右上角的设置 &gt; 服务保障
            </Text>
          </View>
          <View>
            <Text className="text-14">1）开通严选服务</Text>
          </View>
          <View>
            <Text className="text-14">2）开通商品服务：描述不符包邮退、24小时发货</Text>
          </View>
          <View className="w-full mt-20">
            <Image
              className="w-full"
              mode="widthFix"
              src="https://static.wuyushepin.com/static/img/0102-50zgQU.png"
            />
          </View>
          <View className="mt-20">
            <Text className="text-14 font-medium">· 开通鱼小铺</Text>
          </View>
          <View>
            <Text className="text-14">
              尚未开通鱼小铺账号，需要先到 闲鱼App &gt; 我的 &gt; 腰通Banner，开通鱼小铺。
            </Text>
          </View>
          <View className="mt-20">
            <Text className="text-14 font-medium">四、缴纳保证金</Text>
          </View>
          <View>
            <Text className="text-14">需要缴纳两类保证金：</Text>
          </View>
          <View>
            <Text className="text-14">1）严选服务保证金：金额10000元。</Text>
          </View>
          <View>
            <Text className="text-14">
              2）服务保证金：描述不符包邮退 & 24小时发货 各200元保证金。
            </Text>
          </View>
          <View className="w-full mt-20">
            <Image
              className="w-full"
              mode="widthFix"
              src="https://static.wuyushepin.com/static/img/0102-aaT7YP.png"
            />
          </View>
          <View className="w-full mt-20">
            <Image
              className="w-full"
              mode="widthFix"
              src="https://static.wuyushepin.com/static/img/0102-ih7f8J.png"
            />
          </View>
          <View className="mt-20">
            <Text className="text-14">
              完成保证金缴纳后，返回上一页，完成闲鱼严选账号绑定。
            </Text>
          </View>
        </View>
      </KeyboardAwareScrollView>

      <ViewExample isOpened={showExample} onClose={closeExample} />
    </SFLayout>
  );
}
