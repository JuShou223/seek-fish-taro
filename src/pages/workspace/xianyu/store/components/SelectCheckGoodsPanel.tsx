import FloatLayout from '@/components/base/FloatLayout';
import SvgImage from '@/components/base/SvgImage';
import { hoverOpacity } from '@/style/tools';
import { isIOS, isRN } from '@/utils/platform';
import { navigateTo, navigateWithParams } from '@/utils/router';
import classNames from 'classnames';
import { type ITouchEvent, Text, View } from '@tarojs/components';
import SFSearch from '@/components/SFSearch';
import { useSelectCheckGoodsPanelHook } from '@/pages/workspace/xianyu/store/components/SelectCheckGoodsPanelHook';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import TitleCountTabs from '@/pages/workspace/library/components/TitleCountTabs';
import SFListView, { ListRenderItemInfo } from '@/components/SFListView';
import { ISaleGoodsItem } from '@/pages/sale/hook';
import CheckGoodsItem from '@/pages/workspace/xianyu/store/components/CheckGoodsItem';
import { bottomSafeArea, px2pix } from '@/utils/screen';
import { useAppStore } from '@/store';
import Taro from '@tarojs/taro';

interface IProps {
  isOpened: boolean;
  onClose: () => void;
}

const TABS = ['自有商品', '受托商品'];

const SelectCreateTypePanel: React.FC<IProps> = ({ isOpened, onClose }) => {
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
  } = useSelectCheckGoodsPanelHook();

  const [checkGoodsId, setCheckGoodsId] = useState(0);

  useEffect(() => {
    if (isOpened) {
      onRefresh();
      setCheckGoodsId(0);
    }
  }, [isOpened]);

  const checkGoodsItem = useCallback((id: number) => {
    setCheckGoodsId(id);
  }, []);

  const renderItem = useCallback(
    ({ item, index }: ListRenderItemInfo<ISaleGoodsItem>) => {
      return (
        <CheckGoodsItem
          key={item.id}
          item={item}
          goodsType={currentTab}
          checkId={checkGoodsId}
          checkGoodsItem={checkGoodsItem}
        />
      );
    },
    [currentTab, checkGoodsId],
  );

  const tabList = useMemo(() => {
    return TABS.map((tab, index) => ({
      title: tab,
      count: goodsCount[index],
    }));
  }, [goodsCount]);

  const checkSubmit = () => {
    if (!checkGoodsId) return;
    onClose();
    setTimeout(() => {
      navigateWithParams('/pages/workspace/xianyu/edit/index', {
        id: checkGoodsId,
        type: 'add',
      });
    }, 400);
  };

  const floatLayoutHeight = useMemo(() => {
    if (isRN) {
      return Taro.getSystemInfoSync().windowHeight - 150;
    } else {
      const windowHeight = Taro.getSystemInfoSync().windowHeight;
      return windowHeight - px2pix(150, 1);
    }
  }, []);

  const goodsListHeight = useMemo(() => {
    if (isRN) {
      return 270;
    } else {
      return px2pix(270, 1);
    }
  }, []);

  return (
    <FloatLayout
      isOpened={isOpened}
      onClose={onClose}
      showCloseIcon
      height={floatLayoutHeight}
      panelStyle={{ borderTopLeftRadius: 4, borderTopRightRadius: 4 }}
    >
      <View className="box-border flex flex-col w-full px-4 py-16">
        <View className="flex flex-col items-center">
          <Text className="font-medium text-black text-16">选择商品</Text>
        </View>
        <SFSearch className="mx-16 mt-12" onSearch={handleSearch} placeholder="商品标题/品牌" />
        <TitleCountTabs
          tabs={tabList}
          initActive={0}
          layout="start"
          onChange={handleTabChange}
          className="px-16 mt-4"
        />
        <SFListView
          list={list}
          renderItem={renderItem}
          onEndReached={onScrollToLower}
          onRefresh={onRefresh}
          topHeight={goodsListHeight}
          refreshing={refreshing}
          loaded={loaded}
          emptyText="暂无商品"
        />
        <View
          className={classNames('w-full h-36 mt-10 flex items-center justify-center rounded-4', {
            'bg-2C2A2D': checkGoodsId,
            'bg-BDBDBD': !checkGoodsId,
          })}
          onClick={checkSubmit}
        >
          <Text className="text-white text-16">确定</Text>
        </View>
      </View>
    </FloatLayout>
  );
};

export default React.memo(SelectCreateTypePanel);
