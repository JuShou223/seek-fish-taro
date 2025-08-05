/*
 * @Author: bruce
 * @Date: 2024-12-06 11:28:02
 * @FilePath: /seek-fish-taro/src/pages/order/entrusted/detail/components/WuyuBase.tsx
 * @Description:
 */
import SFOrderKeyValueItem from '@/components/SFOrderKeyValueItem';
import { navigateTo } from '@/utils/router';
import { View, Text } from '@tarojs/components';
import classNames from 'classnames';
import React from 'react';
import type { IWuBaseInfo } from '../../types/index';

const WuyuBase: React.FC<{ info: IWuBaseInfo; showEditIcon?: boolean }> = ({
  info = {
    feeVal: '',
    checkBoxVal: [],
    checkBoxLabel: [],
    wuyuBaseInfo: {
      id: 0,
      warehouseName: '',
    },
  },
  showEditIcon = false,
}) => {
  return (
    <View className="box-border w-full px-8 py-12 mt-12 bg-white">
      <View className="w-full">
        <Text className="font-medium text-2C2A2D text-14">物鱼基地服务项目</Text>
      </View>
      <View className="flex flex-row justify-between w-full mt-4">
        {showEditIcon && (
          <View className="w-246">
            <Text className="w-full text-BDBDBD text-10">
              受托过程中若使用了物鱼基地的服务项目，并跟对方确认服务费金额，系统将根据金额结算给物鱼基地
            </Text>
          </View>
        )}

        {showEditIcon && (
          <View
            className="box-border flex flex-row items-center justify-center px-12 mt-8 border border-solid h-19 rounded-4"
            onClick={() => {
              navigateTo({
                url: `/pages/order/entrusted/base/index?feeVal=${info?.feeVal || ''}&checkBoxVal=${JSON.stringify(info?.checkBoxVal || [])}&id=${info?.wuyuBaseInfo?.id || 0}&warehouseName=${info?.wuyuBaseInfo?.warehouseName || []}`,
              });
            }}
          >
            <Text className="text-2C2A2D text-12">修改服务</Text>
          </View>
        )}
      </View>

      <View className="w-full mt-12">
        <SFOrderKeyValueItem
          title="物鱼基地"
          value={info?.wuyuBaseInfo?.warehouseName || '--'}
          isValueType="string"
        />
        <View className={classNames('flex flex-row items-center justify-between')}>
          <View className="flex flex-row items-center">
            <Text className="text-000 text-12">服务项目</Text>
          </View>

          <View className="flex flex-row items-end">
            {info?.checkBoxLabel?.length > 0 && (
              <View className="ml-4">
                <Text className="font-semibold text-black text-12">
                  {info?.checkBoxLabel.toString().replace(',', '、')}
                </Text>
              </View>
            )}
            {info?.checkBoxLabel?.length <= 0 && (
              <View className="ml-4">
                <Text className="font-semibold text-black text-12">--</Text>
              </View>
            )}
          </View>
        </View>
      </View>
    </View>
  );
};

export default React.memo(WuyuBase);
