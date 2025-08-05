/*
 * @Author: bruce
 * @Date: 2024-08-01 22:38:48
 * @FilePath: /seek-fish-taro/src/pages/im/sys/detail/index.tsx
 * @Description: 所有消息
 */
import { View, Text, Image, ScrollView } from '@tarojs/components';
import SFLayout from '@/layouts';
import SvgImage from '@/components/base/SvgImage';
import { useScrollViewHook } from '@/hooks/useScrollViewHook';
import { useCallback, useEffect, useState } from 'react';
import request from '@/utils/request';
import Taro from '@tarojs/taro';

export default function SysMessageDetail() {
  const [detailInfo, setDetailInfo] = useState({ pushContent: '' });

  const { containerHeight: scrollViewMaxHeight } = useScrollViewHook();

  const { params } = Taro.useRouter();

  const onGetMsgDeitalInfo = async () => {
    const { res, err } = await request.get('member-service/sysPushMessage/get', {
      id: Number(params.id),
    });
    if (!err) {
      setDetailInfo(res);
    }
  };

  useEffect(() => {
    onGetMsgDeitalInfo();
  }, []);

  const renderHeaderRight = useCallback(() => {
    const makePhone = () => {
      Taro.makePhoneCall({ phoneNumber: '0571-85805537' });
    };

    return (
      <View className="box-border flex flex-row items-center w-18 h-18" onClick={() => makePhone()}>
        <SvgImage name="svg_im_phone" className="w-full h-full" />
      </View>
    );
  }, []);

  return (
    <SFLayout
      showNavigation
      navigationOptions={{
        title: '系统消息',
        leftIcon: 'back',
        titleIcon: '',
        onTitleIconClick: () => {},
        showLeftIcon: true,
        showBorderBottom: true,
        rightChildren: renderHeaderRight(),
      }}
      showBottomTabBar
    >
      <ScrollView
        className="box-border w-full"
        style={{ height: scrollViewMaxHeight }}
        scrollY
        enhanced
        showScrollbar={false}
        // @ts-ignore
        showsVerticalScrollIndicator={false}
      >
        <View className="box-border w-full h-full pt-12 pb-12 pl-12 pr-12">
          <Text className="text-2C2A2D text-16">{detailInfo.pushContent}</Text>
        </View>
      </ScrollView>
    </SFLayout>
  );
}
