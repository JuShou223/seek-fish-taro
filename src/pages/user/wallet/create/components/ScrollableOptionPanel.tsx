import Divider from '@/components/base/Divider';
import FloatLayout from '@/components/base/FloatLayout';
import { hoverWhite } from '@/style/tools';
import { View, Text, Image, ScrollView, Input, Picker } from '@tarojs/components';
import React, { ReactNode } from 'react';

interface IProps {
  show: boolean;
  height?: number;
  onCancel: () => void;
  title: string | ReactNode;
  list: string[];
  onConfirm: (value: string, index: number) => void;
}
const PanelHeight = 560;

const ScrollableOptionPanel: React.FC<IProps> = ({
  show,
  onCancel,
  title,
  list,
  onConfirm,
  height,
}) => {
  return (
    <FloatLayout
      isOpened={show}
      onClose={onCancel}
      height={height || PanelHeight}
      showCloseIcon={false}
      panelStyle={{ backgroundColor: 'transparent !important' }}
    >
      <View className="flex flex-col w-screen">
        <View className="w-full h-48 bg-white rounded-t-8 flex flex-row items-center justify-center">
          <Text className="text-16 text-black font-semibold">{title}</Text>
        </View>
        <Divider />
        <ScrollView
          scrollY
          style={{ height: (height || PanelHeight) - 48 - 60 - 32 }}
          className="bg-white box-border px-16"
          showScrollbar
        >
          {list.map((item, index) => [
            <View
              key={index}
              className="w-full h-40 bg-white flex flex-row items-center justify-center"
              {...hoverWhite}
              onClick={() => onConfirm(item, index)}
            >
              <Text>{item}</Text>
            </View>,
            <Divider key={'divider_' + index} />,
          ])}
        </ScrollView>
        <Divider />
        <View
          className="bg-white w-full h-60 flex flex-row justify-center items-center"
          {...hoverWhite}
          onClick={onCancel}
        >
          <Text className="text-20 text-001833 ">取消</Text>
        </View>
        <Divider />
        <View className="w-full h-32 bg-white" />
      </View>
    </FloatLayout>
  );
};

export default React.memo(ScrollableOptionPanel);
