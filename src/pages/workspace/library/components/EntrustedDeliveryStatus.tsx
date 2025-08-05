/*
 * @Author: bruce
 * @Date: 2025-01-28 17:29:24
 * @FilePath: /seek-fish-taro/src/pages/workspace/library/components/EntrustedDeliveryStatus.tsx
 * @Description:
 */
import { ConsignmentGoodsStatus, ConsignmentGoodsStatusMap } from '@/constants/library';
import { ISaleGoodsItem } from '@/pages/sale/hook';
import { View } from '@tarojs/components';
import classNames from 'classnames';
import React, { useMemo } from 'react';

interface ICheckedSaleGoodsItem extends ISaleGoodsItem {
  checked?: boolean;
}

interface IProps {
  item: ICheckedSaleGoodsItem;
  isEntrustedWaitReceive: boolean;
}

const EntrustedDeliveryStatus: React.FC<IProps> = ({ item, isEntrustedWaitReceive }) => {
  if (!isEntrustedWaitReceive) {
    // 寄售中 已取消 已完成
    return null;
  }
  return (
    <View className={classNames('h-18 px-4 py-2', 'flex flex-row items-center', 'bg-EAFCD5')}>
      <View className={classNames('text-10', 'text-5CC62E')}>在途</View>
    </View>
  );
};

export default React.memo(EntrustedDeliveryStatus);
