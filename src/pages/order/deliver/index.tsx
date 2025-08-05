/*
 * @Author: bruce
 * @Date: 2024-08-01 22:38:48
 * @FilePath: /seek-fish-taro/src/pages/order/deliver/index.tsx
 * @Description: 首页和销售列表
 */
import { View, Text, Image, ScrollView, Input } from '@tarojs/components';
import SFLayout from '@/layouts';
import Taro from '@tarojs/taro';
import { useEffect, useState, useMemo, memo } from 'react';
import classNames from 'classnames';
import request from '@/utils/request';
import { navigateBack, navigateTo } from '@/utils/router';
import { bottomSafeArea, px2pix } from '@/utils/screen';
import { emit } from '@/libs/eventBus';
import BottomButton from '@/pages/user/components/BottomButton';
import SFSelectPopup from '@/components/SFSelectPopup';
import { isIOS } from '@/utils/platform';
import { useScrollViewHook } from '@/hooks/useScrollViewHook';
import SvgImage from '@/components/base/SvgImage';
import type { IWuBaseItem } from '@/pages/order/entrusted/types/index';
import SFTabAction from '@/components/SFTabAction';
import { type ICompanyInfo, useLogisticInfo } from '@/pages/order/hooks/useLogisticInfo';
import { DELIVER_METHOD_ENUM, type IOrderListItem } from '../types/index';
import LogisticsComPopup from '../componnets/LogisticsComPopup';
import AddressItem from './components/AddressItem';
import { useRefundInfo } from '../hooks/useRefundInfo';

interface IRefundInfo {
  addressType: number;
  cityAddressCode: string;
  cityName: string;
  countryAddressCode: string;
  countryName: string;
  createdAt: string;
  deleted: number;
  detailAddress: string;
  districtAddressCode: string;
  districtName: string;
  id: number;
  isDefault: number;
  name: string;
  phoneNumber: string;
  provinceAddressCode: string;
  provinceName: string;
  sellerId: number;
  updatedAt: string;
  userAddress: string;
  userId: number;
  version: number;
}

