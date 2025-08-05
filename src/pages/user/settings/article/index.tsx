/*
 * @Author: bruce
 * @Date: 2024-08-11 10:39:57
 * @FilePath: /seek-fish-taro/src/pages/user/settings/article/index.tsx
 * @Description: 文章统一页面，管理所有的纯文章页
 */
import { useState, useMemo, useEffect } from 'react';
import { View, Text, ScrollView } from '@tarojs/components';
import SFLayout from '@/layouts';
import Taro, { useRouter } from '@tarojs/taro';
import { useScrollViewHook } from '@/hooks/useScrollViewHook';
import { bottomSafeArea } from '@/utils/screen';
import { defList } from './const';

export default function SeekFishArticle() {
  const [article, setArticle] = useState<string>('');
  const [title, setTitle] = useState<string>('');

  const { containerHeight } = useScrollViewHook();
  const { params } = useRouter();

  const scrollViewMaxHeight = useMemo(() => {
    return containerHeight;
  }, [containerHeight]);

  useEffect(() => {
    const targetItem: any = defList.find(item => item.id === params.id);
    setArticle(targetItem?.data?.detail);
    setTitle(targetItem?.data?.title);
  }, []);

  return (
    <SFLayout showNavigation navigationOptions={{ title, showLeftIcon: true, leftIcon: 'back' }}>
      <ScrollView
        className="box-border w-full"
        style={{ height: scrollViewMaxHeight }}
        scrollY
        enhanced
        showScrollbar={false}
        // @ts-ignore
        showsVerticalScrollIndicator={false}
      >
        <View className="box-border w-full" style={{ paddingBottom: bottomSafeArea() }}>
          <Text className="text-16">{article}</Text>
        </View>
      </ScrollView>
    </SFLayout>
  );
}
