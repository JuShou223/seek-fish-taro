/*
 * @Author: bruce
 * @Date: 2024-08-01 22:38:48
 * @FilePath: /seek-fish-taro/src/pages/order/list/index.tsx
 * @Description: 采购和销售列表
 */
import { View, Text, Image, ScrollView, Input } from '@tarojs/components';
import SFLayout from '@/layouts';
import Taro from '@tarojs/taro';
import { useEffect, useState, useMemo, useRef } from 'react';
import SFSort from '@/components/SFSort';
import {
  DELIVER_METHOD_ENUM,
  PURCHASE_ORDER_STATS_ENUM,
  type IBtnItem,
} from '@/pages/order/types/index';
import OrderSearchHeader from '@/pages/order/componnets/OrderSearchHeader';
import { getKeyByValue } from '@/utils/tools';
import SFPayPanel from '@/components/SFPayPanel';
import classNames from 'classnames';
import { bottomSafeArea, px2pix } from '@/utils/screen';
import { useScrollViewHook } from '@/hooks/useScrollViewHook';
import { useEventBus } from '@/libs/eventBus';
import SFListView from '@/components/SFListView';
import { isRN } from '@/utils/platform';
import SvgImage from '@/components/base/SvgImage';
import TitleCountTabs from '@/pages/workspace/library/components/TitleCountTabs';
import request from '@/utils/request';
import { useOrderStore } from '@/store';
import OrderListItem from './components/OrderListItem';
import { useOrderListHook } from '../hooks/useOrderListHook';
import CancelReasonPopup from '../componnets/CancelReasonPopup';
import { useOrderPopupHook } from '../hooks/useOrderPopupHook';
import RefundAddressPopup from '../componnets/RefundAddressPopup';
import { useRefundInfo } from '../hooks/useRefundInfo';

const tabStateInfo = {
  '0': '',
  '1': PURCHASE_ORDER_STATS_ENUM.PendingPayment,
  '2': PURCHASE_ORDER_STATS_ENUM.PendingShipment,
  '3': PURCHASE_ORDER_STATS_ENUM.PendingReceipt,
  '4': PURCHASE_ORDER_STATS_ENUM.AfterSales,
  '5': PURCHASE_ORDER_STATS_ENUM.Completed,
};

const pageNameObj = {
  1: '采购订单',
  2: '售卖订单',
};

// 输入框高度
const inputPxHeight = 36;
// tab区域高度
const tabListPxHeight = 40;

