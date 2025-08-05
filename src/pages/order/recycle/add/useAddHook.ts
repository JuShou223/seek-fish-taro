/*
 * @Author: bruce
 * @Date: 2024-12-25 21:11:39
 * @FilePath: /seek-fish-taro/src/pages/order/recycle/add/useAddHook.ts
 * @Description:
 */

import request from '@/utils/request';
import Taro from '@tarojs/taro';
import { useEffect, useMemo, useRef, useState } from 'react';
import { isRN } from '@/utils/platform';
import { navigateBack } from '@/utils/router';
import { emit } from '@/libs/eventBus';
import { useRecycleOrderStore } from '@/store/recycleOrder';
import { IRecycleAddGoodsItem, IRecycleItem } from '../types/index';

const payMethodList = [
  {
    code: 1,
    message: '支付宝',
  },
  {
    code: 2,
    message: '微信',
  },
  {
    code: 3,
    message: '银行卡',
  },
  {
    code: 4,
    message: '信用卡',
  },
  {
    code: 5,
    message: '现金',
  },
  {
    code: 6,
    message: '其他',
  },
];

export function useAddHook() {
  const [orderInfo, setOrderInfo] = useState({
    recycleChannel: '请选择',
    shippingCompanyName: '请选择',
    shippingCompanyCode: '',
    shippingNo: '',
    payTime: '请选择',
    payType: '请选择',
    remark: '',
    payVoucherIdList: [] as number[],
    payVoucherImageList: [] as number[],
    remarkPictureIdList: [] as number[],
    remarkImageList: [] as number[],
    skuList: [] as IRecycleAddGoodsItem[],
    orderState: '',
    orderStateDesc: '',
    goodsSpuAddDto: null as any,
  });
  const [payImageFiles, setPayImageFiles] = useState<any>([]);
  const [remarkImageFiles, setRemarkImageFiles] = useState<any>([]);
  const [channelList, setChannelList] = useState([]);
  const [logisticCompList, setLogisticCompList] = useState([]);
  const [goodsAmount, setGoodsAmount] = useState<number | string>(0);
  const [showPricePoup, setshowPricePoup] = useState<boolean>(false);
  const selectGoodsItem = useRef<IRecycleAddGoodsItem | null>(null);
  const orderId = useRef(null);

  const { params, path }: any = Taro.useRouter();
  orderId.current = params.orderId;

  const { recycleGoodsInfo, setState, setGoodsInfo } = useRecycleOrderStore();

  const onGetRecycleChannelList = async () => {
    const { res, err } = await request.get('trade-service/recycleOrder/recycleChannelList');
    if (!err) {
      setChannelList(res);
    }
  };

  const onGetLogisticCompList = async () => {
    const { res, err } = await request.get('merchant-service/app/common/listLogistics');
    if (!err) {
      setLogisticCompList(res);
    }
  };

  const onGetDetailInfo = async () => {
    const { res, err } = await request.get('trade-service/recycleOrder/get', {
      id: orderId.current,
    });
    if (!err) {
      let payVoucherIdList = [];
      let remarkPictureIdList = [];
      if (
        res.payVoucher &&
        res.payVoucher !== 'null' &&
        res.remarkPicture &&
        res.remarkPicture !== 'null'
      ) {
        payVoucherIdList = JSON.parse(res.payVoucher || [])?.filter(item => item) || [];
        remarkPictureIdList = JSON.parse(res.remarkPicture || [])?.filter(item => item) || [];
      }

      setOrderInfo({
        ...res,
        remark: res.remark || '',
        payVoucherIdList: payVoucherIdList,
        remarkPictureIdList: remarkPictureIdList,
      });

      if (res.payVoucherImageList?.length > 0 && Array.isArray(res.payVoucherImageList)) {
        let fileList = res.payVoucherImageList.map((item, index) => {
          return { url: item, id: Number(remarkPictureIdList[index]) };
        });
        setPayImageFiles([...fileList]);
      }

      if (res.remarkImageList?.length > 0 && Array.isArray(res.remarkImageList)) {
        let fileList2 = res.remarkImageList.map((item, index) => {
          return { url: item, id: payVoucherIdList[index] };
        });
        setRemarkImageFiles([...fileList2]);
      }
      setState({ recycleGoodsInfo: null });
      if (res.goodsSpuAddDto) {
        res.goodsSpuAddDto?.skuList.forEach(item => {
          if (item.attachment) {
            item.attachment = JSON.parse(item.attachment);
          }
        });
        setGoodsInfo({
          goodsInfo: {
            ...res.goodsSpuAddDto,
            spuImageIds: res.goodsSpuAddDto.spuImages,
            spuImages: res.goodsSpuAddDto?.spuImagesUrl || [],
          },
        });
      }
    }
  };

  const onCancelOrder = async (info: any, cb) => {
    Taro.showModal({
      title: '取消订单',
      content: '是否确定取消订单？', // 内容
      confirmText: '确定',
      confirmColor: '#007AFF',
      cancelText: '取消',
      async success(result) {
        if (result.confirm) {
          const { id } = info;
          const { res, err } = await request.post('trade-service/recycleOrder/cancel', {
            id,
          });
          if (!err) {
            Taro.showToast({
              title: '取消成功',
              icon: 'none',
            });
            cb();
          }
        }
      },
    });
  };

  const onSaveReceipt = (type: number = 1, info?: any, cb?: any) => {
    if (disabled && type === 1) return;
    Taro.showModal({
      title: '确定签收',
      content: '确定签收后，订单状态不可修改，请谨慎操作！', // 内容
      confirmText: '确定',
      confirmColor: '#007AFF',
      cancelText: '取消',
      async success(result) {
        if (result.confirm) {
          if (type === 1) {
            await onSave(true);
          } else {
            const { id } = info;
            const { res, err } = await request.post('trade-service/recycleOrder/confirmReceipt', {
              id,
            });
            if (!err) {
              Taro.showToast({
                title: '签收成功',
                icon: 'none',
              });
              cb();
            }
          }
        }
      },
    });
  };

  const disabled = useMemo(() => {
    console.log('disabled orderInfo', orderInfo);
    return orderInfo.recycleChannel === '请选择';
  }, [orderInfo, recycleGoodsInfo]);

  // 保存
  const onSave = async (needReceipt: boolean) => {
    if (disabled) return;
    let saveParams: any = {
      ...orderInfo,
    };
    if (orderInfo.payTime === '请选择') {
      saveParams.payTime = '';
    }

    if (orderInfo.payType === '请选择') {
      saveParams.payType = '';
    }

    if (orderInfo.shippingCompanyName === '请选择') {
      saveParams.shippingCompanyName = '';
    }

    if (orderId.current) {
      saveParams.id = orderId.current;
    }

    if (recycleGoodsInfo) {
      saveParams = {
        ...saveParams,
        goodsSpuAddDto: {
          ...recycleGoodsInfo,
          spuImages: recycleGoodsInfo.spuImageIds,
          skuList: recycleGoodsInfo.skuList.map(item => {
            return { ...item, attachment: JSON.stringify(item?.attachment) };
          }),
        },
      };
    }
    const { res, err } = await request.post('trade-service/recycleOrder/add', {
      ...saveParams,
    });
    if (!err) {
      Taro.showToast({
        title: '保存成功',
        icon: 'none',
      });
      if (needReceipt) {
        await request.post('trade-service/recycleOrder/confirmReceipt', { id: res });
      }
      emit('refresh-recycle-list', {
        id: res,
        action: (orderInfo as any).id ? 'edit' : 'add',
        isDelete: needReceipt,
      });
      navigateBack();
    }
  };

  // 受托总价
  const allGoodsAmount = useMemo(() => {
    return Number(goodsAmount);
  }, [goodsAmount]);

  const calcuteVal = list => {
    let totalAmount = 0;
    list.forEach(item => {
      const { costPrice } = item;
      totalAmount = totalAmount + costPrice * 100;
    });
    setGoodsAmount((totalAmount / 100).toFixed(2));
  };

  useEffect(() => {
    if (!recycleGoodsInfo) return;
    calcuteVal(recycleGoodsInfo.skuList);
  }, [recycleGoodsInfo]);

  const handleRefreshOrder = data => {
    const { goodsItem, newPrice } = data;

    if (newPrice) {
      let index = orderInfo.skuList.findIndex(item => item.id === goodsItem.id);
      // 修改受托价
      orderInfo.skuList[index].amount = newPrice;
      calcuteVal(orderInfo.skuList);
      setOrderInfo({ ...orderInfo });
    }
  };

  const handleConfirmGoods = data => {
    const { goodsList } = data;
    if (orderInfo.skuList.length > 0) {
      goodsList.forEach(item => {
        const { skuId, goodAmount, quantity } = item;
        // 已经添加过
        let index = orderInfo.skuList.findIndex(goodsItem => goodsItem.skuId === skuId);
        if (index > -1) {
          orderInfo.skuList[index].quantity = orderInfo.skuList[index].quantity + quantity;
          const totalGoodsAmount = orderInfo.skuList[index].amount + goodAmount;
          orderInfo.skuList[index].amount = totalGoodsAmount;
        } else {
          orderInfo.skuList.push(item);
        }
      });
    } else {
      // 首次添加
      orderInfo.skuList = [...goodsList];
    }
    calcuteVal(orderInfo.skuList);
    setOrderInfo({ ...orderInfo });
  };

  const openPricePopup = (goodsItem: IRecycleAddGoodsItem) => {
    if (!goodsItem) return;
    Taro.showModal({
      title: '提示',
      content: '请与寄售方充分沟通后，再修改寄售价。价格变动将会展示在订单中', // 内容
      confirmText: '确定',
      confirmColor: '#007AFF',
      cancelText: '取消',
      success(result) {
        if (result.confirm) {
          setTimeout(
            () => {
              selectGoodsItem.current = goodsItem;
              console.log('selectGoodsItem.current', selectGoodsItem.current);
              setshowPricePoup(true);
            },
            isRN ? 700 : 0,
          );
        }
      },
    });
  };

  return {
    orderId,
    orderInfo,
    payImageFiles,
    remarkImageFiles,
    channelList,
    payMethodList,
    logisticCompList,
    disabled,
    selectGoodsItem,
    showPricePoup,
    goodsAmount,
    setOrderInfo,
    onGetRecycleChannelList,
    onGetLogisticCompList,
    onGetDetailInfo,
    onCancelOrder,
    onSave,
    onSaveReceipt,
    handleConfirmGoods,
    setshowPricePoup,
    handleRefreshOrder,
    openPricePopup,
    setPayImageFiles,
    setRemarkImageFiles,
  };
}
