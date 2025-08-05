/*
 * @Author: bruce
 * @Date: 2024-09-08 20:21:34
 * @FilePath: /seek-fish-taro/src/pages/workspace/stock/index.tsx
 * @Description:
 */
import { ScrollView } from '@tarojs/components';
import SFLayout from '@/layouts';
import { useMemo, useState } from 'react';
import SFEmpty from '@/components/SFEmpty';
import SFSearch from '@/components/SFSearch';
import { useScrollViewHook } from '@/hooks/useScrollViewHook';
import TitleCountTabs from '@/pages/workspace/library/components/TitleCountTabs';
import StockDetailItem from './components/StockDetailItem';
import TipsModal from './components/TipsModal';
import { useStockDetailHook } from './hooks';

export default function StockDetail() {
  const { list, currentTab, onScrollToLower, handleTabChange, pageTabList, handleSearch } =
    useStockDetailHook({});
  const { containerHeight } = useScrollViewHook({ topHeight: 104, bottomHeight: 20 });
  const [tipsShow, setTipsShow] = useState<boolean>(false);

  return (
    <SFLayout
      showNavigation
      navigationOptions={{
        title: '库存明细',
        titleIcon: 'svg_tips',
        onTitleIconClick: () => {
          setTipsShow(true);
        },
        leftIcon: 'back',
        showLeftIcon: true,
        showBorderBottom: true,
      }}
    >
      <SFSearch
        className="mx-16 mt-12 h-36"
        onSearch={handleSearch}
        placeholder="商品标题/型号/商品编码/寄售码"
      />
      <TitleCountTabs
        tabs={pageTabList}
        initActive={0}
        onChange={handleTabChange}
        layout="between"
        className="gap-30 mt-4"
      />
      {list.length ? (
        <ScrollView
          className="w-full h-full"
          style={{ height: containerHeight }}
          scrollY
          enhanced
          showScrollbar={false}
          // @ts-ignore
          showsVerticalScrollIndicator={false}
          onScrollToLower={onScrollToLower}
        >
          {list.map((item, index) => (
            <StockDetailItem
              key={item.id}
              item={item}
              goodsType={pageTabList[currentTab].value as any}
            />
          ))}
        </ScrollView>
      ) : (
        <SFEmpty text="暂无商品" />
      )}
      <TipsModal
        show={tipsShow}
        onCancel={() => {
          setTipsShow(false);
        }}
      />
    </SFLayout>
  );
}
