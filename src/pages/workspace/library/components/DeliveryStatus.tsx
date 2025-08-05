/*
 * @Author: bruce
 * @Date: 2025-01-28 17:29:11
 * @FilePath: /seek-fish-taro/src/pages/workspace/library/components/DeliveryStatus.tsx
 * @Description:
 */
import { ConsignmentGoodsStatus, ConsignmentGoodsStatusMap } from '@/constants/library';
import { ISaleGoodsItem } from '@/pages/sale/hook';
import { View } from '@tarojs/components';
import classNames from 'classnames';
import React from 'react';

interface ICheckedSaleGoodsItem extends ISaleGoodsItem {
  checked?: boolean;
}

interface IProps {
  item: ICheckedSaleGoodsItem;
}

const DeliveryStatus: React.FC<IProps> = ({ item }) => {
  return (
    <View
      className={classNames('h-18 px-4 py-2', 'flex flex-row items-center', {
        'bg-F2F3F5':
          item.consignmentStatus === null ||
          item.consignmentStatus === ConsignmentGoodsStatus.WAIT_SHIP,
        // 'bg-E8FFEA': item.consignmentStatus === ConsignmentGoodsStatus.WAIT_SHIP,
        'bg-EAFCD5': item.consignmentStatus === ConsignmentGoodsStatus.WAIT_RECEIVE,
        'bg-FFF7E8': item.consignmentStatus === ConsignmentGoodsStatus.COMPLETED,
        'bg-FFECE8': item.consignmentStatus === ConsignmentGoodsStatus.CANCELED,
      })}
    >
      <View
        className={classNames('text-10', {
          'text-86909C':
            item.consignmentStatus === null ||
            item.consignmentStatus === ConsignmentGoodsStatus.WAIT_SHIP,
          // 'text-00B42A': item.consignmentStatus === ConsignmentGoodsStatus.WAIT_SHIP,
          'text-5CC62E': item.consignmentStatus === ConsignmentGoodsStatus.WAIT_RECEIVE,
          'text-FF7D00': item.consignmentStatus === ConsignmentGoodsStatus.COMPLETED,
          'text-F53F3F': item.consignmentStatus === ConsignmentGoodsStatus.CANCELED,
        })}
      >
        {item.consignmentStatus === null
          ? '未寄售'
          : ConsignmentGoodsStatusMap[item.consignmentStatus]}
      </View>
    </View>
  );
};

export default React.memo(DeliveryStatus);
