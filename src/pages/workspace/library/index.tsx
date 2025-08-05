import SFButton from '@/components/SFButton';
import SFListView, { ListRenderItemInfo } from '@/components/SFListView';
import SFSearch from '@/components/SFSearch';
import SFLayout from '@/layouts';
import { ISaleGoodsItem } from '@/pages/sale/hook';
import SelectCreateTypePanel from '@/pages/workspace/components/SelectCreateTypePanel';
import WorkspaceTipsPanel from '@/pages/workspace/components/WorkspaceTipsPanel';
import LibraryGoodsItem from '@/pages/workspace/library/components/LibraryGoodsItem';
import TitleCountTabs from '@/pages/workspace/library/components/TitleCountTabs';
import PrintCodeEntry from '@/pages/workspace/components/PrintCodeEntry';
import { useLibraryHook } from '@/pages/workspace/library/hook';
import { isWeapp } from '@/utils/platform';
import classNames from 'classnames';
import React, { useCallback, useMemo, useState } from 'react';
import { useAccountStore } from '@/store/account';
import ShareGoodsPanel from '@/pages/workspace/components/ShareGoodsPanel';
import { useDidShow } from '@tarojs/taro';

const TABS = ['自有商品', '寄售商品', '受托商品'];

export default function Library() {
  const accountStore = useAccountStore();
  const [showTipsPanel, setShowTipsPanel] = useState(false);
  const [showAddPanel, setShowAddPanel] = useState(false);
  const [openShare, setOpenShare] = useState(false);
  const [shareSpuId, setShareSpuId] = useState('');

  const openSharePanel = (spuId: any) => {
    setShareSpuId(spuId);
    setTimeout(() => {
      setOpenShare(true);
    }, 200);
  };
  const closeShare = () => {
    setOpenShare(false);
  };

  useDidShow(() => {
    accountStore.loadAccountInfo();
  });

  const {
    list,
    currentTab,
    onScrollToLower,
    handleTabChange,
    handleSearch,
    onRefresh,
    refreshing,
    loaded,
    goodsCount,
  } = useLibraryHook();

  const tabList = useMemo(() => {
    return TABS.map((tab, index) => ({
      title: tab,
      count: goodsCount[index],
    }));
  }, [goodsCount]);

  const handleCreateGoods = () => {
    accountStore.checkAccountAndDoAction(valid => {
      if (valid) {
        setShowAddPanel(true);
      }
    });
  };

  const handleAddPanelClose = useCallback(() => {
    setShowAddPanel(false);
  }, []);

  const renderHeaderRight = () => {
    return (
      <SFButton
        type="black"
        size="small"
        plain
        width="none"
        className="w-36"
        onClick={handleCreateGoods}
      >
        创建
      </SFButton>
    );
  };

  const handleTipsPanelClose = useCallback(() => {
    setShowTipsPanel(false);
  }, []);
  const handleTipsPanelOpen = useCallback(() => {
    setShowTipsPanel(true);
  }, []);

  const renderItem = useCallback(
    ({ item, index }: ListRenderItemInfo<ISaleGoodsItem>) => {
      return (
        <LibraryGoodsItem
          key={item.id}
          item={item}
          goodsType={currentTab}
          openSharePanel={openSharePanel}
        />
      );
    },
    [currentTab],
  );

  return (
    <SFLayout
      navigationOptions={{
        title: '商品库',
        titleIcon: 'svg_tips',
        onTitleIconClick: handleTipsPanelOpen,
        leftIcon: 'back',
        showLeftIcon: true,
        showBorderBottom: true,
        rightChildren: renderHeaderRight(),
      }}
      showNavigation
    >
      <SFSearch className="mx-16 mt-12" onSearch={handleSearch} placeholder="商品标题/品牌" />
      <TitleCountTabs
        tabs={tabList}
        initActive={0}
        onChange={handleTabChange}
        className="mt-4 gap-30"
      />
      {currentTab === 1 && <PrintCodeEntry />}
      <SFListView
        list={list}
        renderItem={renderItem}
        onEndReached={onScrollToLower}
        onRefresh={onRefresh}
        topHeight={currentTab === 1 ? 144 : 104}
        refreshing={refreshing}
        loaded={loaded}
        emptyText="暂无商品"
      />
      <WorkspaceTipsPanel isOpened={showTipsPanel} onClose={handleTipsPanelClose} />
      <SelectCreateTypePanel isOpened={showAddPanel} onClose={handleAddPanelClose} />
      <ShareGoodsPanel spuId={shareSpuId} isOpened={openShare} onClose={closeShare} />
    </SFLayout>
  );
}
