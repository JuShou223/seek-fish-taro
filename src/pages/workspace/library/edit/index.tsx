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
import GoodsDetail from '@/pages/goods/create/components/GoodsDetail';
import GoodsInfo from '@/pages/goods/create/components/GoodsInfo';
import GoodsPublish from '@/pages/goods/create/components/GoodsPublish';
import GoodsSpec from '@/pages/goods/create/components/GoodsSpec';
import ParamsPanel from '@/pages/goods/create/components/ParamsPanel';
import TitleImageRow from '@/pages/goods/create/components/TitleImageRow';
import { ICreatGoodsType, IGoodsType } from '@/pages/goods/detail/hook';
import { useGoodsStore } from '@/store';
import request from '@/utils/request';
import { navigateBack, navigateTo } from '@/utils/router';
import { showSuccess, showError } from '@/utils/toast';
import { View } from '@tarojs/components';
import Taro, { useRouter, useUnload } from '@tarojs/taro';
import { useRecycleOrderStore } from '@/store/recycleOrder';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import ShareGoodsPanel from '@/pages/workspace/components/ShareGoodsPanel';
import { isIOS, isRN } from '@/utils/platform';

const TABS = ['商品信息', '发布情况'];
const ENTRUSTED_TABS = ['寄售商品信息', '发布情况'];

