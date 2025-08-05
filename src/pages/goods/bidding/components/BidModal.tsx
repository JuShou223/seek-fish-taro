/*
 * @Date: 2025-08-04 21:28:13
 * @LastEditors: 徐一鸣
 * @LastEditTime: 2025-08-05 10:40:23
 * @Description:
 */
/*
 * @Date: 2025-08-04 21:28:13
 * @LastEditors: 徐一鸣
 * @LastEditTime: 2025-08-05 09:56:14
 * @Description:
 */
import Modal from '@/components/base/Modal';
import { isWeapp } from '@/utils/platform';
import { View, Text, Input } from '@tarojs/components';
import React, { useEffect, useState, useCallback } from 'react';
import request from '@/utils/request';
import { showError, showSuccess } from '@/utils/toast';

interface BidModalProps {
  isOpen: boolean;
  selectedItem: {
    id: number;
    currentPrice?: number;
    startPrice?: number;
  } | null;
  // bidAmount: string;
  // onBidAmountChange: (amount: string) => void;
  onConfirm: () => void;
  onClose: () => void;
}
const BidModal: React.FC<BidModalProps> = ({
  isOpen,
  selectedItem,
  // bidAmount,
  // onBidAmountChange,
  onConfirm,
  onClose,
}) => {
  const [errorMessage, setErrorMessage] = useState(''); // 兼容rn Toast弹框会被挡住问题
  const [bidAmount, setBidAmount] = useState('');
  const handleBid = useCallback(async () => {
    setErrorMessage(''); // 提交前清空错误
    if (!selectedItem?.id) {
      // showError('竞拍 ID 不存在');
      setErrorMessage('竞拍 ID 不存在');
      return;
    }
    if (!bidAmount) {
      // showError('请输入出价金额');
      setErrorMessage('请输入出价金额');
      return;
    }
    try {
      // setLoading(true);
      const response = await request.post('goods-service/bidding/bidding', {
        id: selectedItem.id,
        price: Number(bidAmount),
      });
      console.log('🚀 ~ handleBid ~ response:', response);
      if (response.err) {
        // showError(response.err.msg || '出价失败');
        setErrorMessage(response.err.msg || '出价失败');
        return;
      } else if (response.res) {
        onConfirm();
        showSuccess('出价成功'); // 你 showError 是通用提示，这里可以考虑改成 showSuccess
      }
      // initData(); // 出价后刷新竞拍详情
    } catch (error) {
      console.error(error);
      // showError('出价失败');
      setErrorMessage('出价失败');
    } finally {
      // setLoading(false);
    }
  }, [selectedItem, bidAmount]);

  if (isWeapp && !isOpen) {
    return null;
  }
  return (
    <Modal
      title="出价"
      isOpened={isOpen}
      onClose={() => {
        setBidAmount('');
        setErrorMessage('');
        onClose();
      }}
      onConfirm={handleBid}
      confirmText="确认"
      enableClose={false}
    >
      <View className="bg-white rounded-12 w-300 mx-16 p-24">
        {/* 商品信息 */}
        <View className="mb-24">
          {/* <Text className="text-16 font-medium text-black mb-8">{selectedItem?.title}</Text> */}
          <Text className="text-14 text-1E40AF">
            当前价: ¥{(selectedItem?.currentPrice || selectedItem?.startPrice)?.toLocaleString()}
          </Text>
        </View>
        {/* 出价输入框 */}
        <View className="mb-8">
          <Text className="text-14 text-gray-700 mb-8">出价金额</Text>
          <View className="border border-solid border-gray-200 rounded-8 px-12 py-12 flex flex-row items-center">
            <Text className="text-16 text-gray-500 mr-8">¥</Text>
            <Input
              value={bidAmount}
              onInput={e => setBidAmount(e.detail.value)}
              placeholder="请输入出价金额"
              type="number"
              className="flex-1 text-16"
            />
          </View>
        </View>
        {/* 错误提示 */}
        {errorMessage && <Text className="text-F53F3F text-12 mt-4">{errorMessage}</Text>}
      </View>
    </Modal>
  );
};

export default React.memo(BidModal);