export default function OrderList() {
  const [title, setTitle] = useState('');
  const [curIndex, setCurIndex] = useState(0);
  const [scrollLeft, setScrollLeft] = useState(0);
  const [init, setInit] = useState(false);
  const [sortInit, setSortInit] = useState(false);
  const [selectOrderItem, setSelectOrderItem] = useState<any>({});
  const clickedBtn = useRef<IBtnItem | null>(null);
  const [sortData, setSortData] = useState<
    {
      title: string;
      count: number | string;
      type: number;
    }[]
  >([]);

  const {
    showPopup,
    showPayPoup,
    popupType,
    refundAddressShow,
    handleClosePopup,
    handleClosePayPopup,
    handleSetPopupType,
    handleOpenPayPopup,
    setRefundAddressShow,
  } = useOrderPopupHook();
  const {
    list,
    orderState,
    orderNo,
    pageNo,
    hasMore,
    refreshing,
    isPurchaseOrderPage,
    refreshOrderList,
    initOrderList,
    handleSetList,
    onScrollToLower,
    refreshList,
  } = useOrderListHook();
  const {
    refundAddressInfo,
    addressInfoRefresh,
    viewRefundDetailPage,
    handleRefund,
    handleReceipt,
    getRefundAddress,
    setAddressInfoRefresh,
    setRefundAddressInfo,
  } = useRefundInfo();
  const { containerHeight: scrollViewMaxHeight } = useScrollViewHook({
    topHeight: 108,
    bottomHeight: 20,
  });
  const { params, path }: any = Taro.useRouter();

  useEventBus('refresh-order-list', data => {
    refreshOrderList({ ...data, curIndex });
    getListLength();
  });

  useEffect(() => {
    setTitle(pageNameObj[params?.orderPageType || 1]);
    setTab();
  }, []);

  useEffect(() => {
    setInit(false);
  }, [curIndex]);

  const handleTabChange = (index: number) => {
    pageNo.current = 1;

    // 关闭所有滑动弹窗
    handleSetList([]);
    orderState.current = tabStateInfo[index];
    setCurIndex(index);
    initOrderList();
    setTimeout(() => {
      setInit(true);
      setSortInit(true);
    }, 300);
  };

  const setTab = () => {
    const queryOrderState = params.orderState;
    const tabIndex = Number(getKeyByValue(tabStateInfo, queryOrderState)) || 0;
    handleTabChange(tabIndex);
    if (!scrollLeft) {
      if (tabIndex === 3) {
        setScrollLeft(100);
      } else if (tabIndex === 4) {
        setScrollLeft(200);
      } else if (tabIndex === 5) {
        setScrollLeft(220);
      } else {
        setScrollLeft(0);
      }
    }
  };

  const handleSearch = (orderSn: string) => {
    orderNo.current = orderSn;
    handleSetList([]);
    setTimeout(() => {
      initOrderList();
    }, 100);
  };

  const handleOrderButtonOpenPopup = data => {
    const { item, btnItem } = data;
    clickedBtn.current = btnItem;
    setSelectOrderItem(item);
    handleOpenPayPopup();
  };

  const handleSetButtonPopupType = data => {
    const { item, type, btnItem } = data;
    clickedBtn.current = btnItem;
    setSelectOrderItem(item);
    handleSetPopupType(type);
  };

  const handleAddressOpenPopup = data => {
    const { item, btnItem } = data;
    clickedBtn.current = btnItem;
    setSelectOrderItem(item);
    setRefundAddressShow(true);
  };

  const renderItem = ({ item }) => {
    return (
      <OrderListItem
        setPopupType={handleSetButtonPopupType}
        openPayPopup={handleOrderButtonOpenPopup}
        openAddressPopup={handleAddressOpenPopup}
        orderItem={item}
        curState={orderState.current}
        refreshOrder={data => {
          refreshOrderList({ ...data, curIndex });
          getListLength();
        }}
        handleRefund={handleRefund}
        handleReceipt={handleReceipt}
        viewRefundDetailPage={viewRefundDetailPage}
      />
    );
  };

  const getListLength = async () => {
    const { res, err } = await request.get<any>('trade-service/v1/tradeOrder/getNumByState', {
      type: Number(params.orderPageType),
    });
    if (!err) {
      const needStatusList = [
        PURCHASE_ORDER_STATS_ENUM.PendingPayment,
        PURCHASE_ORDER_STATS_ENUM.PendingShipment,
        PURCHASE_ORDER_STATS_ENUM.PendingReceipt,
        PURCHASE_ORDER_STATS_ENUM.AfterSales,
        PURCHASE_ORDER_STATS_ENUM.Completed,
      ];
      let statusList: any[] = [];
      res.forEach(item => {
        if (needStatusList.includes(item.code)) {
          statusList.push({
            title: item.message,
            count: item.num,
            code: item.code,
          });
        }
      });
      statusList.unshift({
        title: '全部',
        count: -1,
        code: 'all',
      });
      setSortData([...statusList]);
    }
  };

  useEffect(() => {
    if (addressInfoRefresh) {
      setRefundAddressShow(true);
      setAddressInfoRefresh(false);
    }
  }, [addressInfoRefresh]);

  useEffect(() => {
    getListLength();
    if (!refundAddressInfo) {
      getRefundAddress();
    }
  }, []);

  // 监听地址
  useEventBus('select-address', ({ address: _address }) => {
    if (useOrderStore.getState().selectAddressTarget === 'orderList') {
      setRefundAddressInfo(_address as any);
      setAddressInfoRefresh(true);
    }
  });

  return (
    <SFLayout
      showNavigation
      navigationOptions={{
        title: isPurchaseOrderPage ? '采购订单' : '售卖订单',
        showLeftIcon: true,
        leftIcon: 'back',
      }}
    >
      <View className="box-border relative w-full h-full bg-F5F5F5">
        <View className="w-full bg-white">
          <OrderSearchHeader
            placeholder="商品名称/订单编号"
            showBackIcon={false}
            showRightIcon={false}
            onSearch={handleSearch}
          />
          {sortInit && (
            <TitleCountTabs
              tabs={sortData}
              initActive={curIndex}
              scrollLeft={scrollLeft}
              onChange={handleTabChange}
              className={classNames('px-8 box-inner h-40 gap-18')}
            />
          )}
        </View>
        <View className="box-border w-full bg-F5F5F5">
          <View className="" style={{ height: scrollViewMaxHeight }}>
            {list.length > 0 && init && (
              <>
                <SFListView
                  className={classNames('h-full px-8 box-border')}
                  topHeight={108}
                  list={list}
                  renderItem={renderItem}
                  numColumns={1}
                  onRefresh={refreshList}
                  refreshing={refreshing}
                  onEndReached={onScrollToLower}
                  hasMore={hasMore}
                />
              </>
            )}
            {list.length === 0 && init && (
              <View className="flex flex-col items-center justify-center w-full h-full">
                <SvgImage name="svg_order_empty-order" className="w-62 h-79" />
                <Text className="font-medium text-black text-18 mt-25">暂无订单</Text>
              </View>
            )}
          </View>
        </View>

        {isPurchaseOrderPage && (
          <CancelReasonPopup
            popupType={popupType}
            show={showPopup}
            orderItem={selectOrderItem}
            onClose={handleClosePopup}
            refreshOrder={data => {
              refreshOrderList({ ...data, curIndex, btnItem: clickedBtn.current });
              getListLength();
            }}
          />
        )}
        {isPurchaseOrderPage && (
          <SFPayPanel
            amountPrice={selectOrderItem.amount}
            orderSn={selectOrderItem.orderNo}
            orderId={selectOrderItem.id}
            isOpened={showPayPoup}
            replacePage={false}
            onClose={() => {
              handleClosePayPopup();
            }}
          />
        )}
        {!isPurchaseOrderPage && (
          <RefundAddressPopup
            show={refundAddressShow}
            info={refundAddressInfo}
            onClose={() => {
              setRefundAddressShow(false);
              setAddressInfoRefresh(false);
            }}
            onConfirm={(val: { val: DELIVER_METHOD_ENUM }) => {
              handleRefund(
                {
                  orderNo: selectOrderItem.orderNo,
                  refundAddressId: refundAddressInfo?.id,
                  ...val,
                },
                () => {
                  refreshOrderList({
                    id: selectOrderItem.id,
                    curIndex,
                    btnItem: { isDelete: false } as any,
                  });
                },
              );
              setRefundAddressShow(false);
              setAddressInfoRefresh(false);
            }}
          />
        )}
      </View>
    </SFLayout>
  );
}
