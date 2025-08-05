import FloatLayout from '@/components/base/FloatLayout';
import SvgIcon from '@/components/base/SvgIcon';
import { IGoodsDetail } from '@/pages/goods/detail/hook';
import { IGlobalComponent } from '@/types/global';
import { View, Text } from '@tarojs/components';
import React from 'react';
import { hoverOpacity } from '@/style/tools';

interface ISharePanelProps extends IGlobalComponent {
  isOpened: boolean;
  onClose: () => void;
  onShare: (type: string) => void;
}

const SharePanel: React.FC<ISharePanelProps> = ({ isOpened, onClose, onShare }) => {
  return (
    <FloatLayout isOpened={isOpened} onClose={onClose} height={240} showCloseIcon={false}>
      <View className="w-full flex flex-col items-center box-border pt-16 pb-39">
        <Text className="text-16 text-2C2A2D font-semibold">分享到</Text>
        <View className="flex flex-row items-center w-full mt-21 px-16 box-border">
          <View
            className="flex flex-col items-center"
            {...hoverOpacity}
            onClick={() => onShare('wechat')}
          >
            <SvgIcon icon="svg_share_wechat" iconClass="w-40 h-40" />
            <Text className="text-12 text-2C2A2D mt-6">分享到微信</Text>
          </View>
        </View>
      </View>
    </FloatLayout>
  );
};

export default React.memo(SharePanel);
