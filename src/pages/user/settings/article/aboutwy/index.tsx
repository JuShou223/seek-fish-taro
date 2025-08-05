/*
 * @Author: bruce
 * @Date: 2024-08-11 10:39:57
 * @FilePath: /seek-fish-taro/src/pages/user/settings/article/aboutwy/index.tsx
 * @Description: 文章统一页面，管理所有的纯文章页
 */
import { useState, useMemo, useEffect } from 'react';
import { View, Text, ScrollView } from '@tarojs/components';
import SFLayout from '@/layouts';
import Taro, { useRouter } from '@tarojs/taro';
import { useScrollViewHook } from '@/hooks/useScrollViewHook';
import { bottomSafeArea } from '@/utils/screen';
import SFImage from '@/components/SFImage';
import { defaultAvatar } from '@/pages/user/utils/constant';

export default function SeekFishArticle() {
  const [article, setArticle] = useState<string>('');
  const [title, setTitle] = useState<string>('');

  const { containerHeight } = useScrollViewHook();
  const { params } = useRouter();

  const scrollViewMaxHeight = useMemo(() => {
    return containerHeight;
  }, [containerHeight]);

  return (
    <SFLayout
      showNavigation
      navigationOptions={{ title: '关于物鱼', showLeftIcon: true, leftIcon: 'back' }}
    >
      <ScrollView
        className="w-full"
        style={{ height: scrollViewMaxHeight }}
        scrollY
        enhanced
        showScrollbar={false}
        // @ts-ignore
        showsVerticalScrollIndicator={false}
      >
        <View className="box-border w-full px-16" style={{ paddingBottom: bottomSafeArea() }}>
          <View className="box-border flex flex-row items-center justify-center w-full py-12">
            <View className="flex flex-col items-center">
              <SFImage src={defaultAvatar} className="w-44 h-50" cdnWidth={44} />
            </View>
          </View>
          <Text className="text-14">
            物鱼奢品是一个专注于二手奢侈品交易的S2B2C平台，“多道鉴别查验工序”的平台品控，为供应商、商家和消费者提供便捷的购买/销售渠道和安全的交易环境。
          </Text>
          <View className="flex flex-col mt-36 text-14">
            <Text className="text-14">联系我们</Text>
            <Text className="text-14">公司：杭州物鱼网络科技有限公司</Text>
            <Text className="text-14">邮箱：xiaoyishuzishangyefuwuhao@seeease.com</Text>
            <Text className="text-14">电话：0571-85805537</Text>
            <Text className="text-14">地址：浙江省杭州市滨江区阿里中心4号楼1005 物鱼</Text>
          </View>
        </View>
      </ScrollView>
    </SFLayout>
  );
}
