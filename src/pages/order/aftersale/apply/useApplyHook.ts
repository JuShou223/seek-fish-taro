/*
 * @Author: bruce
 * @Date: 2025-01-01 17:53:51
 * @FilePath: /seek-fish-taro/src/pages/order/aftersale/apply/useApplyHook.ts
 * @Description:
 */
import request from '@/utils/request';
import { useEffect, useMemo, useRef, useState } from 'react';
import Taro from '@tarojs/taro';
import { navigateBack } from '@/utils/router';
import { countDecimalPlaces } from '@/utils/tools';
import { emit } from '@/libs/eventBus';
import { IAfterSaleTypes, IOrderListItem, IGoodsItem, IEnumItem } from '../../types';

// 服务需要的退货商品数据
export interface IRefundGoodsItem {
  orderItemId: number;
  refundQuantity: number;
  refundGoodsAmount: number;
}

// 前端退货商品数据
export interface IRefundGoodsItemFrontend extends IGoodsItem {
  checked: boolean;
  newQuantity: number;
}

export interface IRefundInfo {
  remark: string;
  refundScene: string;
  imageList: number[];
  refundAmount: string; //退款金额
  maxRefundAmount: string; //最大退款金额
  tradeOrderRefundItemReqDtoList: IRefundGoodsItem[];
  refundReason: string;
}

export interface IReasonItem {
  code: string;
  message: string;
  checked: boolean;
}

// 售后列表
const AfterSaleTypes = [
  {
    code: IAfterSaleTypes.REFUND_ONLY,
    label: '仅退款',
  },
  {
    code: IAfterSaleTypes.RETURN_REFUND,
    label: '退货退款',
  },
];

// 必填key
const requireKeyList = [
  'refundScene',
  'refundAmount',
  'tradeOrderRefundItemReqDtoList',
  'refundReason',
];

export function useApplyHook() {
  const [reasonList, setReasonList] = useState<IReasonItem[]>([]);
  const [refundInfo, setRefundInfo] = useState<IRefundInfo>({
    remark: '',
    refundScene: IAfterSaleTypes.REFUND_ONLY,
    imageList: [],
    refundAmount: '0',
    maxRefundAmount: '0',
    tradeOrderRefundItemReqDtoList: [],
    refundReason: '',
  });
  const [orderInfo, setOrderInfo] = useState<IOrderListItem | null>(null);
  const [curIndex, setCurIndex] = useState<number>(0);
  const [goodsList, setGoodsList] = useState<IRefundGoodsItemFrontend[]>([]);

  const getReasonList = async () => {
    const { res, err } = await request.get<IReasonItem[]>(
      'trade-service/v1/tradeOrder/refundReasonList',
    );
    if (!err && res) {
      setReasonList(res);
    }
  };

  const { params }: any = Taro.useRouter();

  const getOrderDetailInfo = async () => {
    console.log('params::', params);
    const body: { id: number; isSeller: number } = {
      id: params.orderId,
      isSeller: 0,
    };
    const { res, err } = await request.get<IOrderListItem>('trade-service/v1/tradeOrder/get', body);
    if (res) {
      setOrderInfo(res);
      const { amount } = res;
      refundInfo.refundAmount = String(amount);
      refundInfo.maxRefundAmount = String(amount);
      setRefundInfo(refundInfo);
      if (res.orderItemDtoList.length > 0) {
        let tradeOrderRefundItemReqDtoList = res.orderItemDtoList.map(item => {
          return {
            ...item,
            newQuantity: item.quantity,
            checked: true,
          };
        });
        setGoodsList(tradeOrderRefundItemReqDtoList);
      }
    }
  };

  const onConfirmApply = async () => {
    if (!orderInfo || disabled) return;
    const { orderNo, id } = orderInfo;
    const { res, err } = await request.post('trade-service/v1/tradeOrder/refund', {
      orderNo,
      ...refundInfo,
    });
    if (!err) {
      Taro.showToast({
        title: '已提交申请',
        icon: 'none',
      });
      emit('refresh-order-list', { id, btnItem: { isDelete: false } as any });
      setTimeout(() => {
        navigateBack();
      }, 500);
    }
  };

  const changeReason = (reasonItem, reasonIndex) => {
    const { code, checked } = reasonItem;
    reasonList.forEach((item, index) => {
      if (reasonIndex === index) {
        refundInfo.refundReason = code;
        reasonList[reasonIndex].checked = !checked;
      } else {
        item.checked = false;
      }
    });
    setReasonList([...reasonList]);
    console.log('reasonList', reasonList);
    setRefundInfo({ ...refundInfo });
  };

  const handleChangeRemark = val => {
    refundInfo.remark = val;
    setRefundInfo({ ...refundInfo });
  };

  const handleFilesUploaded = val => {
    let idList = val.map(item => item.id);
    refundInfo.imageList = [...idList];
    setRefundInfo({ ...refundInfo });
  };

  const onSkuChangeCount = ({ inputVal, goodsIndex }) => {
    if (Number(inputVal) > Number(goodsList[goodsIndex].quantity)) {
      Taro.showToast({
        title: '已超过商品数量',
        icon: 'none',
      });
      return;
    }

    if (countDecimalPlaces(inputVal) > 2) {
      Taro.showToast({
        title: '退款金额最多支持2位小数',
        icon: 'none',
      });
      return;
    }

    goodsList[goodsIndex].newQuantity = inputVal;
    setGoodsList([...goodsList]);
  };

  const onChangeItem = val => {
    const { goodsItem, goodsIndex } = val;
    goodsList[goodsIndex].checked = !goodsList[goodsIndex].checked;
    setGoodsList([...goodsList]);
  };

  const selectAfterType = (type: IAfterSaleTypes, index: number) => {
    refundInfo.refundScene = type;
    setCurIndex(index);
    setRefundInfo(refundInfo);
  };

  const handleChangeRefundAmount = val => {
    if (!orderInfo) return;
    if (Number(val) > orderInfo.amount) {
      Taro.showToast({
        title: '退款金额不能超过最大值',
        icon: 'none',
      });
      refundInfo.refundAmount = refundInfo.maxRefundAmount;
    } else {
      refundInfo.refundAmount = val;
    }
    console.log('refundInfo', refundInfo);

    setRefundInfo({ ...refundInfo });
  };

  useEffect(() => {
    goodsList.forEach(item => {
      const { checked, id, quantity, amount } = item;
      if (checked) {
        const refundGoodsItem: IRefundGoodsItem = {
          orderItemId: id,
          refundQuantity: quantity,
          refundGoodsAmount: amount,
        };
        refundInfo.tradeOrderRefundItemReqDtoList.push(refundGoodsItem);
      }
    });
  }, [goodsList]);

  const disabled = useMemo(() => {
    console.log('refundInfo disabled', refundInfo);
    return Object.keys(refundInfo).some(item => {
      if (requireKeyList.includes(item)) {
        return refundInfo[item]?.length === 0;
      }
      return false;
    });
  }, [refundInfo]);

  useEffect(() => {
    getReasonList();
    getOrderDetailInfo();
  }, []);

  return {
    reasonList,
    refundInfo,
    orderInfo,
    AfterSaleTypes,
    curIndex,
    goodsList,
    disabled,
    changeReason,
    handleChangeRemark,
    handleFilesUploaded,
    onSkuChangeCount,
    onChangeItem,
    selectAfterType,
    handleChangeRefundAmount,
    onConfirmApply,
  };
}
