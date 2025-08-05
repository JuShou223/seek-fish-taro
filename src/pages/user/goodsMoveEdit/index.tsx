import Divider from '@/components/base/Divider';
import KeyboardAwareScrollView from '@/components/base/KeyboardAwareScrollView';
import SFButton from '@/components/SFButton';
import SFTabs from '@/components/SFTabs';
import { useScrollViewHook } from '@/hooks/useScrollViewHook';
import SFLayout from '@/layouts';
import { emit } from '@/libs/eventBus';
import AddGoodsAddressPanel from '@/pages/goods/create/components/AddGoodsAddressPanel';
import AddTextModal from '@/pages/goods/create/components/AddTextModal';
import { CategoryBrandPanel } from '@/pages/goods/create/components/CategoryBrandPanel';
import GoodsInfo from '@/pages/goods/create/components/GoodsInfo';
import ParamsPanel from '@/pages/goods/create/components/ParamsPanel';
import { useGoodsStore } from '@/store';
import request from '@/utils/request';
import { navigateBack } from '@/utils/router';
import { showSuccess, showError } from '@/utils/toast';
import { Text, View } from '@tarojs/components';
import Taro, { useRouter, useUnload } from '@tarojs/taro';
import GoodsPublish from '@/pages/workspace/xianyu/edit/components/GoodsPublish';
import GoodsDetail from '@/pages/goods/create/components/GoodsDetail';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Modal from '@/components/base/Modal';
import GoodsSpec from './components/GoodsSpec';
import TitleImageRow from './components/TitleImageRow';

export default function EditGoods() {
  const setGoodsState = useGoodsStore(state => state.setState);
  const { id, type = 'add' } = useRouter<{
    id: string;
    type: string;
  }>().params;
  const { containerHeight } = useScrollViewHook({ bottomHeight: 44, topHeight: 44 });
  const goodsStore = useGoodsStore();

  const publishDisabled = useMemo(() => {
    return !(goodsStore.publishToWy || goodsStore.publishToXy);
  }, [goodsStore.publishToWy, goodsStore.publishToXy]);

  const loadData = async () => {
    Taro.showLoading();
    await goodsStore.loadWeGoData(id!);
    if (type === 'add') {
      goodsStore.setState({
        id: undefined,
        fromSpuId: Number(id),
      });
    }
    Taro.hideLoading();
  };

  useEffect(() => {
    goodsStore.resetState();
    if (id) {
      loadData();
    }
  }, []);

  useUnload(() => {
    goodsStore.resetState();
  });

  const handleSave = async () => {
    const { err, res } = await goodsStore.saveWeGoGoods();
    if (!err) {
      showSuccess('保存成功');
      emit('refresh-goodsMove-page');
      navigateBack();
    }
  };

  const renderBottomBar = () => {
    return (
      <View className="absolute bottom-0 left-0 right-0 z-10 w-full h-84 bg-FAFAFA">
        <Divider style={{ backgroundColor: '#BDC5CD' }} />
        <View className="box-border flex flex-row justify-between px-16 pt-15">
          <SFButton type="black" plain onClick={handleSave} width="none" className="w-full">
            保存
          </SFButton>
        </View>
      </View>
    );
  };

  return (
    <SFLayout
      showNavigation
      navigationOptions={{
        title: '编辑',
        showLeftIcon: true,
        leftIcon: 'back',
        className: 'bg-white',
      }}
      bgClass="bg-EFEFEF"
    >
      <Divider />
      <KeyboardAwareScrollView
        scrollY
        className="box-border px-8"
        // style={scrollStyle}
        style={{ height: containerHeight }}
        showScrollbar={false}
        // @ts-ignore
        showsVerticalScrollIndicator={false}
      >
        <View>
          <TitleImageRow />
          <GoodsInfo />
          <GoodsDetail />
          <GoodsSpec />
          <View className="w-full h-140 shrink-0" />
        </View>
      </KeyboardAwareScrollView>
      {renderBottomBar()}
      <CategoryBrandPanel />
      <ParamsPanel />
      <AddTextModal />
      <AddGoodsAddressPanel />
    </SFLayout>
  );
}
