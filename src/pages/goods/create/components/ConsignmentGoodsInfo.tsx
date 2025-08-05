import Divider from '@/components/base/Divider';
import SvgImage from '@/components/base/SvgImage';
import SFKeyValue from '@/components/SFKeyValue';
import SFListPicker from '@/components/SFListPicker';
import { useEventBus } from '@/libs/eventBus';
import Block from '@/pages/goods/create/components/Block';
import Title from '@/pages/goods/create/components/Title';
import { useConsignmentHook } from '@/pages/goods/create/hook';
import { useGoodsStore } from '@/store';
import { useConsignmentStore } from '@/store/consignment';
import { hoverOpacity } from '@/style/tools';
import { navigateTo } from '@/utils/router';
import { showInfo } from '@/utils/toast';
import { View, Text } from '@tarojs/components';
import Taro from '@tarojs/taro';
import React, { useCallback, useEffect, useMemo, useState } from 'react';

const ConsignmentGoodsInfo: React.FC<any> = () => {
  const [showPickerType, setShowPickerType] = useState<0 | 1 | 2 | 3>(0);
  const [pickerIndex, setPickerIndex] = useState<number>(0);

  const consignmentStore = useConsignmentStore();

  const { sellerInfoList, wuyuHomeInfoList, wuyuPersonnelList, defaultAddress } =
    useConsignmentHook();

  const address = useMemo(() => {
    return consignmentStore.address || defaultAddress;
  }, [defaultAddress, consignmentStore.address]);

  // 监听地址
  useEventBus('select-address', ({ address: _address }) => {
    useConsignmentStore.setState({
      address: _address,
      refundAddressId: _address.id,
    });
  });

  useEffect(() => {
    if (defaultAddress && !consignmentStore.refundAddressId) {
      useConsignmentStore.setState({
        address: defaultAddress,
        refundAddressId: defaultAddress.id,
      });
    }
  }, [defaultAddress]);

  const deliveryAddress = useMemo(() => {
    return consignmentStore.wyBaseAddress || consignmentStore.commissionAddress;
  }, [consignmentStore.commissionAddress, consignmentStore.wyBaseAddress]);

  const handlePickerCancel = useCallback(() => {
    setPickerIndex(0);
    setShowPickerType(0);
  }, []);

  const handlePickerConfirm = useCallback(
    (item: any) => {
      if (showPickerType === 1) {
        // 受托方
        const { consignmentAddressesDto } = item;

        const _address = consignmentAddressesDto
          ? {
              userAddress: consignmentAddressesDto?.userAddress,
              name: consignmentAddressesDto?.name,
              phoneNumber: consignmentAddressesDto?.phoneNumber,
              id: consignmentAddressesDto?.id,
            }
          : undefined;

        useConsignmentStore.setState({
          commissionUserId: item.userId,
          commissionName: item.storeName,
          commissionStoreId: item.id,
          commissionStoreName: item.storeName,
          commissionLogo: item.storeLogo,
          commissionAddressId: consignmentAddressesDto?.id,
          commissionAddress: _address,
        });
      } else if (showPickerType === 2) {
        // 管理方
        useConsignmentStore.setState({
          wyaseId: item.id,
          wyBaseName: item.warehouseName,
          wyBaseAddress: {
            userAddress: item.detailedAddress,
            name: item.recipientName,
            phoneNumber: item.contactPhone,
          },
        });
      } else {
        // 业务人员
        useConsignmentStore.setState({
          businessNo: item.jobNumber,
          businessName: item.name,
        });
      }

      setShowPickerType(0);
    },
    [showPickerType],
  );

  // 受托信息
  const renderBlock1 = () => {
    return (
      <Block className="mt-12">
        <View className="flex flex-row items-center">
          <SvgImage name="svg_goods_goods-info" className="w-20 h-20" />
          <Title required={false} className="ml-2">
            受托信息
          </Title>
        </View>
        <View className="text-12 text-BDBDBD my-12">
          至少需选择一个受托方（直接受托进行销售）或管理方（受托管理，并由其自行分配受托方）
        </View>
        <SFKeyValue
          title="受托方"
          value={consignmentStore.commissionStoreName}
          onClick={() => {
            if (consignmentStore.commissionStoreId) {
              // 已选择 计算是第几个
              const index = sellerInfoList.findIndex(
                item => item.id === consignmentStore.commissionStoreId,
              );
              setPickerIndex(index >= 0 ? index : 0);
            }

            setShowPickerType(1);
          }}
        />
        <SFKeyValue
          title="管理方"
          value={consignmentStore.wyBaseName}
          onClick={() => {
            if (consignmentStore.wyaseId) {
              // 已选择 计算是第几个
              const index = wuyuHomeInfoList.findIndex(
                item => item.id === consignmentStore.wyaseId,
              );
              setPickerIndex(index >= 0 ? index : 0);
            }

            setShowPickerType(2);
          }}
        />
        <SFKeyValue
          required
          title="业务人员"
          value={
            consignmentStore.businessNo
              ? `${consignmentStore.businessNo} (${consignmentStore.businessName})`
              : ''
          }
          onClick={() => {
            if (consignmentStore.businessNo) {
              // 已选择 计算是第几个
              const index = wuyuPersonnelList.findIndex(
                item => item.jobNumber === consignmentStore.businessNo,
              );
              setPickerIndex(index >= 0 ? index : 0);
            }
            setShowPickerType(3);
          }}
        />
      </Block>
    );
  };

  const renderAddressSelect = () => {
    return address ? (
      <View
        key="select-address"
        className="w-full py-12 flex flex-col py-12"
        onClick={() => navigateTo({ url: '/pages/order/address/list/index?select=1&type=0' })}
        {...hoverOpacity}
      >
        <View className="flex flex-row items-center">
          <SvgImage name="svg_goods_order_location" className="w-12 h-12" />
          <View className="ml-6 text-14 text-2C2A2D font-medium">{address.name}</View>
          <View className="ml-6 text-14 text-2C2A2D font-medium ml-12">{address.phoneNumber}</View>
        </View>
        <View className="flex flex-row justify-between items-center">
          <Text numberOfLines={1} className="text-14 text-2C2A2D ellipsis-single-line mr-12">
            {address.userAddress?.replace(/\n/g, '')}
          </Text>
          <SvgImage name="svg_right-arrow" className="h-12 w-7 shrink-0" />
        </View>
      </View>
    ) : (
      <View
        key="select-address"
        {...hoverOpacity}
        className="flex flex-row items-center justify-between w-full py-12"
        onClick={() => navigateTo({ url: '/pages/order/address/list/index?select=1&type=0' })}
      >
        <Text className="text-14 text-BDBDBD">请选择</Text>
        <SvgImage name="svg_right-arrow" className="h-12 w-7" />
      </View>
    );
  };

  const renderBlock2 = () => {
    return (
      <Block className="mt-12">
        <View className="flex flex-row items-center">
          <SvgImage name="svg_goods_goods-info" className="w-20 h-20" />
          <Title required={false} className="ml-2">
            寄货信息
          </Title>
        </View>
        <View className="flex flex-row items-center my-12">
          <View className="text-16 text-2C2A2D font-medium">收货地址</View>
          <View className="text-12 text-BDBDBD mx-12">
            {deliveryAddress ? '请将商品寄到以下收货地址' : '选择受托方或管理方后提供'}
          </View>
          {deliveryAddress && (
            <View
              {...hoverOpacity}
              onClick={() => {
                Taro.setClipboardData({
                  data: `${deliveryAddress.name} ${deliveryAddress.phoneNumber} \n ${deliveryAddress.userAddress}`, //要被复制的内容
                });
              }}
            >
              <SvgImage name="color_enable_svg_copy" className="w-12 h-12" color="#BDC5CD" />
            </View>
          )}
        </View>

        {deliveryAddress ? (
          <>
            <View className="flex flex-row items-center mb-8">
              <View className="text-14 text-2C2A2D">{deliveryAddress?.name}</View>
              <View className="text-14 text-2C2A2D ml-12">{deliveryAddress?.phoneNumber}</View>
            </View>
            <View className="flex flex-row justify-between items-center">
              <Text numberOfLines={1} className="text-14 text-2C2A2D">
                {deliveryAddress?.userAddress?.replace(/\n/g, '')}
              </Text>
            </View>
          </>
        ) : (
          <View className="w-full h-23" />
        )}
        <Divider className="mt-12" />
        <View className="flex flex-row items-center my-12">
          <View className="text-16 text-2C2A2D font-medium">退货地址</View>
          <View className="text-12 text-BDBDBD mx-12">当商品质量有问题，按将以下地址退货</View>
        </View>
        {renderAddressSelect()}
        <Divider />
      </Block>
    );
  };

  return (
    <View className="w-full px-8 flex flex-col box-border">
      {renderBlock1()}
      {renderBlock2()}
      <SFListPicker
        showClear={showPickerType === 1 || showPickerType === 2}
        currentIndex={pickerIndex}
        onClear={() => {
          if (showPickerType === 1) {
            // 受托方
            useConsignmentStore.setState({
              commissionUserId: undefined,
              commissionName: undefined,
              commissionStoreId: undefined,
              commissionStoreName: undefined,
              commissionLogo: undefined,
              commissionAddressId: undefined,
              commissionAddress: undefined,
            });
          } else if (showPickerType === 2) {
            // 管理方
            useConsignmentStore.setState({
              wyaseId: undefined,
              wyBaseName: undefined,
              wyBaseAddress: undefined,
            });
          }
        }}
        show={showPickerType !== 0}
        list={
          showPickerType === 1
            ? sellerInfoList
            : showPickerType === 2
              ? wuyuHomeInfoList
              : wuyuPersonnelList
        }
        onConfirm={handlePickerConfirm}
        onCancel={handlePickerCancel}
        rowKey={
          showPickerType === 1
            ? 'storeName'
            : showPickerType === 2
              ? 'warehouseName'
              : 'jobNumberName'
        }
      />
    </View>
  );
};

export default React.memo(ConsignmentGoodsInfo);
