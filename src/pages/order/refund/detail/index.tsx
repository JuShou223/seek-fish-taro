/*
 * @Author: bruce
 * @Date: 2024-08-01 22:38:48
 * @FilePath: /seek-fish-taro/src/pages/order/refund/detail/index.tsx
 * @Description: 申请退款
 */
import { View, Text, Image, ScrollView, Input, Textarea } from '@tarojs/components';
import { useEffect, useState, useCallback, useRef, useMemo } from 'react';
import SFLayout from '@/layouts';
import Taro from '@tarojs/taro';
import request from '@/utils/request';
import { emit, useEventBus } from '@/libs/eventBus';
import { navigateBack, navigateTo } from '@/utils/router';
import SvgImage from '@/components/base/SvgImage';
import SFKeyValueItem from '@/components/SFOrderKeyValueItem/index';
import SFImage from '@/components/SFImage';
import { useScrollViewHook } from '@/hooks/useScrollViewHook';
import SelectItem from '@/pages/user/components/SelectItem';
import InputItem from '@/pages/user/components/InputItem';
import SFTextOverflow from '@/components/SFTextOverflow';
import { useOrderStore } from '@/store';
import classNames from 'classnames';
import { useOrderRelationInfoHook } from '../../hooks/useOrderRelationInfoHook';
import LogisticsStep from '../../componnets/LogisticsStep';
import {
  DELIVER_METHOD_ENUM,
  IAfterSaleTypes,
  PACKAGE_TYPE_ENUM,
  PAGE_TYPE_ENUM,
  PURCHASE_ORDER_STATS_ENUM,
  REFUND_STATS_ENUM,
  type INodeListItem,
} from '../../types/index';
import DetailGoodsItem from '../../componnets/DetailGoodsItem';
import ConcatSaler from '../../detail/componnets/ConcatSaler';
import AddressItem from '../../deliver/components/AddressItem';
import LogisticsComPopup from '../../componnets/LogisticsComPopup';
import { ICompanyInfo, useLogisticInfo } from '../../hooks/useLogisticInfo';
import {
  ISellerAddressInfo,
  IRefundInfo,
  useRefundInfo,
  IRefundAddressInfo,
} from '../../hooks/useRefundInfo';
import RefundAddressPopup from '../../componnets/RefundAddressPopup';

interface IRefundNodeListItem extends INodeListItem {
  show: boolean;
  textStyle: 1 | 2; // 1-数字需要标红处理，2-数字不需要处理
}

const CompleteStatus = 3;
// 仅退款进度
const refundOnlyStatusList = [
  {
    label: '待商家处理',
    code: 0,
  },
  {
    label: '退款处理中',
    code: 1,
  },
  {
    label: '退款成功',
    code: 2,
  },
];

// 退货退款进度
const refundStatusList = [
  {
    label: '商家处理',
    code: 0,
  },
  {
    label: '寄回商品',
    code: 1,
  },
  {
    label: '商家收货',
    code: 2,
  },
  {
    label: '退款完成',
    code: 3,
  },
];

