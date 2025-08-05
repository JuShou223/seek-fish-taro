import React from 'react';
import { View } from '@tarojs/components';
import SubCategory from '@/pages/goods/category/components/SubCategory';
import AllBrandList from '@/pages/goods/category/components/AllBrandList';

const BrandList = ({ route }) => {
  return (
    <View style="height: 100%;background: #F9FAFB;" className="p-10 flex" style={{ flex: 1 }}>
      {/* <View className="p-10 h-full"> */}
      {route && route.key === '999' ? (
        <AllBrandList list={route.child} listHeight={route.brandListHeight} />
      ) : (
        <SubCategory category={route} />
      )}
      {/* </View> */}
      {/* <View className="w-full h-63" /> */}
      {/*{alphabet?.length > 0 && <SlideBar alphabet={alphabet} />}*/}
    </View>
  );
};

export default BrandList;
