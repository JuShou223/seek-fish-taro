import { View, Text } from '@tarojs/components';
import { useEffect } from 'react';
import AllBrandList from '@/pages/goods/category/components/AllBrandList';
import { useBrandStore } from '@/store/brand';
import { isWeapp } from '@/utils/platform';

const FilterBrand = ({ onBrandClick }) => {
  const { groupBrandList, loadData } = useBrandStore() as { groupBrandList: any[]; loadData: () => void };

  useEffect(() => {
    if (!groupBrandList || groupBrandList.length === 0) {
      loadData();
    }
  }, [groupBrandList, loadData]);
  return (
    <View className="bg-white flex flex-col z-999" style={{ height: isWeapp ? '90%' : '100%' }}>
      <View className="flex flex-row justify-between pb-10 px-8">
        <Text className="text-18 text-black font-bold">全部品牌</Text>
        <View className="flex flex-row">
          <View
            className="ml-16 font-normal text-white py-4 px-14 rounded-6 text-14 bg-BDBDBD"
            hoverStyle={{ opacity: 0.7 }}
            onClick={() => onBrandClick(null)}
          >
            取消
          </View>
          {/*<View*/}
          {/*  className="ml-16 font-normal text-white py-4 px-14 rounded-6 text-14 bg-1E40AF"*/}
          {/*  hoverStyle={{ opacity: 0.7 }}*/}
          {/*>*/}
          {/*  确认*/}
          {/*</View>*/}
        </View>
      </View>
      <View className="px-12" style={{ flex: 1, overflow: 'hidden' }}>
        <AllBrandList
          list={groupBrandList}
          listHeight={400}
          onBrandClick={item => {
            console.log('click');
            onBrandClick(item);
          }}
        />
      </View>
    </View>
  );
};

export default FilterBrand;