export default function AccountSafe() {
  const curtab = useRef(1);
  const [compShow, setLogisticCompShow] = useState<boolean>(false);
  const [refundAddressShow, setRefundAddressShow] = useState<boolean>(false);
  const {
    refundAddressInfo,
    refundInfo,
    logisticFormInfo,
    addressInfoRefresh,
    setLogisFormInfo,
    getRefundDetailInfo,
    addReturnInfo,
    handleRefund,
    handleReceipt,
    getRefundAddress,
    setAddressInfoRefresh,
    setRefundAddressInfo,
  } = useRefundInfo();

  const { params } = Taro.useRouter();

  const isPurchaseOrderPage = useMemo(() => {
    return Number(params?.orderPageType || 1) === PAGE_TYPE_ENUM.PURCHASE_ORDER;
  }, [params]);

  const showButton = useMemo(() => {
    if (!params?.refundState) return false;
    return (
      params.refundState === REFUND_STATS_ENUM.applying ||
      (params.refundState === REFUND_STATS_ENUM.goodsReturnring &&
        Number(params.orderPageType) === PAGE_TYPE_ENUM.SALE_ORDER)
    );
  }, [params]);

  const { containerHeight } = useScrollViewHook({ bottomHeight: showButton ? 84 : 0 });
  const { companyList, getCompanyList, ViewLogisticsStep } = useLogisticInfo();

  useEffect(() => {
    getRefundDetailInfo();
    getCompanyList();
    if (!addressInfoRefresh) {
      getRefundAddress();
    }
  }, []);

  useEffect(() => {
    if (addressInfoRefresh) {
      setRefundAddressShow(true);
      setAddressInfoRefresh(false);
    }
  }, [addressInfoRefresh]);

  const handleInputShippingNo = val => {
    setLogisFormInfo({
      ...logisticFormInfo,
      shippingNo: val,
    });
    if (logisticFormInfo.shippingCompanyCode) {
      addReturnInfo({ ...logisticFormInfo, shippingNo: val });
    }
  };

  const handleConfirmShippingInfo = (item: ICompanyInfo) => {
    const { logisticsName, logisticsCode } = item;
    setLogisFormInfo({
      ...logisticFormInfo,
      shippingCompanyCode: logisticsCode,
      shippingCompanyName: logisticsName,
    });
    if (logisticFormInfo.shippingNo) {
      addReturnInfo({
        ...logisticFormInfo,
        shippingCompanyCode: logisticsCode,
        shippingCompanyName: logisticsName,
      });
    }
  };

  const statusList = useMemo(() => {
    if (!refundInfo) return [];
    return refundInfo.refundScene === IAfterSaleTypes.REFUND_ONLY
      ? refundOnlyStatusList
      : refundStatusList;
  }, [refundInfo]);

  const setCurTab = () => {
    if (!refundInfo) return 1;
    const { refundState } = refundInfo;
    const { applying, refunding, completed, rejected, cancel } = REFUND_STATS_ENUM;
    if (refundState === applying) {
      return 0;
    } else if (refundState === refunding) {
      return 1;
    } else if (refundState === completed) {
      return 2;
    } else {
      return 0;
    }
  };

  const setReturnGoodsCurTab = () => {
    if (!refundInfo) return 1;
    const { refundState } = refundInfo;
    const { applying, refunding, completed, tobeReturned, goodsReturnring, returnCompleted } =
      REFUND_STATS_ENUM;
    if (refundState === applying) {
      return 0;
    } else if (refundState === tobeReturned) {
      return 1;
    } else if (
      refundState === goodsReturnring ||
      refundState === returnCompleted ||
      refundState === refunding
    ) {
      return 2;
    } else if (refundState === completed) {
      return 3;
    } else {
      return 0;
    }
  };

  const refundProgressList = useMemo(() => {
    if (!refundInfo) return [];
    const progressList: IRefundNodeListItem[] = [
      {
        status: '退款成功',
        context: `成功退款${refundInfo.refundAmount.toFixed(2)}元，已原路退还你的支付账号`,
        time: refundInfo.refundSuccessTime,
        show: Boolean(refundInfo.refundSuccessTime),
        textStyle: 1,
      },
      {
        status: '商家同意退款，处理中',
        context: '预估1-3个工作日按原路返回',
        time: refundInfo.agreenTime,
        show: Boolean(refundInfo.agreenTime),
        textStyle: 2,
      },
      {
        status: '退款申请已提交',
        context: `退款原因: ${refundInfo.refundReason}`,
        time: refundInfo.applyDate,
        show: Boolean(refundInfo.applyDate),
        textStyle: 2,
      },
    ];
    curtab.current =
      refundInfo?.refundScene === IAfterSaleTypes.REFUND_ONLY
        ? setCurTab()
        : setReturnGoodsCurTab();
    return progressList.filter(item => item.show);
  }, [refundInfo]);

  const renderHeader = item => {
    const getLineClass = (index: number) => {
      const baseLineClass =
        refundInfo?.refundScene === IAfterSaleTypes.REFUND_ONLY
          ? 'w-112 ml-10 mr-10 h-1'
          : 'w-88 h-1';
      if (index <= curtab.current) {
        return `${baseLineClass} bg-F8BF82`;
      } else {
        return `${baseLineClass} bg-6A6A6A`;
      }
    };

    const getCircleClass = (index: number) => {
      const baseCircleClass = 'rounded-full ';
      if (curtab.current === CompleteStatus && index === 2) {
        return `${baseCircleClass} bg-F8BF82 w-12 h-12`;
      } else if (index === curtab.current) {
        return `${baseCircleClass} bg-F8BF82 w-12 h-12`;
      } else if (index < curtab.current) {
        return `${baseCircleClass} bg-2C2A2D border-F8BF82 border-2 border-solid w-8 h-8`;
      } else {
        return `${baseCircleClass} bg-6A6A6A w-12 h-12`;
      }
    };

    const getLabelClass = (index: number) => {
      const baseLabelClass = 'text-12';
      if (curtab.current === CompleteStatus && index === 2) {
        return `${baseLabelClass} text-F8BF82`;
      } else if (index === curtab.current) {
        return `${baseLabelClass} text-F8BF82`;
      } else if (index < curtab.current) {
        return `${baseLabelClass} text-F8BF82`;
      } else {
        return `${baseLabelClass} text-6A6A6A`;
      }
    };

    const getProgressIcon = () => {
      if (!refundInfo) return 'svg_refund_hourglass';
      const { refundScene, refundState } = refundInfo;
      if (refundScene === IAfterSaleTypes.REFUND_ONLY) {
        if (refundState === REFUND_STATS_ENUM.completed) {
          return 'svg_refund_completed';
        } else {
          return 'svg_refund_hourglass';
        }
      } else {
        if (refundState === REFUND_STATS_ENUM.completed) {
          return 'svg_refund_completed';
        } else if (refundState === REFUND_STATS_ENUM.applying) {
          return 'svg_refund_hourglass';
        } else if (refundState === REFUND_STATS_ENUM.goodsReturnring) {
          return 'svg_refund_goods';
        } else if (refundState === REFUND_STATS_ENUM.returnCompleted) {
          return 'svg_goods_received';
        } else {
          return 'svg_refund_hourglass';
        }
      }
    };

    return (
      <View className="box-border relative w-full py-24 h-175 bg-2C2A2D">
        <View className="absolute w-27 h-27 top-28 right-48">
          <SvgImage name={getProgressIcon()} className="w-27 h-27" />
        </View>
        <View className="box-border px-20 font-semibold text-white text-16 mb-36">
          {item.refundStateName}
        </View>
        <View>
          <View className="box-border flex flex-row items-center justify-center w-full px-36">
            {statusList.map(statusItem => {
              return (
                <>
                  {statusItem.code > 0 && <View className={getLineClass(statusItem.code)}></View>}
                  <View className={getCircleClass(statusItem.code)}></View>
                </>
              );
            })}
          </View>
          <View className="box-border flex flex-row items-center justify-between w-full mt-12 px-17">
            {statusList.map(statusItem => {
              return (
                <Text key={statusItem.code} className={getLabelClass(statusItem.code)}>
                  {statusItem.label}
                </Text>
              );
            })}
          </View>
        </View>
      </View>
    );
  };

  const showProgressShow = useMemo(() => {
    if (!refundInfo) return;
    return (
      (refundInfo.refundState !== REFUND_STATS_ENUM.applying &&
        refundInfo.refundScene === IAfterSaleTypes.REFUND_ONLY) ||
      (![REFUND_STATS_ENUM.applying].includes(refundInfo.refundState as REFUND_STATS_ENUM) &&
        refundInfo?.refundScene === IAfterSaleTypes.RETURN_REFUND)
    );
  }, []);

  const renderRefundProgress = () => {
    return (
      <View className="box-border px-8 py-12 mt-12 bg-white rounded-4">
        <View className="w-full mb-4">
          <Text className="font-semibold text-2C2A2D">退款进度</Text>
        </View>
        <LogisticsStep
          list={refundProgressList}
          limitPhone
          fullExpand
          numClass="text-FF4848"
          numIndex={0}
          noPadding
        />
      </View>
    );
  };

  const renderOhterInfo = item => {
    return (
      item && (
        <View className="box-border px-8 py-12 mt-12 bg-white rounded-4">
          <View className="flex flex-row items-center justify-between w-full mb-24 ">
            <Text className="font-medium text-2C2A2D text-14">退款金额</Text>
            <View className="flex flex-row items-center justify-end">
              <Text className="mr-4 text-FF4848 text-16">¥</Text>
              <Text className="text-FF4848 text-16">{item.refundAmount.toFixed(2)}</Text>
            </View>
          </View>
          <View className="flex flex-row items-center justify-between w-full">
            <Text className="font-medium text-2C2A2D text-14">支付渠道</Text>
            <View className="flex flex-row items-center justify-end">
              <Text className="text-2C2A2D text-16">{item.payType}</Text>
            </View>
          </View>
        </View>
      )
    );
  };

  // 买家退货退款非申请态或卖家退货退款非申请非退货中
  const showLogisticInfo = useMemo(() => {
    if (!refundInfo) return false;
    return (
      (refundInfo.refundState !== REFUND_STATS_ENUM.applying &&
        refundInfo.refundScene === IAfterSaleTypes.RETURN_REFUND &&
        (refundInfo.sellerShippingAddressDtoList || refundInfo.tradeOrderShippingDto) &&
        isPurchaseOrderPage) ||
      (![REFUND_STATS_ENUM.applying, REFUND_STATS_ENUM.tobeReturned].includes(
        refundInfo.refundState,
      ) &&
        refundInfo.refundScene === IAfterSaleTypes.RETURN_REFUND &&
        (refundInfo.sellerShippingAddressDtoList || refundInfo.tradeOrderShippingDto) &&
        !isPurchaseOrderPage)
    );
  }, [refundInfo]);

  // 退货商品物流信息
  const renderLogisticInfo = (addressInfo: ISellerAddressInfo, rInfo: IRefundInfo) => {
    const copyText = () => {
      Taro.setClipboardData({
        data: `${addressInfo.shippingProvince} ${addressInfo.shippingCity} ${addressInfo.shippingAddress}\n${addressInfo.shippingPhone}`, //要被复制的内容
        success: () => {
          //复制成功的回调函数
        },
      });
    };

    return (
      <View className="box-border w-full px-8 py-12 mt-12 bg-white rounded-4">
        <View className="w-full">
          <Text className="font-semibold text-2C2A2D text-14">退货商品物流信息</Text>
        </View>
        {!rInfo?.tradeOrderShippingDto && (
          <View className="w-full">
            <View className="box-border w-full mt-12 bg-white rounded-4">
              <View className="flex flex-row items-center">
                <Text className="font-semibold text-000 text-14">商家收货地址</Text>
                <View
                  className="flex flex-row items-center justify-center w-12 h-12 ml-6"
                  onClick={(e: any) => {
                    e.stopPropagation?.();
                    copyText();
                  }}
                >
                  <SvgImage name="color_enable_svg_copy" className="w-12 h-12" color="#6A6A6A" />
                </View>
              </View>
              {addressInfo.shippingAddress && (
                <View>
                  <View className="mt-4">
                    <Text className="font-medium text-2C2A2D text-12">
                      {addressInfo.shippingProvince}&nbsp;{addressInfo.shippingCity}&nbsp;
                      {addressInfo.shippingAddress}
                    </Text>
                  </View>
                  <View className="flex flex-row items-center w-full mt-4">
                    <Text className="font-medium text-2C2A2D text-12">
                      {addressInfo.shippingPhone}
                    </Text>
                  </View>
                </View>
              )}
            </View>
            {isPurchaseOrderPage && (
              <SelectItem
                label="快递公司"
                value={logisticFormInfo.shippingCompanyName || ''}
                select={() => {
                  setLogisticCompShow(true);
                }}
              />
            )}
            {isPurchaseOrderPage && (
              <InputItem
                key="快递运单号"
                label="快递运单号"
                value={logisticFormInfo.shippingNo}
                placeholder="请输入"
                onBlur={handleInputShippingNo}
              />
            )}
          </View>
        )}

        {rInfo?.tradeOrderShippingDto && (
          <View
            className="box-border flex flex-row items-center justify-between w-full h-32 px-8 mt-12 bg-F3F5F7 rounded-4"
            onClick={() => {
              ViewLogisticsStep({
                orderNo: logisticFormInfo.returnNo,
                logisticsNo: rInfo.tradeOrderShippingDto.shippingNo,
                logisticsCode: rInfo.tradeOrderShippingDto.shippingCompanyCode,
                packageType: PACKAGE_TYPE_ENUM.RETURN_PACKAGE,
              });
            }}
          >
            <View className="flex flex-row items-center">
              <Text className="font-medium text-2C2A2D text-12 mr-22 max-w-180">
                {rInfo?.tradeOrderShippingDto?.nodeList[0]?.status}
              </Text>
              <View className="w-220">
                <SFTextOverflow
                  content={rInfo?.tradeOrderShippingDto?.nodeList[0]?.context}
                  line={1}
                  className="w-full text-2C2A2D text-12"
                  style={{ width: 220, color: '#2C2A2D', fontSize: 12 }}
                />
              </View>
            </View>
            <SvgImage name="svg_right-arrow" className="h-12 w-7" />
          </View>
        )}
      </View>
    );
  };

  const renderRefundInfo = info => {
    return (
      <View className="box-border w-full px-8 py-12 mt-12 bg-white rounded-4">
        <View className="w-full">
          <Text className="font-medium text-2C2A2D text-14">退款信息</Text>
        </View>
        {info.goodsDtoList?.length > 0 && (
          <View className="w-full mt-12">
            {info.goodsDtoList.map(goodsItem => {
              return <DetailGoodsItem key={goodsItem.id} goodsItem={goodsItem} />;
            })}
          </View>
        )}
        <SFKeyValueItem
          title="退款单编号"
          isValueType="string"
          value={params.refundNo}
          showCopy
          orderNo={params.refundNo}
        />
        <SFKeyValueItem title="退款原因" isValueType="string" value={info.refundReason} />
        <SFKeyValueItem title="申请类型" isValueType="string" value={info.refundSceneDesc} />
        <SFKeyValueItem
          title="申请时间"
          isValueType="string"
          value={info.applyDate}
          className={classNames(
            info.refundSuccessTime || info.remark || info.imageList?.length > 0 ? '' : 'mb-0',
          )}
        />
        {info.refundSuccessTime && (
          <SFKeyValueItem
            title="退款时间"
            isValueType="string"
            value={info.refundSuccessTime}
            className={classNames(info.remark || info.imageList?.length > 0 ? '' : 'mb-0')}
          />
        )}
        {info.remark && (
          <SFKeyValueItem title="申请说明" isValueType="string" value={info.remark} />
        )}
        {info.imageList?.length > 0 &&
          info.imageList.map(item => {
            return (
              <SFImage
                key={item}
                src={item}
                className="mr-12 w-60 h-60"
                cdnWidth={60}
                mode="aspectFill"
              />
            );
          })}
      </View>
    );
  };

  const onRefresh = useCallback(() => {
    getRefundDetailInfo();
    emit('refresh-order-list', {
      id: Number(params.id),
      btnItem: { isDelete: false } as any,
    });
  }, [refundInfo]);

  const transferShippingInfo = useCallback((info: ISellerAddressInfo): IRefundAddressInfo => {
    const {
      shippingName,
      shippingPhone,
      shippingProvince,
      shippingCity,
      shippingDistrict,
      shippingAddress,
      refundAddressId,
    } = info;
    return {
      id: refundAddressId,
      name: shippingName,
      phoneNumber: shippingPhone,
      provinceName: shippingProvince,
      cityName: shippingCity,
      districtName: shippingDistrict,
      detailAddress: shippingAddress,
    };
  }, []);

  const renderBtn = useCallback(() => {
    const onCancelRefund = async () => {
      Taro.showModal({
        title: '撤销申请',
        content: '确定撤销退款申请', // 内容
        confirmText: '确定',
        confirmColor: '#007AFF',
        cancelText: '取消',
        async success(result) {
          if (result.confirm) {
            const { res, err } = await request.post(
              'trade-service/v1/tradeOrder/refundApplyCancel',
              {
                orderNo: params.orderNo,
              },
            );
            if (!err) {
              Taro.showToast({
                title: '已撤销申请',
                icon: 'none',
              });
              setTimeout(() => {
                emit('refresh-order-list', {
                  id: Number(params.id),
                  btnItem: { isDelete: false } as any,
                });
                navigateBack();
              }, 500);
            }
          }
        },
      });
    };

    const onHandleRefund = () => {
      if (!refundInfo) return;
      if (refundInfo.refundScene === IAfterSaleTypes.REFUND_ONLY) {
        handleRefund({ orderNo: params.orderNo }, () => {
          onRefresh();
        });
      } else {
        setRefundAddressShow(true);
      }
    };

    const onReceipt = () => {
      if (!refundInfo) return;
      handleReceipt(
        {
          tradeOrderRefundDto: { refundNo: params.refundNo, refundId: refundInfo.id },
        },
        () => {
          onRefresh();
        },
      );
    };

    return (
      <View className="box-border flex flex-row items-center justify-end w-full px-16 bg-white h-84">
        {isPurchaseOrderPage && refundInfo?.refundState === REFUND_STATS_ENUM.applying && (
          <View
            className="box-border px-32 py-8 border border-solid bg-whiter border-BDC5CD rounded-4"
            onClick={() => onCancelRefund()}
          >
            <Text className="font-medium text-2C2A2D text-16">撤销申请</Text>
          </View>
        )}
        {!isPurchaseOrderPage && refundInfo?.refundState === REFUND_STATS_ENUM.applying && (
          <View
            className="box-border px-16 py-8 bg-black rounded-4"
            onClick={() => onHandleRefund()}
          >
            <Text className="font-medium text-white text-16">处理申请</Text>
          </View>
        )}
        {!isPurchaseOrderPage && refundInfo?.refundState === REFUND_STATS_ENUM.goodsReturnring && (
          <View
            className="box-border px-16 py-8 bg-black border border-solid border-BDC5CD rounded-4"
            onClick={() => onReceipt()}
          >
            <Text className="font-medium text-white text-16">确认收货</Text>
          </View>
        )}
      </View>
    );
  }, [refundInfo]);

  // 监听地址
  useEventBus('select-address', ({ address: _address }) => {
    if (useOrderStore.getState().selectAddressTarget === 'refundDetail') {
      setRefundAddressInfo(_address as any);
      setAddressInfoRefresh(true);
    }
  });

  return (
    <SFLayout
      showNavigation
      navigationOptions={{ title: '退款详情', showLeftIcon: true, leftIcon: 'back' }}
    >
      <ScrollView
        className="box-border flex flex-col w-screen h-screen bg-EFEFEF"
        scrollY
        enableFlex
        style={{ height: containerHeight }}
      >
        {refundInfo && (
          <View className="">
            {renderHeader(refundInfo)}
            <View className="box-border relative z-10 px-8 pb-34" style={{ marginTop: -46 }}>
              {renderOhterInfo(refundInfo)}
              {renderRefundProgress()}
              {showLogisticInfo &&
                renderLogisticInfo(refundInfo.sellerShippingAddressDtoList, refundInfo)}
              {params.id && (
                <ConcatSaler
                  btnText={isPurchaseOrderPage ? '联系卖家' : '联系买家'}
                  receiveId={params.receiveId || ''}
                  orderId={params.id}
                  orderPageType={Number(params.orderPageType)}
                />
              )}
              {renderRefundInfo(refundInfo)}
            </View>
          </View>
        )}
      </ScrollView>
      {[REFUND_STATS_ENUM.applying, REFUND_STATS_ENUM.goodsReturnring].includes(
        refundInfo?.refundState as any,
      ) && renderBtn()}
      <LogisticsComPopup
        list={companyList}
        show={compShow}
        onConfirm={handleConfirmShippingInfo}
        onClose={() => {
          setLogisticCompShow(false);
        }}
      />
      {!isPurchaseOrderPage && (
        <RefundAddressPopup
          show={refundAddressShow}
          info={refundAddressInfo}
          onClose={() => {
            setRefundAddressShow(false);
          }}
          onConfirm={(val: { deliveryType: DELIVER_METHOD_ENUM }) => {
            handleRefund(
              {
                orderNo: params.orderNo,
                refundAddressId: refundAddressInfo?.id,
                ...val,
              },
              () => {
                onRefresh();
              },
            );
            setRefundAddressShow(false);
          }}
        />
      )}
    </SFLayout>
  );
}
