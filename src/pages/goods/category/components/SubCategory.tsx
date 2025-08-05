// import SFImage from '@/components/SFImage';
// import { type IBrandResponse, ICategoryTree } from '@/pages/goods/category/types';
// import { isWeapp } from '@/utils/platform';
// import { navigateTo } from '@/utils/router';
// import { ScrollView, View, Text } from '@tarojs/components';
// import classNames from 'classnames';
// import React, { useMemo, useState, useEffect } from 'react';
// import request from '@/utils/request';

// interface ISubCategoryProps {
//   title?: string;
//   category: ICategoryTree;
// }

// const SubCategory: React.FC<ISubCategoryProps> = ({ category }) => {
//   const [subCategories, setSubCategories] = useState<ICategoryTree[]>([]);
//   const [loading, setLoading] = useState(false);

//   const fetchSubCategories = async () => {
//     if (!category?.key || category?.key == 'first') return;

//     setLoading(true);
//     try {
//       const { err, res } = await request.post<ICategoryTree[]>(
//         `goods-service/goodsBrand/queryAllBrand`,
//         {
//           categoryId: category?.key,
//         },
//       );
//       console.log('fff0', category?.key);
//       if (res) {
//         setSubCategories(res);
//       }
//     } catch (error) {
//       console.error('获取子分类失败:', error);
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     fetchSubCategories();
//   }, [category?.key]);

//   const innerList = useMemo(() => {
//     return subCategories;
//   }, [subCategories]);
//   if (!category) return null;

//   return [
//     // <Text key="category-title" className="font-medium text-black mb-7 text-16">
//     //   {category.categoryName}分类
//     // </Text>,
//     <ScrollView scrollY>
//       <View className={classNames("flex flex-row flex-wrap justify-start", isWeapp ? '' : 'pb-50 ml-2 mt-2')}>
//         {innerList.map((item, index) => (
//           <View
//             onClick={() =>
//               navigateTo({
//                 url: `/pages/goods/list/index?categoryId=${item.id}&title=${item.categoryName}`,
//               })
//             }
//             className={classNames(
//               'flex flex-col items-center mb-14 tap bg-white rounded-5 overflow-hidden',
//               {
//                 'mr-8': (index + 1) % 4 > 0,
//                 'w-82': isWeapp,
//                 'w-80': !isWeapp,
//                 'h-120': isWeapp,
//               },
//             )}
//             key={item.id}
//             hoverStyle={{ opacity: 0.7 }}
//             style={{
//               shadowColor: '#000',
//               shadowOffset: { width: 0, height: 2 },
//               shadowOpacity: 0.1,
//               shadowRadius: 4,
//               elevation: 3,
//             }}
//           >
//             <SFImage
//               src={item.brandLogoUrl}
//               className="w-82 h-82"
//               cdnWidth={82}
//               cdnHeight={82}
//               mode="aspectFill"
//             />
//             <View className="mt-8 text-2C2A2D text-12 py-4">{item.brandName}</View>
//           </View>
//         ))}
//       </View>
//     </ScrollView>,
//   ];
// };

// export default React.memo(SubCategory);

import BrandListItem from '@/pages/goods/category/components/BrandListItem';
import SlideBar from '@/pages/goods/category/components/SlideBar';
import { IBrand, IBrandListItem, ICategoryTree } from '@/pages/goods/category/types';
import { ScrollView, View } from '@tarojs/components';
import Taro from '@tarojs/taro';
import React, { useCallback, useMemo, useRef, useState, useEffect } from 'react';
import { isWeapp } from '@/utils/platform';
import request from '@/utils/request';

interface IAllBrandListProps {
  category: ICategoryTree;
}

const SubCategory: React.FC<IAllBrandListProps> = ({ category }) => {
  const [scrollTop, setScrollTop] = useState(0);
  const [list, setList] = useState<IBrandListItem[]>([]);

  const fetchSubCategories = async () => {
    if (!category?.key || category?.key == 'first') return;

    Taro.showLoading();
    try {
      const { err, res } = await request.get<IBrandResponse>(
        `goods-service/goodsBrand/queryAllBrandList?categoryId=${category?.key}`,
      );
      if (res) {
        console.log('🚀 ~ initBrandList ~ res groupBrandList:', res.groupBrandList);
        // 当前是品牌
        setList(res.groupBrandList || []);
      }
    } catch (error) {
      console.error('获取子分类失败:', error);
    } finally {
    }
    Taro.hideLoading();
  };

  useEffect(() => {
    fetchSubCategories();
  }, [category?.key]);

  const scrollViewTop = useRef(0);
  const letterPos = useRef<{ [key: string]: { y: number; height: number } }>({});
  const alphabet = useMemo(() => {
    return list.map(item => item.name);
  }, [list]);

  const renderBrandItem = (brand: IBrand) => {
    return <BrandListItem key={brand.id} brand={brand} />;
  };

  const onLetterChange = useCallback(letter => {
    const y = letterPos.current[letter]?.y;
    if (y > 0) {
      setScrollTop(y - scrollViewTop.current);
    }
  }, []);

  return (
    <View className="flex flex-row justify-between grow shrink pr-6">
      <View className="flex flex-col grow">
        <ScrollView
          enhanced
          scrollY
          scrollTop={scrollTop}
          style={{ height: isWeapp ? '100%' : 400 }}
        >
          <View className="px-4 pt-4">
            {list.map(({ name, hotBrandList }) => {
              return [
                <View
                  id={'brand-index-' + name}
                  key={'brand-index-' + name}
                  ref={_ref => {
                    if (letterPos.current[name]) return;
                    setTimeout(() => {
                      if (process.env.TARO_ENV === 'weapp') {
                        const query = Taro.createSelectorQuery();
                        query.select('#brand-index-' + name).boundingClientRect((res: any) => {
                          if (name === 'A') {
                            scrollViewTop.current = res.top;
                          }
                          letterPos.current[name] = { y: res.top, height: res.height };
                        });
                        query.exec();
                      } else {
                        _ref?.measureInWindow((_, y, width, height) => {
                          if (name === 'A') {
                            scrollViewTop.current = y;
                          }
                          letterPos.current[name] = { y, height };
                        });
                      }
                    }, 300);
                  }}
                />,
                ...hotBrandList?.map(renderBrandItem),
              ];
            })}
          </View>
          {isWeapp ? (
            <View key="brand-list-bottom" className="h-10" />
          ) : (
            <View key="brand-list-bottom" className="h-60" />
          )}
        </ScrollView>
      </View>
      {alphabet?.length > 0 && <SlideBar onChange={onLetterChange} alphabet={alphabet} />}
    </View>
  );
};

export default React.memo(SubCategory);