export default function EditGoods() {
  const {
    id,
    goodsType: _goodsType,
    creatGoodsType = 0,
  } = useRouter<{ id: string; goodsType: string; creatGoodsType?: string }>().params;
  const [currentTab, setCurrentTab] = useState(0);
  const [openShare, setOpenShare] = useState(false);
  const { containerHeight } = useScrollViewHook({ bottomHeight: 84, topHeight: 44 });
  const goodsStore = useGoodsStore();

  let allPublishSuccess = true;
  const wyChannelExtendItem = goodsStore?.channelExtendList?.find(item => item.channel === 0);
  const xyChannelExtendItem: any = goodsStore?.channelExtendList?.find(item => item.channel === 1);
  if (!wyChannelExtendItem || xyChannelExtendItem?.pushState !== 1) {
    allPublishSuccess = false;
  }

  const isEntrustedGoods = _goodsType === '2'; // 受托商品
  const isReycleGoods = _goodsType === '3'; // 回收商品

  // 我的售卖商品创建
  const isSaleGoods = creatGoodsType !== 0;
  const recycleOrderStore = useRecycleOrderStore();

  const closeShare = () => {
    setOpenShare(false);
  };

  const publishDisabled = useMemo(() => {
    let wyPublish = false;
    let xyPublish = false;
    goodsStore?.channelExtendList?.forEach((item: any) => {
      if (item?.channel === 0) {
        wyPublish = true;
      }
      if (item?.channel === 1 && item?.pushState === 1) {
        xyPublish = true;
      }
    });
    return !((goodsStore.publishToWy && !wyPublish) || (goodsStore.publishToXy && !xyPublish));
  }, [goodsStore.publishToWy, goodsStore.publishToXy]);

  const loadData = async () => {
    Taro.showLoading();
    await goodsStore.loadData(id!, recycleOrderStore.recycleGoodsInfo);
    Taro.hideLoading();
  };

  useEffect(() => {
    goodsStore.resetState();
    const goodsType: IGoodsType = Number(_goodsType) as IGoodsType;
    goodsStore.setState({ goodsType: goodsType });
    goodsStore.setState({ creatGoodsType: Number(creatGoodsType) as ICreatGoodsType });
    if (id) {
      loadData();
    }
  }, []);

  useUnload(() => {
    goodsStore.resetState(id);
  });

  const handleTabChange = useCallback(
    (index: number) => {
      setCurrentTab(index);
      if (index === 0) {
        // 切换到0
        // 检测状态
        if (goodsStore.goodsChannel === undefined) {
          // 未发布
          if (goodsStore.publishToWy) {
            // 设为false
            goodsStore.setState({
              publishToWy: false,
            });
          }
        }
      }
    },
    [goodsStore.publishToWy, goodsStore.goodsChannel],
  );

  const handleDelete = async () => {
    // Taro.showLoading();
    const { err, res } = await request.post(`goods-service/goodsSpu/delete?id=${id}`);
    if (!err) {
      // 成功
      showSuccess('删除成功');
      // emit('refresh-sell-page');

      setTimeout(() => {
        navigateBack();
      }, 1500);
    }
    // Taro.hideLoading();
  };

  const handleSave = async () => {
    if (isReycleGoods) {
      const { err, res } = await goodsStore.createRecycleGoods('4');
      if (!err) {
        showSuccess('编辑成功');
        recycleOrderStore.setGoodsInfo({ goodsInfo: res });
        setTimeout(() => {
          navigateBack();
        }, 500);
      }
    } else {
      const { err, res } = await goodsStore.createLibraryGoods(_goodsType);
      if (!err) {
        showSuccess('保存成功');
      }
    }
  };

  // 商品库选择商品创建
  const handleSelectSave = async () => {
    const { err, res } = await goodsStore.createLibraryGoods(_goodsType);

    if (!err) {
      showSuccess('保存成功!');
      setTimeout(() => {
        navigateBack();
      }, 1000);
    }
  };

  const handlePublish = async () => {
    if (publishDisabled) {
      return;
    }
    // 发布
    const { err, res } = await goodsStore.pushChannelGoods();
    if (!err) {
      // const wyInfo = res.find(item => item.channel === 0);
      const xyInfo = res.find(item => item.channel === 1);
      if (xyInfo && !xyInfo.publishStatus) return showError('闲鱼发布失败：' + xyInfo?.failReason);
      showSuccess('发布成功');

      setTimeout(() => {
        navigateBack();
      }, 1000);
    }
  };

  const renderBottomBar = () => {
    if (currentTab === 0) {
      return (
        <View className="absolute bottom-0 left-0 right-0 z-10 w-full h-84 bg-FAFAFA">
          <Divider style={{ backgroundColor: '#BDC5CD' }} />
          {!isSaleGoods ? (
            isEntrustedGoods || isReycleGoods ? (
              <View className="box-border flex flex-row justify-between px-16 pt-15">
                <SFButton type="black" onClick={handleSave}>
                  保存
                </SFButton>
              </View>
            ) : (
              <View className="box-border flex flex-row justify-between px-16 pt-15">
                <SFButton type="black" plain onClick={handleDelete} width="none" className="w-164">
                  删除
                </SFButton>
                <SFButton type="black" onClick={handleSave} width="none" className="w-164">
                  保存
                </SFButton>
              </View>
            )
          ) : null}
          {/* 售卖商品创建 */}
          {isSaleGoods && (
            <View className="box-border flex flex-row justify-between w-full px-16 pt-15">
              <SFButton type="black" onClick={handleSelectSave} width="none" className="w-full">
                保存
              </SFButton>
            </View>
          )}
        </View>
      );
    }
    if (!allPublishSuccess) {
      return (
        <View className="absolute bottom-0 left-0 right-0 z-10 w-full h-84 bg-FAFAFA">
          <Divider style={{ backgroundColor: '#BDC5CD' }} />
          <View className="box-border flex flex-row justify-between px-16 pt-15">
            <SFButton
              disabled={publishDisabled}
              type="black"
              onClick={handlePublish}
              width="none"
              className="w-342"
            >
              发布
            </SFButton>
          </View>
        </View>
      );
    }
  };

  return (
    <SFLayout
      showNavigation
      navigationOptions={{
        title: isSaleGoods ? '创建商品' : '编辑商品',
        showLeftIcon: true,
        leftIcon: 'back',
        className: 'bg-white',
        showRightIcon: isRN,
        rightIcons: [{ icon: 'svg_share-round', key: 'share' }],
        onRightIconClick(key) {
          console.log('🚀 ~ onRightIconClick ~ key:', key);
          if (key === 'share') {
            setOpenShare(true);
          }
        },
      }}
      bgClass="bg-EFEFEF"
    >
      <Divider />
      {!isSaleGoods && !isReycleGoods && (
        <SFTabs
          className="bg-white"
          tabs={isEntrustedGoods ? ENTRUSTED_TABS : TABS}
          current={currentTab}
          onCurrentChange={handleTabChange}
          position="left"
          activeColorClass="text-F8BF82"
          activeColorBgClass="bg-F8BF82"
          activeLineWidthClass="w-24"
          fontSizeClass="text-16"
        />
      )}
      {currentTab === 0 && (
        <KeyboardAwareScrollView
          scrollY
          className="box-border px-8"
          // style={scrollStyle}
          style={{ height: containerHeight }}
          showScrollbar={false}
          // @ts-ignore
          showsVerticalScrollIndicator={false}
        >
          <TitleImageRow />
          <GoodsInfo />
          <GoodsDetail />
          <GoodsSpec />
          <View className="w-full h-140 shrink-0" />
        </KeyboardAwareScrollView>
      )}
      {currentTab === 1 && <GoodsPublish isEdit />}
      {/* {step === 1 && renderStep1Content()}
      {step === 2 && renderStep2Content()}
      {step === 3 && renderStep3Content()}
      {step === 4 && renderStep4Content()} */}

      {renderBottomBar()}
      <CategoryBrandPanel />
      <ParamsPanel />
      <AddTextModal />
      <AddGoodsAddressPanel />
      <ShareGoodsPanel
        spuId={id}
        isOpened={openShare}
        onClose={closeShare}
        helpText="温馨提醒：若正在编辑商品，请保存商品信息后再分享"
      />
    </SFLayout>
  );
}
