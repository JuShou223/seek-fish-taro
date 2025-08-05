/*
 * @Author: bruce
 * @Date: 2025-01-11 15:11:40
 * @FilePath: /seek-fish-taro/src/pages/order/deliver/components/AddressItem.tsx
 * @Description:
 */
import Taro from '@tarojs/taro';
import { View, Text } from '@tarojs/components';
import SvgImage from '@/components/base/SvgImage';
import { IOrderListItem } from '../../types';

const AddressItem: React.FC<{
  item: Partial<IOrderListItem>;
  showCopy?: boolean;
  title: string;
  desc: string;
  gotoPage?: any;
}> = ({ item, title, desc, showCopy = false, gotoPage }) => {
  const copyText = () => {
    Taro.setClipboardData({
      data: `${item.shippingName} ${item.shippingPhone}\n${item.shippingAddress}`, //要被复制的内容
      success: () => {
        //复制成功的回调函数
      },
    });
  };
  return (
    <View
      className="box-border w-full px-8 py-12 mt-12 bg-white rounded-4"
      onClick={() => gotoPage()}
    >
      <View className="flex flex-row items-center">
        <Text className="font-semibold text-000 text-14">{title}</Text>
        {showCopy && (
          <View
            className="w-12 h-12 ml-6 flex flex-row items-center justify-center"
            onClick={(e: any) => {
              e.stopPropagation?.();
              copyText();
            }}
          >
            <SvgImage name="color_enable_svg_copy" className="w-12 h-12" color="#6A6A6A" />
          </View>
        )}
      </View>
      {desc && (
        <View className="flex flex-row items-center w-full mt-6 mb-12">
          <Text className="text-6A6A6A text-10">{desc}</Text>
        </View>
      )}
      {!item.shippingAddress && (
        <View className="flex flex-row items-center justify-between w-full h-48 border-b-1px border-F3F5F7">
          <View className="w-50">
            <Text className="text-BDBDBD text-14">请选择</Text>
          </View>
          <SvgImage name="svg_right-arrow" className="h-12 w-7" />
        </View>
      )}
      {item.shippingAddress && (
        <View>
          <View className="flex flex-row items-center w-full mt-12 font-medium text-2C2A2D text-12">
            <Text className="mr-12">{item.shippingName}</Text>
            <Text>{item.shippingPhone}</Text>
          </View>
          <View className="mt-12 font-medium text-2C2A2D text-12">{item.shippingAddress}</View>
        </View>
      )}
    </View>
  );
};

export default AddressItem;
