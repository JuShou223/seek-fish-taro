import { emit, useEventBus } from '@/libs/eventBus';
import request from '@/utils/request';
import { navigateBack, navigateTo } from '@/utils/router';
import { showSuccess } from '@/utils/toast';
import Taro, { useRouter } from '@tarojs/taro';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

export interface IAddress {
  id: number; // 地址ID
  userId: number; // 用户ID，users表主键
  sellerId: number; // 商家ID
  countryAddressCode?: string; // 国家代码（可选）
  countryName?: string; // 国家名称（可选）
  provinceAddressCode?: string; // 省代码（可选）
  provinceName?: string; // 省名称（可选）
  cityAddressCode?: string; // 市代码（可选）
  cityName?: string; // 市名称（可选）
  districtAddressCode?: string; // 区代码（可选）
  districtName?: string; // 区名称（可选）
  detailAddress?: string; // 详细地址（可选）
  addressType: number; // 地址类型，0：退货，1：收货
  phoneNumber?: string; // 收退件人手机号（可选）
  name?: string; // 收退件人名称（可选）
  isDefault: number; // 是否是默认地址，0不是，1是
  createdAt: string; // 创建时间（格式：date-time）
  updatedAt: string; // 更新时间（格式：date-time）
  version: number; // 版本
  deleted: number; // 逻辑删除标记，0: 未删除，1: 已删除
  userAddress?: string; // 用户地址（可选）
}

export const useAddressListHook = () => {
  // select: 1 选择地址模式
  // type: 1 收货地址，0 退货地址 默认 1
  const { select, type: _type } = useRouter().params;
  const type = _type === '0' ? 0 : 1;

  const [list, setList] = useState<IAddress[]>([]);
  const [loaded, setLoaded] = useState(false);
  const onlyOneFlg = useRef(false);
  const loading = useRef(false);

  useEventBus('add-address', () => {
    initData();
  });

  const initData = async () => {
    const { err, res } = await request.post<IAddress[]>(
      'member-service/userAddresses/getUserAddresses',
      {
        addressType: type,
      },
    );
    if (res) {
      setList(res);
      if (res.length === 1) {
        onlyOneFlg.current = true;
        if (!res[0].isDefault) {
          handleUpdate({
            ...res[0],
            isDefault: 1,
          });
        }
      } else {
        onlyOneFlg.current = false;
      }
    }
    setLoaded(true);
  };

  useEffect(() => {
    initData();
  }, []);

  const handleDelete = useCallback(
    async (info: IAddress) => {
      console.log('onlyOneFlg', onlyOneFlg.current);
      if (onlyOneFlg.current) {
        showSuccess('请至少保留一个地址');
        return;
      }
      Taro.showModal({
        title: '提示',
        content: '确定删除该地址吗？',
        success: async res => {
          if (res.confirm) {
            loading.current = true;
            Taro.showLoading();
            const { err, res } = await request.post('member-service/userAddresses/delete', {
              id: info.id,
            });
            if (!err) {
              initData();
              showSuccess('删除成功');
            }
            loading.current = false;
            Taro.hideLoading();
          }
        },
      });
    },
    [onlyOneFlg],
  );

  const handleClick = useCallback((info: IAddress) => {
    if (select === '1') {
      // EventBus 发出去
      emit('select-address', { address: info });
      navigateBack();
    }
  }, []);

  const handleAddClick = () => {
    navigateTo({ url: '/pages/order/address/add/index?type=' + type });
  };

  const handleUpdate = async data => {
    const { err, res } = await request.post('member-service/userAddresses/update', data);
    if (!err) {
      initData();
    }
  };

  return {
    list,
    loaded,
    handleDelete,
    handleClick,
    handleAddClick,
  };
};
