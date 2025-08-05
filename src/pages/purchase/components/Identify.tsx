import { View, Image, Button, ScrollView } from '@tarojs/components';
import SFButton from '@/components/SFButton';
import { isWeapp } from '@/utils/platform';

export default function Identify() {
  return (
    <View className="flex flex-col px-16" style={{ height: '100%', overflow: 'hidden' }}>
      <ScrollView scrollY style={{ flex: 1, height: isWeapp ? '80%' : 'auto' }}>
        <View className="flex flex-row justify-center w-full py-30">
          <Image
            className="w-216 h-119"
            src="https://static-test.wuyushepin.com/test/io-service/admin/1751293889947-%E5%88%87%E5%9B%BE%209.png"
            mode="aspectFit"
          />
        </View>
        <View className="bg-EFF6FF p-16 rounded-12 mb-12">
          <View className="text-1E40AF text-18 font-bold">专业鉴定团队</View>
          <View className="text-14 text-4B5563 mt-4">
            我们拥有超过15年经验的奢侈品鉴定专家团队，确保每件商品的真实性。从LV、Chanel到Rolex，我们的专家都经过严格认证。
          </View>
        </View>
        <View className="bg-EFF6FF p-16 rounded-12 mb-12">
          <View className="text-1E40AF text-18 font-bold">双重鉴定流程</View>
          <View className="text-14 text-4B5563 mt-4">
            所有商品经过双重鉴定流程：首先由专业鉴定师进行实物鉴定，随后通过AI智能系统进行数据比对，确保鉴定结果的准确性。
          </View>
        </View>
        <View className="bg-EFF6FF p-16 rounded-12">
          <View className="text-1E40AF text-18 font-bold">赔付保障</View>
          <View className="text-14 text-4B5563 mt-4">
            如果您购买的商品经权威机构认定为假货，我们将按商品价格的3倍进行赔付，最高赔付金额可达100万元。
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
