import Taro, { useRouter, useUnload } from '@tarojs/taro';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { View, Text, Image, ScrollView, Input, Switch } from '@tarojs/components';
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
import { emit } from '@/libs/eventBus';
import { CategoryBrandPanel } from '@/pages/goods/create/components/CategoryBrandPanel';
import ParamsPanel from '@/pages/goods/create/components/ParamsPanel';
import AddTextModal from '@/pages/goods/create/components/AddTextModal';
import KeyboardAwareScrollView from '@/components/base/KeyboardAwareScrollView';
import { useScrollViewHook } from '@/hooks/useScrollViewHook';
import CreateStep from '@/pages/goods/create/components/CreateStep';
import GoodsPublish from '@/pages/goods/create/components/GoodsPublish';
import GoodsPublishResult from '@/pages/goods/create/components/GoodsPublishResult';
import ConsignmentGoodsInfo from '@/pages/goods/create/components/ConsignmentGoodsInfo';
import DeliveryInfo from '@/pages/goods/create/components/DeliveryInfo';
import { IGoodsType } from '@/pages/goods/detail/hook';
import { useConsignmentStore } from '@/store/consignment';
import { useRecycleOrderStore } from '@/store/recycleOrder';
import AddGoodsAddressPanel from '@/pages/goods/create/components/AddGoodsAddressPanel';

