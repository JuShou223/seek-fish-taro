import SFImage from '@/components/SFImage';
import { IBrand } from '@/pages/goods/category/types';
import { hoverWhite } from '@/style/tools';
import { navigateTo } from '@/utils/router';
import { View } from '@tarojs/components';
import React from 'react';

interface IBrandListItemProps {
  brand: IBrand;
  onClick?: (brand: IBrand) => void;
}

// const BrandListItem: React.FC<IBrandListItemProps> = ({ brand, onClick }) => {
//   return (
//     <View
//       key={brand.id}
//       className="flex flex-col items-center tap py-10 px-10 bg-white mr-10 mb-12 rounded-6"
//       onClick={() => {
//         if (onClick) {
//           onClick(brand);
//         } else {
//           navigateTo({ url: `/pages/goods/brand/index?brandId=${brand.id}` });
//         }
//       }}
//       {...hoverWhite}
//       style={{
//         shadowColor: '#000',
//         shadowOffset: { width: 0, height: 2 },
//         shadowOpacity: 0.1,
//         shadowRadius: 4,
//         elevation: 3,
//       }}
//     >
//       <SFImage className="h-32 w-80" src={brand.brandLogo} cdnWidth={80} mode="aspectFit" />
//       <View className="font-medium text-2C2A2D text-14 mt-10 text-center w-80">
//         {brand.brandName}
//       </View>
//     </View>
//   );
// };

const BrandListItem: React.FC<IBrandListItemProps> = ({ brand, onClick }) => {
  return (
    <View
      key={brand.id}
      className="flex flex-row items-center h-40 tap"
      // className="flex  items-center tap py-10 px-10 bg-white mr-10 mb-12 rounded-6"
      onClick={() => {
        if (onClick) {
          onClick(brand);
        } else {
          navigateTo({ url: `/pages/goods/brand/index?brandId=${brand.id}` });
        }
      }}
      {...hoverWhite}
    >
      <SFImage className="h-32 w-80 bg-white" src={brand.brandLogo} cdnWidth={80} mode="aspectFit" />
      <View className="ml-12 font-medium text-2C2A2D text-14">{brand.brandName}</View>
    </View>
  );
};

export default React.memo(BrandListItem);
