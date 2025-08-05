/*
 * @Date: 2025-07-30 21:04:18
 * @LastEditors: 徐一鸣
 * @LastEditTime: 2025-08-03 20:16:48
 * @Description:
 */
import React from 'react';
import { View, Text, ScrollView } from '@tarojs/components';
import SvgImage from '@/components/base/SvgImage';
import Taro from '@tarojs/taro';
import { isWeapp, isRN } from '@/utils/platform';

interface SpecsModalProps {
  isOpen: boolean;
  onClose: () => void;
  specs: {
    basicInfo: Array<{ name: string; value: string }>;
    movementInfo: Array<{ name: string; value: string }>;
    appearanceSpecs: Array<{ name: string; value: string }>;
    materialSpecs: Array<{ name: string; value: string }>;
    appearanceDetails: Array<{ name: string; value: string }>;
    sizeWeight: Array<{ name: string; value: string }>;
    packagingInfo: Array<{ name: string; value: string }>;
  };
  onCollect?: () => void;
  onShare?: () => void;
  onBuy?: () => void;
}

const SpecsModal: React.FC<SpecsModalProps> = ({
  isOpen,
  onClose,
  specs,
  onCollect,
  onShare,
  onBuy,
}) => {
  if (!isOpen) return null;

  const renderSpecSection = (title: string, items: Array<{ name: string; value: string }>) => (
    <View className="mb-24">
      <View className="text-14 font-medium text-6B7280 mb-8">{title}</View>
      <View className="bg-F9FAFB p-12 rounded-12">
        {items.map((item, index) => (
          <View key={index} className="flex flex-row justify-between items-center py-8">
            <Text className="text-14 text-4B5563">{item.name}</Text>
            <Text className="text-14 text-gray-800 text-right grow ml-16">{item.value}</Text>
          </View>
        ))}
      </View>
    </View>
  );

  const { windowHeight } = Taro.getSystemInfoSync();
  const HEADER_HEIGHT = 56; // 头部区域的真实高度
  const MODAL_MAX_HEIGHT = windowHeight * 0.8;
  const SCROLL_HEIGHT = MODAL_MAX_HEIGHT - HEADER_HEIGHT;
  // 样式单位转换
  const unit = (value: number) => {
    if (isRN) return value;
    if (isWeapp) return `${value}px`; // 或者 `${value}rpx`，看你的设计稿
    return value;
  };
  // 导出样式值
  const modalMaxHeightStyle = unit(MODAL_MAX_HEIGHT);
  const scrollHeightStyle = unit(SCROLL_HEIGHT);
  const headerHeightStyle = unit(HEADER_HEIGHT);

  return (
    <View className="pb-0 fixed inset-0 z-50 flex items-end justify-center bg-black-50 h-screen">
      <View
        style={{ height: modalMaxHeightStyle }}
        className="pb-0 fixed bottom-0 bg-white rounded-t-16 w-full max-h-90vh flex flex-col overflow-hidden"
      >
        {/* 头部 */}
        <View
          style={{ height: headerHeightStyle }}
          className="flex flex-row justify-between items-center px-16 border-b border-solid border-gray-200"
        >
          <Text className="text-18 font-semibold text-black">规格参数</Text>
          <View className="w-24 h-24 flex items-center justify-center" onClick={onClose}>
            <SvgImage name="svg_close" className="w-16 h-16" />
          </View>
        </View>

        {/* 内容区域 */}
        <ScrollView scrollY className="grow" style={{ height: scrollHeightStyle }}>
          <View className="px-16 py-16">
            {/* 基本信息 */}
            {specs.basicInfo.length > 0 && renderSpecSection('基本信息', specs.basicInfo)}

            {/* 机芯信息 */}
            {specs.movementInfo.length > 0 && renderSpecSection('机芯信息', specs.movementInfo)}

            {/* 外观规格 */}
            {specs.appearanceSpecs.length > 0 &&
              renderSpecSection('外观规格', specs.appearanceSpecs)}

            {/* 材质规格 */}
            {specs.materialSpecs.length > 0 && renderSpecSection('材质规格', specs.materialSpecs)}

            {/* 外观细节 */}
            {specs.appearanceDetails.length > 0 &&
              renderSpecSection('外观细节', specs.appearanceDetails)}

            {/* 尺寸重量 */}
            {specs.sizeWeight.length > 0 && renderSpecSection('尺寸重量', specs.sizeWeight)}

            {/* 包装信息 */}
            {specs.packagingInfo.length > 0 && renderSpecSection('包装信息', specs.packagingInfo)}
          </View>
        </ScrollView>
      </View>
    </View>
  );
};

export default SpecsModal;