export default function CreateGoods() {
  const [title, setTitle] = useState('');
  const {
    id,
    goodsType,
    currentStep = '1',
  } = useRouter<{ id: string; goodsType: string; currentStep: string }>().params;
  const [step, setStep] = useState<1 | 2 | 3 | 4>((Number(currentStep) as any) || 1);
  // const [step, setStep] = useState<1 | 2 | 3 | 4>(1);

  const goodsStore = useGoodsStore();
  const consignmentStore = useConsignmentStore();
  const recycleOrderStore = useRecycleOrderStore();

  const loadData = async () => {
    Taro.showLoading();
    await goodsStore.loadData(id!, recycleOrderStore.recycleGoodsInfo);
    Taro.hideLoading();
  };

  const isEdit = useMemo(() => {
    return !!id;
  }, [id]);

  // 添加回收商品
  const isAddRecycleGoods = useMemo(() => {
    return goodsType === '3' && !id;
  }, [id, goodsType]);

  // 回收商品创建自有商品
  const isRecycleCreateOwnGoods = useMemo(() => {
    return goodsType === '0' && id === 'RecycleGoodsId';
  }, [id, goodsType]);

  // useEffect(() => {
  //   if (currentStep) {
  //     setStep(Number(currentStep) as any);
  //   }
  // }, [currentStep]);

  useEffect(() => {
    consignmentStore.resetState();
    goodsStore.resetState();
    const _goodsType: IGoodsType = Number(goodsType) as IGoodsType;
    goodsStore.setState({ goodsType: _goodsType });
    if (isEdit) {
      setTitle(goodsStore.isReycleGoods() ? '创建商品' : '编辑商品');
      loadData();
    } else {
      if (goodsStore.isConsignmentGoods()) {
        setTitle('创建寄售商品');
      } else if (goodsStore.isReycleGoods()) {
        setTitle('添加商品');
      } else {
        setTitle('创建商品');
      }
    }
  }, []);

  useUnload(() => {
    goodsStore.resetState(id);
    consignmentStore.resetState(id);
  });

  const { containerHeight } = useScrollViewHook({ bottomHeight: 84, topHeight: 44 });

  const step2BtnDisabled = useMemo(() => {
    if (goodsStore.isConsignmentGoods()) {
      if (!consignmentStore.businessNo) {
        return true;
      }
      if (!consignmentStore.commissionStoreId && !consignmentStore.wyaseId) {
        return true;
      }
      // 判断退货地址
      if (!consignmentStore.refundAddressId) {
        return true;
      }
      return false;
    } else {
      return !(goodsStore.publishToWy || goodsStore.publishToXy);
    }
  }, [goodsStore.publishToWy, goodsStore.publishToXy, consignmentStore]);

  const step3BtnDisabled = useMemo(() => {
    return !(
      (consignmentStore.deliveryType === 'EXPRESS' &&
        consignmentStore.shippingCompanyCode &&
        consignmentStore.shippingNo) ||
      consignmentStore.deliveryType === 'SELFPICKUP'
    );
  }, [
    consignmentStore.deliveryType,
    consignmentStore.shippingCompanyCode,
    consignmentStore.shippingNo,
  ]);

  const handleFirstStepClick = async (action: 'save' | 'publish') => {
    const { err, res } = await goodsStore.createLibraryGoods(goodsType);

    if (!err) {
      showSuccess('保存成功!');
      if (action === 'save') {
        setTimeout(() => {
          navigateBack();
        }, 1000);
      } else {
        // 下一步
        setStep(2);
      }
    }
  };

  const handleSaveRecycleGoods = async () => {
    const { err, res } = await goodsStore.createRecycleGoods('4');
    if (!err) {
      showSuccess(id ? '编辑成功' : '保存成功!');

      recycleOrderStore.setGoodsInfo({ goodsInfo: res });

      setTimeout(() => {
        navigateBack();
      }, 1000);
    }
  };

  const handleSecondStepClick = async () => {
    if (step2BtnDisabled) {
      return;
    }

    if (goodsStore.isConsignmentGoods()) {
      // 寄售商品
      if (step === 2) {
        // 提交寄售
        const { err, res } = await useConsignmentStore.getState().createConsignmentOrder();
        if (!err) {
          setStep(3);
        }
      }
    } else {
      const { err, res } = await goodsStore.pushChannelGoods();
      if (!err) {
        const { publishStatus, failReason } = res[0];
        goodsStore.setState({ publishStatus, failReason });
        setStep(3);
      } else {
        goodsStore.setState({ publishStatus: false });
        setStep(3);
      }
    }
  };

  const handleThirdStepClick = async () => {
    if (step3BtnDisabled) {
      return;
    }
    const { err, res } = await useConsignmentStore.getState().updateShippingInfo();
    if (!err) {
      setStep(4);
    }
  };

  // 上一步
  const handlePrevStepClick = () => {
    // 自有商品 step 2 -> 1 的时候 需要检测是否发布
    if (goodsStore.isOwnGoods() && step === 2) {
      if (goodsStore.publishToWy) {
        // 取消勾选
        goodsStore.setState({
          publishToWy: false,
        });
      }
    }

    setStep((step - 1) as any);
  };

  const renderStep1Content = () => {
    return (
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
    );
  };

  const renderStep2Content = () => {
    if (goodsStore.isOwnGoods()) {
      return <GoodsPublish />;
    } else {
      // 提交寄售模块
      return <ConsignmentGoodsInfo />;
    }
  };

  const renderStep3Content = () => {
    if (goodsStore.isOwnGoods()) {
      return <GoodsPublishResult backStep={() => setStep((step - 1) as any)} />;
    }
    return <DeliveryInfo />;
  };

  const renderStep4Content = () => {
    return <GoodsPublishResult backStep={() => setStep((step - 1) as any)} />;
  };

  const onLeftClick = () => {
    if (goodsStore.isReycleGoods()) {
      Taro.showModal({
        title: '保存商品信息',
        content: '商品信息已变更，是否保存最新信息', // 内容
        confirmText: '保存',
        confirmColor: '#007AFF',
        cancelText: '放弃',
        success(result) {
          if (!result.confirm) {
            navigateBack();
          } else {
            handleSaveRecycleGoods();
          }
        },
      });
    } else {
      navigateBack();
    }
  };

  const renderBottomBar = () => {
    if (
      (goodsStore.isOwnGoods() && step === 3) ||
      (goodsStore.isConsignmentGoods() && step === 4)
    ) {
      return null;
    }

    if (step === 1 && !isAddRecycleGoods) {
      return (
        <View className="absolute bottom-0 left-0 right-0 z-10 w-full h-84 bg-FAFAFA">
          <Divider style={{ backgroundColor: '#BDC5CD' }} />
          <View className="box-border flex flex-row justify-between px-16 pt-15">
            <SFButton
              type="black"
              plain
              onClick={() => handleFirstStepClick('save')}
              width="none"
              className="w-164"
            >
              保存
            </SFButton>
            <SFButton
              type="black"
              onClick={() => handleFirstStepClick('publish')}
              width="none"
              className="w-164"
            >
              {/* {id ? '保存' : '保存并发布'} */}
              {goodsStore.isOwnGoods() || isRecycleCreateOwnGoods ? '保存并发布' : '保存并寄售'}
            </SFButton>
          </View>
        </View>
      );
    }

    if (step === 1 && isAddRecycleGoods) {
      // 回收商品添加
      return (
        <View className="absolute bottom-0 left-0 right-0 z-10 w-full h-84 bg-FAFAFA">
          <Divider style={{ backgroundColor: '#BDC5CD' }} />
          <View className="box-border px-16 pt-15">
            <SFButton type="black" onClick={handleSaveRecycleGoods}>
              保存
            </SFButton>
          </View>
        </View>
      );
    }

    return (
      <View className="absolute bottom-0 left-0 right-0 z-10 w-full h-84 bg-FAFAFA">
        <Divider style={{ backgroundColor: '#BDC5CD' }} />
        <View className="box-border flex flex-row justify-between px-16 pt-15">
          <SFButton type="black" plain onClick={handlePrevStepClick} width="none" className="w-164">
            上一步
          </SFButton>
          <SFButton
            type="black"
            onClick={step === 2 ? handleSecondStepClick : handleThirdStepClick}
            width="none"
            className="w-164"
            disabled={step === 2 ? step2BtnDisabled : step3BtnDisabled}
          >
            {goodsStore.isConsignmentGoods() ? (step === 3 ? ' 确定发货' : '提交') : '发布'}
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
        onLeftClick: onLeftClick,
        className: 'bg-white',
      }}
      bgClass="bg-EFEFEF"
    >
      {!isAddRecycleGoods && (
        <CreateStep
          step={step}
          goodsType={goodsStore.goodsType || (Number(goodsType) as IGoodsType) || 0}
          isEdit={isEdit}
        />
      )}
      {step === 1 && renderStep1Content()}
      {step === 2 && renderStep2Content()}
      {step === 3 && renderStep3Content()}
      {step === 4 && renderStep4Content()}

      {renderBottomBar()}
      <CategoryBrandPanel />
      <ParamsPanel />
      <AddTextModal />
      <AddGoodsAddressPanel />
    </SFLayout>
  );
}
