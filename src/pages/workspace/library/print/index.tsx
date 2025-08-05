import SvgImage from '@/components/base/SvgImage';
import SFButton from '@/components/SFButton';
import SFListView, { ListRenderItemInfo } from '@/components/SFListView';
import SFSearch from '@/components/SFSearch';
import SFLayout from '@/layouts';
import LibraryGoodsItem from '@/pages/workspace/library/components/LibraryGoodsItem';
import { usePrintHook } from '@/pages/workspace/library/print/hook';
import { View, Text } from '@tarojs/components';
import { useCallback, useMemo, useState } from 'react';
import Checkbox from '@/components/base/Checkbox';
import { navigateTo } from '@/utils/router';
import request from '@/utils/request';
import Taro from '@tarojs/taro';
import FilterPopup from './components/FilterPopup';

export default function Print() {
  const [showTipsPanel, setShowTipsPanel] = useState(false);

  const {
    list,
    currentTab,
    onScrollToLower,
    handleSearch,
    onRefresh,
    onChangeGoodsItem,
    refreshing,
    loaded,
    showBottomBtn,
    allChecked,
    checkedTotal,
    onCheckedAll,
    onConfirmFilter,
  } = usePrintHook();

  const renderItem = useCallback(
    ({ item, index }: ListRenderItemInfo<any>) => {
      return (
        <LibraryGoodsItem
          key={item.id}
          item={item}
          goodsType={currentTab}
          showChecked
          onChangeGoodsItem={val => onChangeGoodsItem(item, index)}
        />
      );
    },
    [currentTab, list],
  );

  const renderFilterOption = () => {
    return (
      <View
        className="box-border flex flex-row items-center justify-end w-full h-40 pl-16 pr-16 border-b-1px"
        onClick={() => {
          setShowTipsPanel(true);
        }}
      >
        <Text className="mr-4 text-6A6A6A text-14">筛选</Text>
        <SvgImage name="svg_filter_icon" className="w-19 h-19" />
      </View>
    );
  };

  const viewSuccessPage = useCallback(async () => {
    Taro.showLoading();
    let idList = list
      .map(item => {
        if (item.checked) {
          return item.id;
        }
      })
      .filter(item => item);
    const { res, err } = await request.post(
      'goods-service/goodsSpu/generateConsignmentFile',
      idList,
    );
    Taro.hideLoading();
    if (!err) {
      navigateTo({
        url: `/pages/workspace/library/print/success/index?fielUrl=${encodeURIComponent(res)}`,
      });
    }
  }, [list]);

  const handleClosePopup = useCallback(() => {
    setShowTipsPanel(false);
  }, []);

  const renderBottomBtn = () => {
    return (
      <View className="box-border flex flex-row items-center justify-between w-full pl-12 pr-12 h-84 bg-FAFAFA">
        <View className="flex flex-row items-center">
          <Checkbox
            className="w-20 h-20 mr-4"
            type="default"
            initIsChecked={false}
            checked={allChecked}
            onChange={() => {
              onCheckedAll();
            }}
          ></Checkbox>
          <Text className="font-medium text-2C2A2D text-14">全选</Text>
        </View>
        <View className="flex flex-row items-center">
          <Text className="font-medium text-2C2A2D text-14">已选择</Text>
          <Text className="font-medium text-2C2A2D text-14">{checkedTotal}</Text>
        </View>
        <View
          className="flex flex-row items-center justify-center w-80 rounded-4 bg-2C2A2D h-41"
          onClick={() => viewSuccessPage()}
        >
          <Text className="font-medium text-white text-12">生成文件</Text>
        </View>
      </View>
    );
  };

  return (
    <SFLayout
      navigationOptions={{
        title: '打印寄售码',
        leftIcon: 'back',
        showLeftIcon: true,
        showBorderBottom: true,
      }}
      showNavigation
      bgClass="bg-FAFAFA"
    >
      <View className="w-full bg-white">
        <SFSearch className="mx-16 mt-12 " onSearch={handleSearch} placeholder="商品标题/品牌" />
        {renderFilterOption()}
      </View>
      <SFListView
        list={list}
        renderItem={renderItem}
        onEndReached={onScrollToLower}
        onRefresh={onRefresh}
        topHeight={104}
        bottomHeight={showBottomBtn ? 84 : 0}
        refreshing={refreshing}
        loaded={loaded}
        emptyText="暂无商品"
      />
      {showBottomBtn && renderBottomBtn()}
      <FilterPopup show={showTipsPanel} onCancel={handleClosePopup} onConfirm={onConfirmFilter} />
    </SFLayout>
  );
}
