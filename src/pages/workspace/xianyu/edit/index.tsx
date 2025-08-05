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
import GoodsSpec from '@/pages/workspace/xianyu/edit/components/GoodsSpec';
import ParamsPanel from '@/pages/goods/create/components/ParamsPanel';
import TitleImageRow from '@/pages/workspace/xianyu/edit/components/TitleImageRow';
import SelectedGoodsInfoCard from '@/pages/workspace/xianyu/edit/components/SelectedGoodsInfoCard';
import { useGoodsStore } from '@/store';
import request from '@/utils/request';
import { navigateBack } from '@/utils/router';
import { showSuccess, showError } from '@/utils/toast';
import { Text, View } from '@tarojs/components';
import Taro, { useRouter, useUnload } from '@tarojs/taro';
import GoodsPublish from '@/pages/workspace/xianyu/edit/components/GoodsPublish';
import GoodsDetail from '@/pages/workspace/xianyu/edit/components/GoodsDetail';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Modal from '@/components/base/Modal';

const BackModal: React.FC<{
  showModal: boolean;
  onModalClose: () => void;
  handleModalConfirm: () => void;
}> = ({ showModal = false, onModalClose, handleModalConfirm }) => {
  return (
    <Modal
      title="重新选择商品"
      isOpened={showModal}
      onClose={onModalClose}
      onConfirm={handleModalConfirm}
    >
      <View className="w-full px-24 pb-12">
        <View className="w-full">
          <Text className="text-16 text-2C2A2D text-center">
            会丢失当前编辑的内容，确定要退出么？
          </Text>
        </View>
      </View>
    </Modal>
  );
};

export default function EditGoods() {
  const setGoodsState = useGoodsStore(state => state.setState);
  const [step, setStep] = useState(0);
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
    await goodsStore.loadData(id!);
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
    const { err, res } = await goodsStore.createXianYuGoods();
    if (!err) {
      showSuccess('保存成功');
      navigateBack();
    }
  };

  const handlePublish = async () => {
    setGoodsState({
      publishToWy: false,
      publishToXy: true,
    });
    if (publishDisabled) {
      return;
    }
    // 发布
    const { err, res } = await goodsStore.pushChannelGoods();
    if (!err) {
      if (res.length > 0) {
        if (res[0]?.publishStatus) {
          showSuccess('发布成功');

          setTimeout(() => {
            navigateBack();
          }, 1000);
        } else {
          showError(res[0]?.failReason || '发布失败');
        }
      } else {
        showError('发布失败');
      }
    }
  };

  const handleSavePublish = async () => {
    const { err, res } = await goodsStore.createXianYuGoods();
    if (!err) {
      setStep(1);
    }
  };

  const [showBackConfirm, setShowBackConfirm] = useState(false);

  const renderBottomBar = () => {
    return (
      <View className="absolute bottom-0 left-0 right-0 z-10 w-full h-84 bg-FAFAFA">
        <Divider style={{ backgroundColor: '#BDC5CD' }} />
        <View className="box-border flex flex-row justify-between px-16 pt-15">
          {step === 0 && (
            <SFButton type="black" plain onClick={handleSave} width="none" className="w-164">
              保存
            </SFButton>
          )}
          {step === 0 && (
            <SFButton type="black" onClick={handleSavePublish} width="none" className="w-164">
              保存并发布
            </SFButton>
          )}
          {step === 1 && (
            <SFButton type="black" plain onClick={() => setStep(0)} width="none" className="w-164">
              返回上一步
            </SFButton>
          )}
          {step === 1 && (
            <SFButton type="black" onClick={handlePublish} width="none" className="w-164">
              发布
            </SFButton>
          )}
        </View>
      </View>
    );
  };

  return (
    <SFLayout
      showNavigation
      navigationOptions={{
        title: type === 'edit' ? '编辑商品' : '创建商品',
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
        {step === 0 && (
          <View>
            {type === 'add' && (
              <SelectedGoodsInfoCard openBackConfirm={() => setShowBackConfirm(true)} />
            )}
            <TitleImageRow />
            <GoodsInfo />
            <GoodsDetail />
            <GoodsSpec />
            <View className="w-full h-140 shrink-0" />
          </View>
        )}
        {step === 1 && <GoodsPublish />}
      </KeyboardAwareScrollView>
      {renderBottomBar()}
      <CategoryBrandPanel />
      <ParamsPanel />
      <AddTextModal />
      <AddGoodsAddressPanel />
      <BackModal
        showModal={showBackConfirm}
        onModalClose={() => setShowBackConfirm(false)}
        handleModalConfirm={() => navigateBack()}
      />
    </SFLayout>
  );
}