export default function DeliverGoods() {
  const [companyInfo, setCompanyInfo] = useState<ICompanyInfo>({
    logisticsName: '请选择',
    logisticsCode: '',
  });
  const [shippingNo, setShippingNo] = useState('');
  const [comShow, setComShow] = useState(false);
  const [wuyuServiceAddressInfo, setWuyuAdressInfo] = useState<any>({
    shippingName: '物鱼宝',
    shippingPhone: '',
    shippingAddress: '',
    id: 0,
  });
  const [show, setShow] = useState(false);
  const [list, setList] = useState<IWuBaseItem[]>([]);

  const { params }: any = Taro.useRouter();
  const { companyList, getCompanyList } = useLogisticInfo();
  const { refundAddressInfo, transferData, getRefundAddress } = useRefundInfo();
  const [active, setActive] = useState(0);
  const tabList = ['商品邮寄', '商品自提'];

  const floatLayoutHeight = useMemo(() => {
    const bottomHeight = isIOS() ? bottomSafeArea() : 0;
    const popupHeight = px2pix(162 + 54 + 8, 1) + bottomHeight;
    return popupHeight;
  }, [show]);

  const { containerHeight: scrollViewHeight } = useScrollViewHook({ bottomHeight: 84 });

  const getWuyuBase = async () => {
    const { res, err } = await request.post('trade-service/v1/wuyuHomeBaseInfo/page', {
      pageNo: 1,
      limit: 10,
      status: 'enable',
    });
    if (!err) {
      setList(res.records);
    }
  };

  const inputVal = (val: string) => {
    setShippingNo(val);
  };

  const handleClose = () => {
    setComShow(false);
  };

  const handleSelectCom = () => {
    setComShow(true);
  };

  const handleConfirmShippingInfo = (item: ICompanyInfo) => {
    setCompanyInfo(item);
  };

  const handleConfirmBase = data => {
    console.log('data:::', data);
    const { contactPhone, detailedAddress, warehouseName, id } = data;
    setWuyuAdressInfo({
      shippingName: warehouseName,
      shippingPhone: contactPhone,
      shippingAddress: detailedAddress,
      id,
    });
  };

  const logisticsNameClass = classNames(
    'mr-4  text-14',
    companyInfo.logisticsName !== '请选择' ? 'text-2C2A2D' : 'text-BDBDBD',
  );

  const disabled = useMemo(() => {
    return !(shippingNo && companyInfo.logisticsCode);
  }, [shippingNo, companyInfo.logisticsCode]);

  const rederBottomBtn = () => {
    const btnClass = classNames(
      'w-full flex flex-row items-center justify-center font-medium text-white  text-16 h-38 rounded-4',
      disabled ? 'bg-D7D7D7' : 'bg-black',
    );

    const onConfirmSend = async () => {
      let allRes;
      const { id, orderPageType } = params;
      const baseData = {
        orderNo: params.orderNo,
        shippingNo: shippingNo,
        shippingCompanyCode: companyInfo.logisticsCode,
        shippingCompanyName: companyInfo.logisticsName,
      };
      if (isWyb) {
        if (!wuyuServiceAddressInfo?.id) {
          Taro.showToast({ title: '请选择物鱼宝基地', icon: 'none' });
          return;
        }
        // 物鱼宝发货
        const body = {
          ...baseData,
          refundShippingName: refundAddressInfo?.name,
          refundShippingPhone: refundAddressInfo?.phoneNumber,
          refundShippingAddressId: refundAddressInfo?.id,
          refundShippingAddress: refundAddressInfo?.detailAddress,
          refundShippingCountry: refundAddressInfo?.countryAddressCode,
          refundShippingProvince: refundAddressInfo?.provinceAddressCode,
          refundShippingCity: refundAddressInfo?.cityAddressCode,
          refundShippingDistrict: refundAddressInfo?.districtAddressCode,
          wyBaseId: wuyuServiceAddressInfo?.id,
          wyBaseName: wuyuServiceAddressInfo?.shippingName,
          deliveryType: active === 0 ? DELIVER_METHOD_ENUM.EXPRESS : DELIVER_METHOD_ENUM.SELFPICKUP,
        };

        allRes = await request.post('trade-service/v1/tradeOrder/wyb/deliver', { ...body });
      } else {
        const body = { ...baseData };

        allRes = await request.post('trade-service/v1/tradeOrder/deliver', { ...body });
      }
      if (!allRes?.err) {
        Taro.showToast({ title: '发货成功', icon: 'none' });
        emit('refresh-order-list', { id, btnItem: { isDelete: true } as any });
        navigateBack();
      }
    };

    return (
      <View
        className="box-border flex flex-row items-center justify-center w-full py-12 h-84"
        onClick={onConfirmSend}
      >
        <View className="flex flex-row items-center justify-center w-full bg-black h-38 rounded-4">
          <Text className="text-white text-16">发货</Text>
        </View>
      </View>
    );
  };

  const onGetUserRefundAddress = async () => {
    getRefundAddress();
  };

  const isWyb = useMemo(() => {
    return Number(params.isWyb) === 1;
  }, [params.isWyb]);

  Taro.useDidShow(() => {
    onGetUserRefundAddress();
  });

  useEffect(() => {
    if (params.deliveryType === DELIVER_METHOD_ENUM.SELFPICKUP) {
      setActive(1);
    }
    getCompanyList();
    getWuyuBase();
  }, [params]);

  const isPickUp = useMemo(() => {
    return active === 1;
  }, [active]);

  // 自提信息
  const PickUpInfo = memo(() => {
    return (
      <View className="flex flex-col items-center justify-center w-full bg-white h-120">
        <SvgImage name="svg_self_pickup" className="w-32 h-32" />
        <View className="flex flex-row items-center justify-center mt-15">
          <Text className="font-medium text-14 text-2C2A2D">
            请与买家提前沟通，确认后买家需去门店提取商品
          </Text>
        </View>
      </View>
    );
  });

  const renderWuyuOrder = () => {
    return (
      <>
        <View className="w-full mt-18">
          <Text className="font-medium text-14 text-2C2A2D">选择商品发货方式</Text>
        </View>
        <View className="box-border flex flex-row items-center mt-12">
          <SFTabAction
            tabs={tabList}
            active={active}
            onChange={index => {
              setActive(index);
            }}
            className="mt-16"
          />
        </View>
      </>
    );
  };

  return (
    <SFLayout
      showNavigation
      navigationOptions={{ title: '发货', showLeftIcon: true, leftIcon: 'back' }}
    >
      <View className="box-border w-full h-full px-8 bg-F5F5F5">
        <View className="w-full" style={{ height: scrollViewHeight }}>
          {isWyb && (
            <View className="box-border flex flex-row items-center w-full px-4 mb-8 h-30 bg-F8828233 rounded-2">
              <SvgImage name="svg_red-notice" className="w-10 h-10" />
              <Text className="ml-4 font-medium text-F15D5D text-10">
                买家订购了物鱼宝服务，请将包裹寄送到物鱼基地进行质检和鉴定
              </Text>
            </View>
          )}
          {isWyb && renderWuyuOrder()}
          {!isPickUp && (
            <View className="box-border w-full px-8 pt-12 bg-white rounded-4">
              <View className="flex flex-row items-center justify-between bg-white h-44 border-b-1px">
                <View className="flex flex-row">
                  <Text className="font-medium text-2C2A2D text-14">快递物流信息</Text>
                </View>
              </View>
              <View className="flex flex-row items-center justify-between bg-white h-44 border-b-1px">
                <View className="flex flex-row">
                  <Text className="font-medium text-2C2A2D text-14">快递公司</Text>
                  <Text className="font-medium text-FF4848 text-14">*</Text>
                </View>
                <View className="flex flex-row items-center justify-end" onClick={handleSelectCom}>
                  <Text className={logisticsNameClass}>{companyInfo.logisticsName}</Text>
                  <SvgImage name="svg_right-arrow" className="h-12 w-7" />
                </View>
              </View>
              <View className="flex flex-row items-center justify-between bg-white h-44 border-b-1px">
                <View className="flex flex-row ">
                  <Text className="font-medium text-2C2A2D text-14">快递运单号</Text>
                  <Text className="font-medium text-FF4848 text-14">*</Text>
                </View>
                <Input
                  value={shippingNo}
                  placeholder="请填写快递运单号"
                  className="h-full ml-auto text-right h-36 text-14"
                  type="text"
                  onInput={e => {
                    const val = e.detail.value;
                    inputVal(val);
                    return val;
                  }}
                />
              </View>
            </View>
          )}
          {isPickUp && <PickUpInfo />}
          {isWyb && (
            <>
              <AddressItem
                item={wuyuServiceAddressInfo}
                showCopy
                title="物鱼宝地址"
                desc={
                  isPickUp
                    ? '请选择已自提的物鱼宝服务基地。当买家选择自提时，该地址将展现给买家'
                    : '含有物鱼宝服务的订单，请将包裹寄送到物鱼宝地址'
                }
                gotoPage={() => {
                  setShow(true);
                }}
              />
              <AddressItem
                item={transferData(refundAddressInfo)}
                title="退货地址"
                desc="当物鱼基地收到包裹进行质检时，质检不通过的商品将自动退货到以下地址"
                gotoPage={() => {
                  navigateTo({ url: '/pages/order/address/list/index?select=1&type=0' });
                }}
              />
            </>
          )}
        </View>
        {rederBottomBtn()}
      </View>
      <LogisticsComPopup
        list={companyList}
        show={comShow}
        onConfirm={handleConfirmShippingInfo}
        onClose={handleClose}
      />
      <SFSelectPopup
        show={show}
        popupTitle=""
        list={list}
        transProps={{ code: 'id', label: 'warehouseName' }}
        floatLayoutHeight={floatLayoutHeight}
        scrollViewHeight={px2pix(162, 1)}
        onCancel={() => setShow(false)}
        onConfirm={handleConfirmBase}
      />
    </SFLayout>
  );
}
