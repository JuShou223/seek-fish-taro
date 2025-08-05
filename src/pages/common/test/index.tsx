import SFButton from '@/components/SFButton';
import SFLayout from '@/layouts';
import { View } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { useEffect, useState } from 'react';

export default function Test() {
  const [code, setCode] = useState('');

  useEffect(() => {
    Taro.login({
      success: res => {
        console.log('🚀 ~ res:', res);
        setCode(res.code);
      },
    });
  }, []);

  return (
    <SFLayout>
      <View className="flex flex-col items-center justify-center h-full">
        <View>{code}</View>
        <SFButton
          className="mt-20 w-200"
          type="black"
          width="none"
          onClick={() => {
            Taro.setClipboardData({
              data: code,
            });
          }}
        >
          复制
        </SFButton>
      </View>
    </SFLayout>
    // </View>
  );
}
