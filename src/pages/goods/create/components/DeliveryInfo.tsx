import SvgImage from '@/components/base/SvgImage';
import SFKeyValue from '@/components/SFKeyValue';
import Block from '@/pages/goods/create/components/Block';
import Title from '@/pages/goods/create/components/Title';
import LogisticsComPopup from '@/pages/order/componnets/LogisticsComPopup';
import DeliveryTypePopup from '@/pages/order/componnets/DeliveryTypePopup';
import { ICompanyInfo } from '@/pages/order/deliver';
import { useConsignmentStore } from '@/store/consignment';
import { isRN, isWeapp } from '@/utils/platform';
import request from '@/utils/request';
import { Input, View } from '@tarojs/components';
import classNames from 'classnames';
import React, { useEffect, useState } from 'react';

const DeliveryInfo: React.FC<any> = () => {
  const [companyList, setCompanyList] = useState<ICompanyInfo[]>([]);
  const [deliveryTypeList, setDeliveryTypeList] = useState<{ code: string; message: string }[]>([]);
  const [deliveryTypeObj, setDeliveryTypeLObj] = useState<any>({});
  const [comShow, setComShow] = useState(false);
  const [deliveryTypeShow, setDeliveryTypeShow] = useState(false);
  const consignmentStore = useConsignmentStore(state => state);

  const handleInputChange = (value: string) => {
    useConsignmentStore.setState({
      shippingNo: value,
    });
    return value;
  };

  const getShippingInfo = async () => {
    const { res, err } = await request.get('merchant-service/app/common/listLogistics');
    if (res) {
      setCompanyList(res);
    }
  };

  const getDeliveryTypeList = async () => {
    const { res, err } = await request.get('trade-service/v1/tradeOrder/deliveryTypeList');
    if (res) {
      setDeliveryTypeList(res);
      const obj = {};
      res.forEach(item => {
        obj[item.code] = item.message;
      });
      setDeliveryTypeLObj(obj);
    }
  };

  useEffect(() => {
    getShippingInfo();
    getDeliveryTypeList();
  }, []);

  const handleConfirmShippingInfo = (item: ICompanyInfo) => {
    console.log('🚀 ~ handleConfirmShippingInfo ~ item:', item);
    useConsignmentStore.setState({
      shippingCompanyCode: item.logisticsCode,
      shippingCompanyName: item.logisticsName,
    });
  };

  const handleConfirmDeliveryType = (item: { code: string; message: string }) => {
    console.log('🚀 ~ handleConfirmShippingInfo ~ item:', item);
    useConsignmentStore.setState({
      deliveryType: item.code,
    });
  };

  return (
    <View className="w-full px-8 flex flex-col box-border">
      <Block className="mt-12">
        <View className="flex flex-row items-center">
          <SvgImage name="svg_goods_goods-info" className="w-20 h-20" />
          <Title required={false} className="ml-2">
            快递物流信息
          </Title>
        </View>
        <SFKeyValue
          title="发货方式"
          value={deliveryTypeObj[consignmentStore.deliveryType]}
          onClick={() => {
            setDeliveryTypeShow(true);
          }}
        />
        {consignmentStore.deliveryType === 'EXPRESS' && (
          <SFKeyValue
            title="快递公司"
            value={consignmentStore.shippingCompanyName}
            onClick={() => {
              setComShow(true);
            }}
          />
        )}
        {consignmentStore.deliveryType === 'EXPRESS' && (
          <SFKeyValue title="快递运单号">
            <Input
              type="text"
              placeholder="请填写快递运单号"
              className="text-14 text-2C2A2D h-48 text-right"
              value={consignmentStore.shippingNo}
              placeholderClass="text-14 text-BDBDBD"
              onInput={e => handleInputChange(e.detail.value)}
            />
          </SFKeyValue>
        )}
      </Block>

      <LogisticsComPopup
        list={companyList}
        show={comShow}
        onConfirm={handleConfirmShippingInfo}
        onClose={() => setComShow(false)}
      />

      <DeliveryTypePopup
        list={deliveryTypeList}
        show={deliveryTypeShow}
        onConfirm={handleConfirmDeliveryType}
        onClose={() => setDeliveryTypeShow(false)}
      />
    </View>
  );
};

export default React.memo(DeliveryInfo);
