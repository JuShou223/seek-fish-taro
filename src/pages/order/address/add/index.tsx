import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Taro, { useRouter } from '@tarojs/taro';
import { View, Image, Text, Input } from '@tarojs/components';
import classNames from 'classnames';
import SFLayout from '@/layouts';
import Divider from '@/components/base/Divider';
import SFButton from '@/components/SFButton';
import { navigateBack } from '@/utils/router';
import SFKeyInput from '@/components/SFKeyInput';
import SFKeyValue from '@/components/SFKeyValue';
import { isRN, isWeapp } from '@/utils/platform';
import SFAddressPicker from '@/components/SFAddressPicker';
import request from '@/utils/request';
import { emit } from '@/libs/eventBus';
import { IAddress } from '@/pages/order/address/hook';
import KeyTextarea from '@/components/SFKeyTextarea';
import SvgImage from '@/components/base/SvgImage';
import { showError } from '@/utils/toast';

interface IAddressReq {
  id?: number;
  countryAddressCode: string; // 国家代码
  countryName: string; // 国家名称
  provinceAddressCode: string; // 省代码
  provinceName: string; // 省名称
  cityAddressCode: string; // 市代码
  cityName: string; // 市名称
  districtAddressCode: string; // 区代码
  districtName: string; // 区名称
  detailAddress: string; // 详细地址
  addressType: number; // 地址类型 0：退货，1：收货
  phoneNumber: string; // 收退件人手机号
  name: string; // 收退件人名称
  isDefault: number; // 是否是默认地址 0 不是 1 是
}

export default function AddAddress() {
  const { id: _id, type: _type } = useRouter().params;
  const id = Number(_id || '');
  const type = _type === '0' ? 0 : 1;
  const [name, setName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [address, setAddress] = useState('');
  const [detailAddress, setDetailAddress] = useState('');
  const [defaultAddress, setDefaultAddress] = useState(false);
  const isLoading = useRef(false);

  const body = useRef<Partial<IAddressReq>>({});

  const initData = async () => {
    if (id) {
      // Taro.showLoading();
      // 编辑地址
      const { err, res } = await request.get<IAddress>('member-service/userAddresses/get', {
        id,
      });
      if (res) {
        setName(res.name || '');
        setPhoneNumber(res.phoneNumber || '');
        if (res.cityName === '市辖区') {
          setAddress(`${res.provinceName} ${res.districtName}`);
        } else {
          setAddress(`${res.provinceName} ${res.cityName} ${res.districtName}`);
        }
        setDetailAddress(res.detailAddress || '');
        setDefaultAddress(res.isDefault === 1);
        body.current = {
          id,
          countryAddressCode: res.countryAddressCode || '',
          countryName: res.countryName || '',
          provinceAddressCode: res.provinceAddressCode || '',
          provinceName: res.provinceName || '',
          cityAddressCode: res.cityAddressCode || '',
          cityName: res.cityName === '市辖区' ? '' : res.cityName || '',
          districtAddressCode: res.districtAddressCode || '',
          districtName: res.districtName || '',
          detailAddress: res.detailAddress || '',
          addressType: res.addressType || 1,
          phoneNumber: res.phoneNumber || '',
          name: res.name || '',
          isDefault: res.isDefault || 0,
        };
      }
      // Taro.hideLoading();
    }
  };

  useEffect(() => {
    initData();
  }, [id]);

  // popup
  const [addressPopupShow, setAddressPopupShow] = useState<boolean>(false);

  const buttonDisabled = useMemo(() => {
    return !name || !phoneNumber || !address || !detailAddress;
  }, [name, phoneNumber, address, detailAddress]);

  const handleSaveClick = async () => {
    if (buttonDisabled) {
      return;
    }
    if (isLoading.current) return;
    isLoading.current = true;
    Taro.showLoading();

    Taro.hideLoading();
    isLoading.current = false;

    const _body = {
      ...body.current,
      detailAddress,
      addressType: type,
      phoneNumber,
      name,
      isDefault: defaultAddress ? 1 : 0,
    };

    const { err, res } = await request.post(
      id ? 'member-service/userAddresses/update' : 'member-service/userAddresses/add',
      _body,
    );

    if (!err) {
      Taro.showToast({
        title: '保存成功',
        icon: 'success',
        duration: 2000,
      });
      emit('add-address');
      setTimeout(() => {
        navigateBack();
      }, 1000);
    }
  };

  const handlePhoneNumber = (val: string) => {
    if (val?.length > 11) {
      showError('手机号不能超过11位');
      return false;
    }
    setPhoneNumber(val);
  };

  const handleAddressChange = ({ value }: { value: any[] }) => {
    const [_province, _city, _district] = value;
    if (_city.name === '市辖区') {
      setAddress(`${_province.name} ${_district.name}`);
    } else {
      setAddress(`${_province.name} ${_city.name} ${_district.name}`);
    }

    body.current.provinceAddressCode = _province.addressCode;
    body.current.provinceName = _province.name;

    body.current.cityAddressCode = _city.addressCode;
    body.current.cityName = _city.name === '市辖区' ? '' : _city.name;

    body.current.districtAddressCode = _district.addressCode;
    body.current.districtName = _district.name;
  };

  return (
    <SFLayout
      showNavigation
      navigationOptions={{ title: '地址库', showLeftIcon: true, leftIcon: 'back' }}
    >
      <View className="box-border flex flex-col w-screen px-16">
        <SFKeyInput
          title="收货人"
          value={name}
          onInput={setName}
          placeholder="请填写姓名"
          size="normal"
          className="mt-12"
        />
        <SFKeyInput
          type="number"
          title="手机号"
          value={phoneNumber}
          onInput={value => {
            handlePhoneNumber(value);
          }}
          placeholder="请填写手机号"
          size="normal"
          className="mt-12"
        />
        <SFKeyValue
          title="所在地区"
          size="normal"
          className="mt-12"
          onClick={() => setAddressPopupShow(true)}
          value={address}
        />
        <KeyTextarea
          type="textarea"
          title="详细地址"
          placeholder="街道、楼牌号等  "
          value={detailAddress}
          onChange={setDetailAddress}
        />
        <Divider />
        <View
          className="flex flex-row items-center h-32"
          onClick={() => setDefaultAddress(!defaultAddress)}
        >
          {defaultAddress && (
            <View className="w-16 h-16 rounded-full">
              <SvgImage name="svg_selected-round" className="w-16 h-16" />
            </View>
          )}
          {!defaultAddress && (
            <View className="box-border w-16 h-16 border border-solid rounded-full border-D7D7D7" />
          )}
          <Text className="ml-10 text-12 text-2C2A2D">
            {type === 1 ? '默认收货地址' : '默认退货地址'}
          </Text>
        </View>
      </View>
      <View className="box-border absolute bottom-0 left-0 right-0 w-screen px-16 pt-16 h-84 bg-FAFAFA">
        <SFButton type="black" onClick={handleSaveClick} disabled={buttonDisabled}>
          保存
        </SFButton>
      </View>
      <SFAddressPicker
        show={addressPopupShow}
        onConfirm={handleAddressChange}
        onCancel={() => setAddressPopupShow(false)}
        value={[]}
      />
    </SFLayout>
  );
}
