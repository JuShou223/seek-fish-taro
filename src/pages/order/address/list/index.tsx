import { useCallback, useState } from 'react';
import { View, Image, Text, ScrollView } from '@tarojs/components';
import SFLayout from '@/layouts';
import SFButton from '@/components/SFButton';
import { IAddress, useAddressListHook } from '@/pages/order/address/hook';
import AddressRow from '@/pages/order/address/list/components/AddressRow';
import { ListRenderItemInfo } from 'react-native';
import SFListView from '@/components/SFListView';
import { showError, showSuccess } from '@/utils/toast';

export default function AddressList() {
  const { list, handleDelete, handleClick, handleAddClick, loaded } = useAddressListHook();

  const _handleDelete = useCallback(
    async (info: IAddress) => {
      handleDelete(info);
    },
    [handleDelete],
  );

  const renderItem = useCallback(({ item, index }: ListRenderItemInfo<IAddress>) => {
    return <AddressRow key={item.id} info={item} onDelete={_handleDelete} onClick={handleClick} />;
  }, []);

  return (
    <SFLayout
      showNavigation
      navigationOptions={{ title: '地址库', showLeftIcon: true, leftIcon: 'back' }}
    >
      <SFListView
        className="w-full px-16 box-border"
        list={list}
        loaded={loaded}
        topHeight={84}
        renderItem={renderItem}
        emptyProps={{
          text: '暂无地址',
          imageSizeClassName: 'w-99 h-67',
          image: 'svg_empty_address-empty',
        }}
      />

      <View className="w-screen h-84 bg-FAFAFA px-16 pt-16 box-border">
        <SFButton type="black" onClick={handleAddClick}>
          添加地址
        </SFButton>
      </View>
    </SFLayout>
  );
}
