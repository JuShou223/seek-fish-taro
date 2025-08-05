/*
 * @Author: bruce
 * @Date: 2024-08-15 21:04:58
 * @FilePath: /seek-fish-taro/src/pages/order/componnets/LogisticInfo.tsx
 * @Description: 物流信息
 */
import React, { useEffect, useMemo, useState } from 'react';
import { View, Text } from '@tarojs/components';
import { navigateTo } from '@/utils/router';
import SvgImage from '@/components/base/SvgImage';
import SFTextOverflow from '@/components/SFTextOverflow';
import classNames from 'classnames';
import { PACKAGE_TYPE_ENUM } from '../types';

interface ILogisticInfoProps {
  info;
}

const LogisticInfo: React.FC<ILogisticInfoProps> = ({ info }) => {
  const status = info?.tradeOrderShippingDto?.nodeList[0]?.status;
  const context = info?.tradeOrderShippingDto?.nodeList[0]?.context;
  return (
    info?.tradeOrderShippingDto && (
      <View
        className="box-border flex flex-row items-center h-24 px-5 mb-6 bg-F5F5F5"
        onClick={() => {
          navigateTo({
            url: `/pages/order/logistics/index?orderNo=${info?.orderNo}&shippingNo=${info?.shippingNo}&shippingCompanyCode=${info?.shippingCompanyCode}&packageType=${PACKAGE_TYPE_ENUM.SELLER_PACKAGE}`,
          });
        }}
      >
        {!info?.shippingNo ? (
          <SvgImage name="svg_qianshou" className="h-12 w-17" />
        ) : (
          <SvgImage name="svg_logistics_logistics" className="h-12 w-17" />
        )}
        <Text className="mx-4 font-medium text-2C2A2D text-12">{status}</Text>
        <SFTextOverflow
          content={`${context}`}
          line={1}
          className={classNames(
            'font-medium text-2C2A2D text-12',
            status.length < 6 ? 'w-270' : '',
            status.length >= 6 ? 'w-220' : '',
          )}
        />
        <SvgImage name="svg_right-arrow" className="w-6 h-12" />
      </View>
    )
  );
};

export default React.memo(LogisticInfo);
