import Taro, { useRouter, useUnload } from '@tarojs/taro';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { View, Text, Image, ScrollView, Input, Switch } from '@tarojs/components';
import request from '@/utils/request';
import SFLayout from '@/layouts';
import SFButton from '@/components/SFButton';
import { useAppStore } from '@/store/app';
import Divider from '@/components/base/Divider';
import { navigateBack, navigateTo } from '@/utils/router';
import { useGoodsStore } from '@/store/goods';
import TitleImageRow from '@/pages/goods/create/components/TitleImageRow';
import GoodsInfo from '@/pages/goods/create/components/GoodsInfo';
import GoodsSpec from '@/pages/goods/create/components/GoodsSpec';
import { showError, showSuccess } from '@/utils/toast';
import GoodsDetail from '@/pages/goods/create/components/GoodsDetail';
import { emit, useEventBus } from '@/libs/eventBus';
import { CategoryBrandPanel } from '@/pages/goods/create/components/CategoryBrandPanel';
import ParamsPanel from '@/pages/goods/create/components/ParamsPanel';
import AddTextModal from '@/pages/goods/create/components/AddTextModal';
import KeyboardAwareScrollView from '@/components/base/KeyboardAwareScrollView';
import { useScrollViewHook } from '@/hooks/useScrollViewHook';
import AddGoodsAddressPanel from '@/pages/goods/create/components/AddGoodsAddressPanel';
import RelationGoodsLibrary from './components/RelationGoodsLibrary';

export default function CreateGoods() {
  const [title, setTitle] = useState('');
  const { id, creatGoodsType, goodsType } = useRouter<{
    id: string;
    type: string;
    creatGoodsType?: string;
    goodsType?: string;
  }>().params;

  const goodsStore = useGoodsStore();

  const loadData = async () => {
    Taro.showLoading();
    await goodsStore.loadData(id!);
    Taro.hideLoading();
  };

  useEffect(() => {
    goodsStore.resetState();
    goodsStore.setState({ creatGoodsType: Number(creatGoodsType) as any });
    let pageTitle = '';
    if (id) {
      if (['1', '2'].includes(creatGoodsType as any)) {
        pageTitle = '创建商品';
      } else {
        pageTitle = '编辑商品';
      }
      setTitle(pageTitle);
      loadData();
    } else {
      pageTitle = '创建商品';
      setTitle(pageTitle);
    }
    goodsStore.setState({ isWuyuGoods: true });
  }, []);

  const { containerHeight } = useScrollViewHook({ bottomHeight: 84 });

  useUnload(() => {
    goodsStore.resetState();
  });

  const handleCreateClick = async () => {
    const { err, res } = await goodsStore.createGoods('3'); // 3 表示物鱼商品
    if (!err) {
      // 发布成功
      if (id && !creatGoodsType) {
        showSuccess('保存成功!');
      } else {
        showSuccess('商品发布成功!');
      }
      // 发送事件刷新页面
      emit('refresh-sell-page');

      setTimeout(() => {
        navigateBack();
      }, 1000);
    }
  };

  const handleDeleteClick = async () => {
    // Taro.showLoading();
    const { err, res } = await request.post(`goods-service/goodsSpu/delete?id=${id}`);
    if (!err) {
      // 成功
      showSuccess('删除成功');
      emit('refresh-sell-page');

      setTimeout(() => {
        navigateBack();
      }, 1500);
    }
    // Taro.hideLoading();
  };

  const renderBottomBar = () => {
    if (id && !creatGoodsType) {
      // 编辑商品
      return (
        <View className="absolute bottom-0 left-0 right-0 z-10 w-full h-84 bg-FAFAFA">
          <Divider style={{ backgroundColor: '#BDC5CD' }} />
          <View className="box-border flex flex-row justify-between px-16 pt-15">
            <SFButton type="black" plain onClick={handleDeleteClick} width="none" className="w-164">
              删除
            </SFButton>
            <SFButton type="black" onClick={handleCreateClick} width="none" className="w-164">
              保存
            </SFButton>
          </View>
        </View>
      );
    }

    return (
      <View className="absolute bottom-0 left-0 right-0 z-10 w-full h-84 bg-FAFAFA">
        <Divider style={{ backgroundColor: '#BDC5CD' }} />
        <View className="box-border px-16 pt-15">
          <SFButton type="black" onClick={handleCreateClick}>
            立即发布
          </SFButton>
        </View>
      </View>
    );
  };

  return (
    <SFLayout
      showNavigation
      navigationOptions={{
        title,
        showLeftIcon: true,
        leftIcon: 'back',
        className: 'bg-white',
      }}
      bgClass="bg-EFEFEF"
    >
      <KeyboardAwareScrollView
        scrollY
        className="box-border px-8"
        // style={scrollStyle}
        style={{ height: containerHeight }}
        showScrollbar={false}
        // @ts-ignore
        showsVerticalScrollIndicator={false}
      >
        <RelationGoodsLibrary goodsItem={goodsStore.relationInfo} />
        <TitleImageRow />
        <GoodsInfo />
        <GoodsDetail />
        <GoodsSpec showWyChannel />
        <View className="w-full h-140 shrink-0" />
      </KeyboardAwareScrollView>
      {renderBottomBar()}
      <CategoryBrandPanel />
      <ParamsPanel />
      <AddTextModal />
      <AddGoodsAddressPanel />
    </SFLayout>
  );
}
