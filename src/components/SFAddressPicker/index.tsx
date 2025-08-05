/*
 * @Author: bruce
 * @Date: 2024-08-28 13:30:40
 * @FilePath: /seek-fish-taro/src/components/SFAddressPicker/index.tsx
 * @Description:
 */
import { View, PickerView, PickerViewColumn, Text } from '@tarojs/components';
import React, { useEffect, useState, useRef, useMemo } from 'react';
import FloatLayout from '@/components/base/FloatLayout';
import request from '@/utils/request';
import SFButton from '@/components/SFButton';
import { bottomSafeArea, px2pix } from '@/utils/screen';
import type { IAddressItem } from './types/index';

interface IAddressPickerPopup {
  show: boolean;
  title?: string;
  onCancel: any;
  onConfirm: any;
  hideDistricts?: boolean;
  value?: number[];
}

const SFAddressPicker: React.FC<IAddressPickerPopup> = ({
  show = false,
  title = '请选择',
  onCancel,
  onConfirm,
  hideDistricts,
  value,
}) => {
  const [localVal, setLocalValue] = useState([0, 0, 0]);
  const [provinces, setProvinces] = useState<IAddressItem[]>([]);
  const [cities, setCities] = useState<IAddressItem[]>([]);
  const [districts, setDistricts] = useState<IAddressItem[]>([]);
  const prevDataRef = useRef<number[]>([0, 0, 0]);

  const onGetProvinces = async () => {
    const { res, err } = await request.post('merchant-service/addressData/cascade/list', {
      parentCode: 'CN',
    });
    if (res) {
      setProvinces(res);
      const { addressCode } = res[0];
      onGetCities(addressCode);
    }
  };

  const onGetCities = async (addressCode: string) => {
    const { res, err } = await request.post('merchant-service/addressData/cascade/list', {
      parentCode: addressCode,
    });
    if (res) {
      setCities(res);
      const { addressCode: cityAddressCode } = res[0];
      onGetDistricts(cityAddressCode);
    }
  };

  const onGetDistricts = async (addressCode: string) => {
    const { res, err } = await request.post('merchant-service/addressData/cascade/list', {
      parentCode: addressCode,
    });
    if (res) {
      setDistricts(res);
    }
  };

  const handleChange = (val: number[]) => {
    setLocalValue(val || []);
  };

  const handleConfirm = () => {
    console.log('localVal:', localVal);
    const [provinceIndex, cityIndex, districtIndex] = localVal;
    onConfirm({
      value: [provinces[provinceIndex], cities[cityIndex], districts[districtIndex]],
      localVal, // 回显
    });
    onPanelClose();
  };

  useEffect(() => {
    if (!show) return;
    const provinceIndex = localVal[0];
    const cityIndex = localVal[1];
    if (prevDataRef.current[0] !== provinceIndex) {
      // 省变化
      const provinceItem = provinces[provinceIndex];
      onGetCities(provinceItem.addressCode);
      handleChange([provinceIndex, 0, 0]);
    } else if (
      // 省不变化，市变化
      prevDataRef.current[0] === provinceIndex &&
      prevDataRef.current[1] !== cityIndex
    ) {
      const cityItem = cities[cityIndex];
      onGetDistricts(cityItem.addressCode);
      handleChange([provinceIndex, cityIndex, 0]);
    }
    prevDataRef.current = localVal;
  }, [localVal]);

  useEffect(() => {
    if (show) {
      onGetProvinces();
    }
  }, [show]);

  const onPanelClose = () => {
    console.log('🚀 ~ onPanelClose ~ onPanelClose:');
    onCancel();
    setLocalValue([0, 0, 0]);
    prevDataRef.current = [0, 0, 0];
  };

  const floatLayoutHeight = useMemo(() => {
    const bottomHeight = bottomSafeArea() > 0 ? bottomSafeArea() : 20;
    // 每个区域叠加的高度
    const popupHeight = px2pix(346, 1) + bottomHeight;
    return popupHeight;
  }, []);

  const renderColumn = (list: any[], index: number) => {
    return (
      <PickerViewColumn key={index}>
        {list.map(item => {
          return (
            <View key={item.id} className="flex flex-row items-center justify-center text-14">
              {item.name}
            </View>
          );
        })}
      </PickerViewColumn>
    );
  };

  const renderProvincesColumn = () => renderColumn(provinces, 0);
  const renderCitiesColumn = () => renderColumn(cities, 1);
  const renderDistrictsColumn = () => renderColumn(districts, 2);

  const columnList: any[] = [];

  columnList.push(renderProvincesColumn);
  columnList.push(renderCitiesColumn);
  if (!hideDistricts) {
    columnList.push(renderDistrictsColumn);
  }

  return (
    <FloatLayout
      isOpened={show}
      onClose={onPanelClose}
      height={floatLayoutHeight}
      showCloseIcon={false}
    >
      <View className="box-border w-full bg-white rounded-t-8">
        <View className="box-border flex flex-row items-center justify-center w-full h-48 py-12">
          <Text className="font-medium text-000 text-16">{title}</Text>
        </View>
        <PickerView
          className="h-244"
          style="width: 100%;"
          indicatorClass="h-40 text-2C2A2D font-medium "
          value={localVal}
          onChange={val => handleChange(val.detail.value)}
        >
          {columnList.map(item => item())}
          {/* <PickerViewColumn>
            {provinces.map(item => {
              return (
                <View key={item.id} className="flex flex-row items-center justify-center text-14">
                  {item.name}
                </View>
              );
            })}
          </PickerViewColumn>
          <PickerViewColumn>
            {cities.map(item => {
              return (
                <View key={item.id} className="flex flex-row items-center justify-center text-14">
                  {item.name}
                </View>
              );
            })}
          </PickerViewColumn>
          {hideDistricts ? null : (
            <PickerViewColumn>
              {districts.map(item => {
                return (
                  <View key={item.id} className="flex flex-row items-center justify-center text-14">
                    {item.name}
                  </View>
                );
              })}
            </PickerViewColumn>
          )} */}
        </PickerView>

        <View className="box-border absolute flex flex-row items-center w-full px-12 top-292 h-54 z-1">
          <SFButton type="black" onClick={handleConfirm}>
            确认
          </SFButton>
        </View>
      </View>
    </FloatLayout>
  );
};

export default SFAddressPicker;
