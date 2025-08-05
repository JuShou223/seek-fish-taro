import BrandListItem from '@/pages/goods/category/components/BrandListItem';
import SlideBar from '@/pages/goods/category/components/SlideBar';
import { IBrand, IBrandListItem } from '@/pages/goods/category/types';
import { ScrollView, View } from '@tarojs/components';
import Taro from '@tarojs/taro';
import React, { useCallback, useMemo, useRef, useState } from 'react';
import { isWeapp } from '@/utils/platform';
import { useAppStore } from '@/store/app';

interface IAllBrandListProps {
  list: IBrandListItem[];
  listHeight: number;
  onBrandClick?: (brand: IBrand) => void;
}

const AllBrandList: React.FC<IAllBrandListProps> = ({ list, listHeight, onBrandClick }) => {
  const [scrollTop, setScrollTop] = useState(0);

  const { containerHeight } = useAppStore(state => ({
    containerHeight: state.getContainerHeight(),
  }));
  // console.log(containerHeight)

  const scrollViewTop = useRef(0);
  const letterPos = useRef<{ [key: string]: { y: number; height: number } }>({});
  const alphabet = useMemo(() => {
    return list.map(item => item.name);
  }, [list]);

  const renderBrandItem = (brand: IBrand) => {
    return (
      <BrandListItem
        key={brand.id}
        brand={brand}
        {...(onBrandClick ? { onClick: onBrandClick } : {})}
      />
    );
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
        <ScrollView enhanced scrollY scrollTop={scrollTop} style={{ height: isWeapp ? '100%' : 400 }}>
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

export default React.memo(AllBrandList);
