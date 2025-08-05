import Divider from '@/components/base/Divider';
import Modal from '@/components/base/Modal';
import { payOnlyWxPay } from '@/utils/pay';
import { Button, View } from '@tarojs/components';
import Taro, { useRouter } from '@tarojs/taro';
import { useEffect, useState } from 'react';

import './index.scss';

export default function WxPay() {
  // 处理支付逻辑
  const { orderSn = '', token = '', env = '' } = useRouter().params;
  const [payStatus, setPayStatus] = useState<'success' | 'fail' | 'cancel' | ''>('');
  const [showModal, setShowModal] = useState(false);
  const [modalInfo, setModalInfo] = useState<{
    title: string;
    showRetry?: boolean;
    showBack?: boolean;
  }>({
    title: '',
    showRetry: false,
    showBack: false,
  });

  const onPay = async () => {
    Taro.showLoading({
      title: '支付中...',
    });
    try {
      const res = await payOnlyWxPay(orderSn, token, env);
      console.log('🚀 ~ onPay ~ res:', res);
      setShowModal(true);
      setModalInfo({
        title: '支付成功',
        showRetry: false,
        showBack: true,
      });
      setPayStatus('success');
      // 支付成功
    } catch (err) {
      console.log('🚀 ~ onPay ~ err:', err);
      if (err) {
        if (err.errMsg?.includes('cancel')) {
          // 取消支付
          setShowModal(true);
          setModalInfo({
            title: '支付取消',
            showRetry: true,
            showBack: true,
          });
          setPayStatus('cancel');
          return;
        }
      }
      setShowModal(true);
      setModalInfo({
        title: '支付失败',
        showRetry: true,
        showBack: true,
      });
      setPayStatus('fail');
      // 支付失败
    } finally {
      Taro.hideLoading();
    }
  };

  useEffect(() => {
    // 判断订单号
    if (!orderSn) {
      setShowModal(true);
      setModalInfo({
        title: '订单号不存在',
        showRetry: false,
        showBack: true,
      });
      setPayStatus('fail');
      return;
    }

    onPay();

    // 处理支付流程
  }, []);

  return (
    <View>
      <Modal isOpened={showModal} onClose={() => setShowModal(false)} closeOnClickOverlay={false}>
        <View className="w-270 bg-white rounded-14 z-2 flex flex-col items-center pt-16">
          <View className="text-16 text-black font-semibold">提示</View>
          <View className="text-12 text-2C2A2D mt-2 mb-16">{modalInfo.title}</View>
          <Divider />

          <View className="flex flex-row justify-between w-270">
            {modalInfo.showBack && (
              <Button
                className="h-44 bg-white pay-button text-16 leading-44 text-007AFF"
                openType="launchApp"
                appParameter={payStatus}
                onClick={() => {
                  setShowModal(false);
                  Taro.reLaunch({
                    url: '/pages/purchase/index',
                  });
                }}
              >
                返回APP
              </Button>
            )}
            {modalInfo.showBack && modalInfo.showRetry && (
              <View className="w-1 h-44 bg-F6F6F6 shrink-0" />
            )}
            {modalInfo.showRetry && (
              <Button
                className="h-44 bg-white pay-button text-16 leading-44 text-007AFF"
                onClick={() => {
                  setShowModal(false);
                  onPay();
                }}
              >
                重新支付
              </Button>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}
