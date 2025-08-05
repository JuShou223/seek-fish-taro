import FloatLayout from '@/components/base/FloatLayout';
import { Image, View } from '@tarojs/components';
import React from 'react';

interface IProps {
  isOpened: boolean;
  onClose: () => void;
}

const ViewExample: React.FC<IProps> = ({ isOpened, onClose }) => {
  return (
    <FloatLayout
      isOpened={isOpened}
      onClose={onClose}
      showCloseIcon
      height={540}
      panelStyle={{ borderTopLeftRadius: 4, borderTopRightRadius: 4 }}
    >
      <View className="box-border flex flex-col items-center w-full p-16">
        <View className="font-medium text-black text-16">查看示例</View>
        <View className="w-375 mt-20">
          <Image
            className="w-full"
            mode="widthFix"
            src="https://static.wuyushepin.com/static/img/0121-bsAhTs.png"
          />
        </View>
      </View>
    </FloatLayout>
  );
};

export default React.memo(ViewExample);
