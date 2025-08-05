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
import { showError, showSuccess } from '@/utils/toast';
import GoodsDetail from '@/pages/goods/create/components/GoodsDetail';
import { emit, useEventBus } from '@/libs/eventBus';
import { CategoryBrandPanel } from '@/pages/goods/create/components/CategoryBrandPanel';
import ParamsPanel from '@/pages/goods/create/components/ParamsPanel';
import AddTextModal from '@/pages/goods/create/components/AddTextModal';
import KeyboardAwareScrollView from '@/components/base/KeyboardAwareScrollView';
import { useScrollViewHook } from '@/hooks/useScrollViewHook';
import AddGoodsAddressPanel from '@/pages/goods/create/components/AddGoodsAddressPanel';
import SvgImage from '@/components/base/SvgImage';
import { cropUploadImage } from '@/utils/platform/crop';
import Block from '@/pages/goods/create/components/Block';
import Checkbox from '@/components/base/Checkbox';
import GoodsSpec from './components/GoodsSpec';
import GoodsAddress from './components/GoodsAddress';
// eslint-disable-next-line import/first
import { TaroStorageSync } from '@/libs/taroStorage';

// 定义路由参数类型
interface RouterParams {
  id: string;
  type: string;
  creatGoodsType?: string;
  goodsType?: string;
}

// 定义批量编辑请求体类型
interface BatchEditRequestBody {
  idList: any;
  brandId?: number;
  categoryId?: number;
  params?: string;
  pubPrice?: number | string;
  inventoryCount?: number | string;
  addressDto?: any;
}

export default function CreateGoods(): JSX.Element {
  const [openModelTypes, setOpenModelTypes] = useState<string[]>([]);

  const modelTypesOptions: string[] = ['商品分类', '价格相关', '商品所在地'];

  const updateOpenModelTypes = (type: string) => {
    if (openModelTypes.includes(type)) {
      setOpenModelTypes(openModelTypes.filter(item => item !== type));
    } else {
      setOpenModelTypes([...openModelTypes, type]);
    }
  };

  // @ts-ignore
  const { id, creatGoodsType, goodsType } = useRouter<RouterParams>().params;

  const goodsStore = useGoodsStore();

  useEffect(() => {
    goodsStore.resetState();
    goodsStore.setState({ creatGoodsType: Number(creatGoodsType) as any });
    goodsStore.setState({ isWuyuGoods: true });
  }, []);

  const { containerHeight } = useScrollViewHook({ bottomHeight: 84 });

  useUnload(() => {
    goodsStore.resetState();
  });

  const handleUpdateClick = async () => {
    if (openModelTypes.length === 0) return;
    const body: BatchEditRequestBody = {
      idList: TaroStorageSync.getItem('goodsMoveRunIds'),
    };
    if (openModelTypes.includes('商品分类')) {
      if (!goodsStore.categoryId) {
        showError('商品分类不能为空');
        return;
      } else if (!goodsStore.brandId) {
        showError('品牌不能为空');
        return;
      }
      body.brandId = goodsStore.brandId;
      body.categoryId = goodsStore.categoryId;
      body.params = JSON.stringify(goodsStore.params || {});
    }
    if (openModelTypes.includes('价格相关')) {
      if (!goodsStore.singleSku.pubPrice) {
        showError('同行价不能为空');
        return;
      } else if (!goodsStore.singleSku.inventoryCount) {
        showError('库存不能为空');
        return;
      }
      body.pubPrice = goodsStore.singleSku.pubPrice as string;
      body.inventoryCount = goodsStore.singleSku.inventoryCount;
    }
    if (openModelTypes.includes('商品所在地')) {
      if (!(goodsStore.addressDto as any).areaCode) {
        showError('商品所在地不能为空');
        return;
      }
      body.addressDto = goodsStore.addressDto;
    }
    const { err, res } = await request.post('goods-service/wgGoodsSpu/batchEdit', body);
    if (!err) {
      showSuccess('更新成功!');
      setTimeout(() => {
        emit('refresh-goodsMove-page');
        navigateBack();
      }, 1000);
    }
  };

  const renderBottomBar = () => {
    return (
      <View className="absolute bottom-0 left-0 right-0 z-10 w-full h-84 bg-FAFAFA">
        <Divider style={{ backgroundColor: '#BDC5CD' }} />
        <View className="box-border px-16 pt-15">
          <SFButton type="black" onClick={handleUpdateClick} disabled={openModelTypes.length === 0}>
            更新
          </SFButton>
        </View>
      </View>
    );
  };

  return (
    <SFLayout
      showNavigation
      navigationOptions={{
        title: '批量编辑商品',
        showLeftIcon: true,
        leftIcon: 'back',
        className: 'bg-white',
      }}
      bgClass="bg-EFEFEF"
    >
      <KeyboardAwareScrollView
        scrollY
        className="box-border px-8"
        style={{ height: containerHeight }}
        showScrollbar={false}
        // @ts-ignore
        showsVerticalScrollIndicator={false}
      >
        <Block className="mt-12">
          <View className="w-full mb-10">
            <Text className="text-12 text-2C2A2D grow">
              请选择需要编辑的字段。保存时将按最新的信息覆盖所选商品已有信息，勾选字段但未填写信息时，原有的信息将被清空。
            </Text>
          </View>
          <View>
            <View className="flex flex-row gap-20">
              {modelTypesOptions.map((type, index) => (
                <View className="flex flex-row items-center" key={index}>
                  <Checkbox
                    checked={openModelTypes.includes(type)}
                    onChange={() => updateOpenModelTypes(type)}
                  />
                  <Text className="ml-4 font-medium text-14 text-2C2A2D">{type}</Text>
                </View>
              ))}
            </View>
          </View>
        </Block>
        {openModelTypes.includes('商品分类') && <GoodsInfo />}
        {openModelTypes.includes('价格相关') && <GoodsSpec showWyChannel />}
        {openModelTypes.includes('商品所在地') && <GoodsAddress showWyChannel />}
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
