import { View, Image, Button, ScrollView } from '@tarojs/components';
import SFButton from '@/components/SFButton';
import { isWeapp } from '@/utils/platform';

export default function Maintain() {
  return (
    <View className="flex flex-col px-16" style={{ height: '100%', overflow: 'hidden' }}>
      <ScrollView scrollY style={{ flex: 1, height: isWeapp ? '80%' : 'auto' }}>
        <View className="flex flex-row justify-center w-full">
          <Image
            className="w-full"
            src="https://static-test.wuyushepin.com/test/io-service/admin/1751295519657-%E5%88%87%E5%9B%BE%2010.png"
            mode="aspectFit"
          />
        </View>
        <View className="bg-F9FAFB p-16 rounded-12 mb-12">
          <View className="text-black text-18 font-bold">专业团队</View>
          <View className="text-14 text-4B5563 mt-4">
            我们拥有超过 15 年经验的资深技师团队，为您的奢侈品提供专业的保养服务。
          </View>
        </View>
        <View className="bg-F9FAFB p-16 rounded-12 mb-12">
          <View className="text-black text-18 font-bold">服务内容</View>
          <View className="text-14 text-4B5563 mt-8">• 表壳抛光</View>
          <View className="text-14 text-4B5563 mt-8">• 表带抛光及调节</View>
          <View className="text-14 text-4B5563 mt-8">• 防水性能检测</View>
          <View className="text-14 text-4B5563 mt-8">• 机芯保养</View>
          <View className="text-14 text-4B5563 mt-8">• 皮具护理</View>
        </View>
        <View className="bg-F9FAFB p-16 rounded-12">
          <View className="text-black text-18 font-bold">品质保证</View>
          <View className="text-14 text-4B5563 mt-4">
            所有服务均提供质保，确保您的奢侈品焕然一新。
          </View>
        </View>
      </ScrollView>
      <View className="h-20"></View>
      <SFButton type="primary" width="none">
        联系我们
      </SFButton>
      <View className="h-40"></View>
    </View>
  );
}
