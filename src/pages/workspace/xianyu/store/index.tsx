import SFButton from '@/components/SFButton';
import SFListView, { ListRenderItemInfo } from '@/components/SFListView';
import SFSearch from '@/components/SFSearch';
import SFLayout from '@/layouts';
import { ISaleGoodsItem } from '@/pages/sale/hook';
import SelectCreateTypePanel from '@/pages/workspace/xianyu/store/components/SelectCreateTypePanel';
import SelectCheckGoodsPanel from '@/pages/workspace/xianyu/store/components/SelectCheckGoodsPanel';
import WorkspaceTipsPanel from '@/pages/workspace/components/WorkspaceTipsPanel';
import XianYuGoodsItem from '@/pages/workspace/xianyu/store/components/XianYuGoodsItem';
import TitleCountTabs from '@/pages/workspace/library/components/TitleCountTabs';
import { useXianyuHook } from '@/pages/workspace/xianyu/hook';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Text, View, Image } from '@tarojs/components';
import Modal from '@/components/base/Modal';
import SvgImage from '@/components/base/SvgImage';
import request from '@/utils/request';
import { switchTab } from '@/utils/router';
import { useAccountStore } from '@/store/account';
import { showError, showSuccess } from '@/utils/toast';
import Taro from '@tarojs/taro';
import StoreHeader from './components/StoreHeader';

const TABS = ['已发布', '未发布'];

const unlink = async () => {
  const { err, res } = await request.post('member-service/authorize/unBindXianYuStore', {});
  if (!err) {
    showSuccess('解除绑定成功');
    switchTab({
      url: '/pages/workspace/index',
    });
  } else {
    showError('解除绑定失败: ' + err?.msg);
    return false;
  }
};

const UnlinkModal: React.FC<{
  showModal: boolean;
  onModalClose: () => void;
  handleModalConfirm: (value: string) => void;
}> = ({ showModal = false, onModalClose, handleModalConfirm }) => {
  const onConfirm = () => {
    unlink();
  };
  return (
    <Modal title="解绑闲鱼店铺" isOpened={showModal} onClose={onModalClose} onConfirm={onConfirm}>
      <View className="w-full px-24 pb-12">
        <View className="text-center">
          <Text className="text-16 text-2C2A2D">
            确定解绑后，系统内闲鱼店铺相关的所有数据将被清空，请谨慎操作！
          </Text>
        </View>
        <View className="text-center">
          <Text className="text-16 text-2C2A2D">注意：闲鱼APP中的数据不会受到影响。</Text>
        </View>
      </View>
    </Modal>
  );
};

export default function Library() {
  const [showAddPanel, setShowAddPanel] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [showEditHint, setShowEditHint] = useState(true);
  const [showCheckGoodsPanel, setShowCheckGoodsPanel] = useState(false);
  const accountStore = useAccountStore();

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
  } = useXianyuHook();

  const [showUnlinkConfirm, setShowUnlinkConfirm] = useState(false);
  const openUnlinkConfirm = () => {
    setShowUnlinkConfirm(true);
  };
  const onModalClose = useCallback(() => {
    setShowUnlinkConfirm(false);
  }, []);

  const tabList = useMemo(() => {
    return TABS.map((tab, index) => ({
      title: tab,
      count: goodsCount[index],
    }));
  }, [goodsCount]);

  const handleCreateGoodsOpen = () => {
    accountStore.checkAccountAndDoAction(valid => {
      if (valid) {
        setShowAddPanel(true);
      }
    });
  };
  const handleAddPanelClose = useCallback(() => {
    setShowAddPanel(false);
  }, []);

  const handleCheckGoodsOpen = useCallback(() => {
    setShowCheckGoodsPanel(true);
  }, []);
  const handleCheckGoodsClose = useCallback(() => {
    setShowCheckGoodsPanel(false);
  }, []);

  const clickSearch = useCallback(() => {
    setShowSearch(!showSearch);
  }, [showSearch]);

  const handleShowEditHintClose = useCallback(() => {
    setShowEditHint(false);
  }, []);

  Taro.useDidShow(() => {
    accountStore.loadAccountInfo();
  });

  const renderHeaderRight = () => {
    return (
      <SFButton
        type="black"
        size="small"
        plain
        width="none"
        className="w-36"
        onClick={handleCreateGoodsOpen}
      >
        创建
      </SFButton>
    );
  };

  const renderItem = useCallback(
    ({ item, index }: ListRenderItemInfo<ISaleGoodsItem>) => {
      return <XianYuGoodsItem key={item.id} item={item} goodsType={currentTab} />;
    },
    [currentTab],
  );

  return (
    <SFLayout
      navigationOptions={{
        title: '闲鱼店铺',
        leftIcon: 'back',
        showLeftIcon: true,
        showBorderBottom: true,
        rightChildren: renderHeaderRight(),
      }}
      showNavigation
    >
      <View className="w-full h-full">
        <StoreHeader clickSearch={clickSearch} openUnlinkConfirm={openUnlinkConfirm} />
        {showEditHint && (
          <View
            className="h-32 min-h-32 w-full mt-12 flex flex-row justify-between items-center"
            style={{ backgroundColor: 'rgba(248,191,130,0.2)' }}
          >
            <Text className="ml-18 text-12 text-2C2A2D font-normal">
              已发布的商品请前往闲鱼App进行编辑
            </Text>
            <View onClick={handleShowEditHintClose} className="pl-10 pr-5">
              <SvgImage name="svg_xianyu_close" className="w-12 h-12" />
            </View>
          </View>
        )}
        {showSearch && (
          <SFSearch className="mx-16 mt-12" onSearch={handleSearch} placeholder="商品标题/品牌" />
        )}
        <TitleCountTabs
          tabs={tabList}
          initActive={0}
          layout="start"
          onChange={handleTabChange}
          className="px-16 mt-4"
        />
        <UnlinkModal
          showModal={showUnlinkConfirm}
          onModalClose={onModalClose}
          handleModalConfirm={unlink}
        />
        <SFListView
          list={list}
          renderItem={renderItem}
          onEndReached={onScrollToLower}
          onRefresh={onRefresh}
          topHeight={104}
          refreshing={refreshing}
          loaded={loaded}
          emptyText="暂无商品"
        />
        <SelectCreateTypePanel
          isOpened={showAddPanel}
          onClose={handleAddPanelClose}
          openCheckGoods={handleCheckGoodsOpen}
        />
        <SelectCheckGoodsPanel isOpened={showCheckGoodsPanel} onClose={handleCheckGoodsClose} />
      </View>
    </SFLayout>
  );
}
