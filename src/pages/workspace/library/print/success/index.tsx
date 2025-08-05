/*
 * @Author: bruce
 * @Date: 2025-01-20 21:12:24
 * @FilePath: /seek-fish-taro/src/pages/workspace/library/print/success/index.tsx
 * @Description:
 */
import SvgImage from '@/components/base/SvgImage';
import { useScrollViewHook } from '@/hooks/useScrollViewHook';
import SFLayout from '@/layouts';
import { View, Text } from '@tarojs/components';
import Taro, { useRouter } from '@tarojs/taro';
import { useCallback, useEffect, useMemo, useState } from 'react';

interface IInfo {
  url: string;
}

export default function PrintSuccss() {
  const [info, setInfo] = useState<null | IInfo>(null);

  const { params } = useRouter();

  const { containerHeight } = useScrollViewHook({ bottomHeight: 84 });

  useEffect(() => {
    if (params.fielUrl) {
      setInfo({ ...info, url: decodeURIComponent(params.fielUrl) });
    }
  }, []);

  const isFinished = useMemo(() => {
    return info;
  }, [info]);

  const copyUrl = useCallback((str: string) => {
    if (!str) return;
    Taro.setClipboardData({
      data: str, //要被复制的内容
      success: () => {
        //复制成功的回调函数
      },
    });
  }, []);

  return (
    <SFLayout
      navigationOptions={{
        title: '打印寄售码',
        leftIcon: 'back',
        showLeftIcon: true,
        showBorderBottom: true,
      }}
      showNavigation
    >
      <View className="box-border w-full h-screen pl-16 pr-16 bg-white">
        <View
          className="flex flex-col items-center justify-center w-full"
          style={{ height: containerHeight }}
        >
          <SvgImage name="svg_success_print" className="w-100 h-100" />
          <View className="mt-56">
            <Text className="font-medium text-2C2A2D text-18">文件生成完成</Text>
          </View>
          {isFinished && info && (
            <View className="mt-34">
              <Text>
                <Text className="mr-4 text-2C2A2D text-14" style={{ wordBreak: 'break-all' }}>
                  请访问 {info.url}
                </Text>
                <Text
                  className="text-007AFF text-14"
                  onClick={() => {
                    copyUrl(info.url);
                  }}
                >
                  复制
                </Text>
              </Text>
              <View className="w-full mt-8">
                <Text className="text-2C2A2D text-14">
                  请复制链接后，在PC端浏览器打印文件，并跟随包裹寄给受托方
                </Text>
              </View>
            </View>
          )}
        </View>
        {isFinished && info && (
          <View
            className="flex flex-row items-center w-full h-84"
            onClick={() => {
              copyUrl(info.url);
            }}
          >
            <View className="flex flex-row items-center justify-center w-343 h-38 rounded-4 bg-2C2A2D">
              <Text className="font-medium text-white text-16">复制链接</Text>
            </View>
          </View>
        )}
      </View>
    </SFLayout>
  );
}
