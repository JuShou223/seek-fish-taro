/*
 * @Author: bruce
 * @Date: 2024-08-01 22:38:48
 * @FilePath: /seek-fish-taro/src/pages/user/cleanrecords/detail/index.tsx
 * @Description:
 */
import { View, Text, Image } from '@tarojs/components';
import Taro, { useRouter } from '@tarojs/taro';
import { useEffect, useMemo, useState, useRef } from 'react';
import SFLayout from '@/layouts';
import { navigateTo } from '@/utils/router';
import classNames from 'classnames';
import request from '@/utils/request';
import { useUserStore } from '@/store/user';
import SFImage from '@/components/SFImage';
import { defaultAvatar } from '@/pages/user/utils/constant';
import { jumptoOrderDetailPage } from '@/utils/tools';
import { PAGE_TYPE_ENUM } from '@/pages/order/types';
import { SETTLE_TYPE } from '../../types/index';

export default function CleanRecordsDetail() {
  const [detailInfo, setDetailInfo] = useState<any>(null);
  const [orderType, setOrderType] = useState<string>('');
  const [title, setTitle] = useState<string>('');
  const pageType = useRef<PAGE_TYPE_ENUM>(1);

  const { params } = Taro.useRouter();
  const userStore = useUserStore();

  const splitAmount = useMemo(() => {
    const amount = '0.00';
    if (!detailInfo || !detailInfo?.splitAmount) return amount;
    return detailInfo?.splitAmount > 0
      ? `+${detailInfo?.splitAmount}`
      : `${detailInfo?.splitAmount}`;
  }, [detailInfo]);

  // 查询售卖订单结算
  const onGetDetailInfo = async () => {
    const { res, err } = await request.get('trade-service/splitOrder/get', {
      id: params.id,
      sellerId: userStore.userid,
    });
    if (!err) {
      setDetailInfo(res);
    }
  };

  // 查询受托订单结算
  const onGetEntrustedDetailInfo = async () => {
    const { res, err } = await request.get('trade-service/commissionOrder/info', {
      commissionOrderNo: params.id,
    });
    if (!err) {
      res['storeLogo'] = res.consignmentLogo;
      res['buyerStoreName'] = res.consignmentStoreName;
      res['splitAmount'] = res.commissionAmount;
      setDetailInfo(res);
    }
  };

  // 查询寄售订单结算
  const onGetConsignDetailInfo = async () => {
    const { res, err } = await request.get('trade-service/v/consignmentSettle/get', {
      id: params.id,
    });
    if (!err) {
      res['storeLogo'] = res.commissionStoreLogo;
      res['buyerStoreName'] = res.commissionStoreName;
      res['splitAmount'] = res.settleAmount;
      setDetailInfo(res);
    }
  };

  useEffect(() => {
    const { orderType: curOrderType }: any = params;
    if (curOrderType === SETTLE_TYPE.split) {
      onGetDetailInfo();
      setTitle('售卖单结算详情');
      pageType.current = PAGE_TYPE_ENUM.SALE_ORDER;
    } else if (curOrderType === SETTLE_TYPE.commission) {
      onGetEntrustedDetailInfo();
      setTitle('受托结算详情');
      pageType.current = PAGE_TYPE_ENUM.ENTRUST_ORDER;
    } else if (curOrderType === SETTLE_TYPE.consignment) {
      onGetConsignDetailInfo();
      setTitle('寄售结算详情');
      pageType.current = PAGE_TYPE_ENUM.CONSIGN_ORDER;
    }
    setOrderType(curOrderType);
  }, []);

  const KeyValue: React.FC<any> = ({
    label,
    value,
    className,
    showSmbol = false,
    showSign = false,
  }) => {
    const rootClass = classNames(
      'flex flex-row items-center justify-between w-full ',
      className ? className : 'mb-12',
    );
    return (
      <View className={rootClass}>
        <Text className="text-2C2A2D text-12">{label}</Text>
        <View className="flex flex-row items-center">
          {showSign && <Text className="mr-2 text-2C2A2D text-12">-</Text>}
          {showSmbol && <Text className="mr-2 text-2C2A2D text-12">¥</Text>}
          <Text className="text-2C2A2D text-12">{value}</Text>
        </View>
      </View>
    );
  };

  const viewOrder = () => {
    jumptoOrderDetailPage(pageType.current, {
      id: params.id,
      orderNo: params.id,
      tradeOrderNo: detailInfo.orderNo,
    });
  };

  return (
    <SFLayout showNavigation navigationOptions={{ title, showLeftIcon: true, leftIcon: 'back' }}>
      {detailInfo && (
        <View className="box-border w-screen h-screen px-8 py-24 bg-FAFAFA">
          <View className="flex flex-col items-center justify-center w-full">
            <SFImage
              src={detailInfo.storeLogo || defaultAvatar}
              className="w-75 h-75 rounded-8"
              cdnWidth={75}
            />
            <Text className="font-medium mt-14 text-2C2A2D text-14">
              {detailInfo.buyerStoreName}
            </Text>
            <View className="flex flex-row items-center">
              <Text className="mr-2 font-semibold text-2C2A2D text-16">¥</Text>
              <Text className="font-semibold text-2C2A2D text-24">{detailInfo.splitAmount}</Text>
            </View>
          </View>
          {/* 售卖单详情 */}
          {orderType === SETTLE_TYPE.split && (
            <>
              <View className="box-border w-full px-8 py-12 bg-white mt-25 rounded-4">
                <KeyValue label="订单编号" value={detailInfo.orderNo} />
                <KeyValue label="创建时间" value={detailInfo.gmtCreate} />
                <KeyValue label="结算时间" value={detailInfo.gmtModified} className="mb-0" />
              </View>
              <View className="box-border w-full px-8 py-12 mt-12 bg-white rounded-4">
                <KeyValue label="订单实付金额" value={detailInfo.payAmount?.toFixed(2)} />
                <KeyValue label="退款金额" value={-detailInfo.refundAmount?.toFixed(2) || '0.00'} />
                <KeyValue
                  label="类目佣金"
                  value={-detailInfo.commissionFee?.toFixed(2) || '0.00'}
                />
                <KeyValue label="交易手续费" value={-detailInfo.payFee?.toFixed(2) || '0.00'} />
                <KeyValue label="结算金额" value={splitAmount} className="mb-0" />
              </View>
            </>
          )}
          {/* 受托单详情 */}
          {orderType === SETTLE_TYPE.commission && (
            <View className="box-border w-full px-8 py-12 bg-white mt-25 rounded-4">
              <KeyValue label="订单编号" value={detailInfo.commissionOrderNo} />
              <KeyValue label="结算时间" value={detailInfo.settledTime} />
              <KeyValue label="寄售总价" value={detailInfo.goodsAmount} showSmbol />
              <KeyValue label="服务费" value={detailInfo.wybAmount} showSmbol />
              <KeyValue
                label="结算金额"
                value={detailInfo.commissionAmount}
                showSmbol
                className="mb-0"
              />
            </View>
          )}
          {/* 寄售结算详情 */}
          {orderType === SETTLE_TYPE.consignment && (
            <View className="box-border w-full px-8 py-12 bg-white mt-25 rounded-4">
              <KeyValue label="订单编号" value={detailInfo.commissionOrderNo} />
              <KeyValue label="结算时间" value={detailInfo.settledTime} />
              <KeyValue label="寄售总价" value={detailInfo.consignmentTotalAmount} showSmbol />
              <KeyValue label="手续费" value={detailInfo.payFeeAmount} showSmbol showSign />
              <KeyValue
                label="结算金额"
                value={detailInfo.settleAmount}
                showSmbol
                className="mb-0"
              />
            </View>
          )}
          <View
            className="flex flex-row items-center justify-center w-full mt-12 bg-white h-44 rounded-4"
            onClick={viewOrder}
          >
            <Text className="font-medium text-007AFF text-14">查看订单</Text>
          </View>
        </View>
      )}
    </SFLayout>
  );
}
