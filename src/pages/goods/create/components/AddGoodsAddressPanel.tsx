import SFAddressPicker from '@/components/SFAddressPicker';
import { useGoodsStore } from '@/store';
import React, { useCallback, useState } from 'react';

const AddGoodsAddressPanel: React.FC<any> = () => {
  const setGoodsState = useGoodsStore(state => state.setState);
  const showAddressPopup = useGoodsStore(state => state.showAddressPopup);

  const handleClose = useCallback(() => {
    setGoodsState({ showAddressPopup: false });
  }, []);

  const handleAddressChange = useCallback(({ value }: any) => {
    if (value?.length > 0) {
      const [province, city, area] = value;
      setGoodsState({
        addressDto: {
          provinceCode: province.addressCode,
          provinceName: province.name,
          cityCode: city.addressCode,
          cityName: city.name,
          areaCode: area.addressCode,
          areaName: area.name,
        },
      });
    }
  }, []);

  return (
    <SFAddressPicker
      show={showAddressPopup}
      onConfirm={handleAddressChange}
      onCancel={handleClose}
    />
  );
};

export default React.memo(AddGoodsAddressPanel);
