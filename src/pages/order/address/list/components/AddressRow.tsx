/*
 * @Author: bruce
 * @Date: 2025-01-20 21:12:24
 * @FilePath: /seek-fish-taro/src/pages/order/address/list/components/AddressRow.tsx
 * @Description:
 */
import React from 'react';
import Taro from '@tarojs/taro';
import { View, Image, Text, Button } from '@tarojs/components';
import Divider from '@/components/base/Divider';
import type { ITouchEvent } from '@tarojs/components/types/common';
import { hoverWhite, hoverOpacity } from '@/style/tools';

import { navigateTo, navigateWithParams } from '@/utils/router';
import { IGlobalComponent } from '@/types/global';
import { IAddress } from '@/pages/order/address/hook';

interface IAddressRowProps extends IGlobalComponent {
  info?: IAddress;
  onDelete: (info: IAddress) => void;
  onClick: (info: IAddress) => void;
}

const AddressRow: React.FC<IAddressRowProps> = ({ info, onDelete, onClick }) => {
  const handleEditClick = (e: ITouchEvent) => {
    e.stopPropagation?.();
    navigateWithParams('/pages/order/address/add/index', {
      id: info!.id,
      type: info!.addressType,
    });
  };

  const handleDeleteClick = (e: ITouchEvent) => {
    e.stopPropagation?.();
    onDelete(info!);
    // Taro.showModal({
    //   title: '提示',
    //   content: '确定删除该地址吗？',
    //   success: res => {
    //     if (res.confirm) {
    //     }
    //   },
    // });
  };

  const handleRowClick = (e: ITouchEvent) => {
    onClick(info!);
  };
  if (!info) return null;

  const address = info.cityName
    ? `${info.provinceName} ${info.cityName} ${info.districtName} ${info.detailAddress}`
    : `${info.provinceName} ${info.districtName} ${info.detailAddress}`;

  return [
    <View
      onClick={handleRowClick}
      key="address-row"
      className="box-border flex flex-col px-12 py-12 bg-white h-105"
      {...hoverWhite}
    >
      <View className="flex flex-row items-center">
        <View className="mr-16 font-semibold text-14 text-2C2A2D">{info.name}</View>
        <View className="font-semibold text-14 text-2C2A2D">{info.phoneNumber}</View>
      </View>
      <Text className="mt-8 text-14 text-2C2A2D">{address?.replace(/\n/g, '')}</Text>
      <View className="flex flex-row items-center justify-between mt-12">
        <View>
          {info.isDefault === 1 && (
            <View className="flex flex-row items-center justify-center w-48 h-14 bg-FFF4DF">
              <Text className="text-10 text-B0783D">默认地址</Text>
            </View>
          )}
        </View>
        <View className="flex flex-row">
          <View
            {...hoverOpacity}
            className="flex flex-row items-center justify-center mr-10 w-37 h-21 rounded-2 bg-F3F5F7 text-12 text-2C2A2D"
            onClick={handleDeleteClick}
          >
            删除
          </View>
          <View
            {...hoverOpacity}
            className="flex flex-row items-center justify-center w-37 h-21 rounded-2 bg-F3F5F7 text-12 text-2C2A2D"
            onClick={handleEditClick}
          >
            编辑
          </View>
        </View>
      </View>
    </View>,
    <Divider key="address-divider" />,
  ];
};

export default React.memo(AddressRow);
