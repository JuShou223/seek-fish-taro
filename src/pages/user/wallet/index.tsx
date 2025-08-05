/*
 * @Author: bruce
 * @Date: 2024-08-01 22:38:48
 * @FilePath: /seek-fish-taro/src/pages/user/wallet/index.tsx
 * @Description:
 */
import { View, Text, Image, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import SvgImage from '@/components/base/SvgImage';

import SFLayout from '@/layouts';
import { navigateTo } from '@/utils/router';
import SFSort from '@/components/SFSort';
import { bottomSafeArea, px2pix } from '@/utils/screen';
import classNames from 'classnames';
import { useUserStore } from '@/store';
import request from '@/utils/request';
import { useScrollViewHook } from '@/hooks/useScrollViewHook';
import SFListView from '@/components/SFListView';
import '../index.scss';

interface IAccountFlowsRecordItem {
  accountId: number;
  balance: number;
  bizId: string;
  createTime: string;
  goodsId: number;
  id: number;
  money: number;
  orderSn: string;
  remark: string;
  tradeType: number;
  tradeTypeDesc: string; // 如果可以确定具体类型，可以替换 any
  uniqueId: string;
  updateTime: string;
  userId: number;
}

interface ISortDataItem {
  title: string;
  showSort: boolean;
  value: string;
}

enum ITradeType {
  balancePayment = 1, // 采购订单
  settlementAndEntry = 2, // 售卖订单
  orderRefund = 3, // 采购订单退款
  reverseSettlement = 4, // 售卖订单退款
  balanceWithdrawal = 5, // 提现
  entrustedOrder = 6, // 寄售订单
  consignOrder = 7, // 受托订单
}

enum IDirection {
  income = 'D', // 收入
  payout = 'C', // 支出
}

// 375设计图标准
// tab区域高度
const tabAreaPxHeight = 48;

export default function Wallet() {
  const pageNo = useRef(1);
  const isInit = useRef(false);
  const direction = useRef('');
  const [list, setList] = useState<IAccountFlowsRecordItem[]>([]);
  const [total, setTotal] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const hasMore = useMemo(() => list.length < total, [list, total]);

  const { containerHeight: scrollViewMaxHeight } = useScrollViewHook({
    topHeight: 84,
    bottomHeight: 0,
  });

  const userStore = useUserStore();

  const refreshList = useCallback(async () => {
    setRefreshing(true);
    pageNo.current = 1;
    await onGetAccountFlows();
    setRefreshing(false);
  }, [refreshing]);

  const onGetAccountFlows = async () => {
    let params: Record<string, unknown> = {
      userId: userStore?.userInfo?.userid,
      pageNo: pageNo.current,
      limit: 20,
    };
    if (direction.current) params.direction = direction.current;
    const { res, err } = await request.post('member-service/acount/accountFlows', params);
    if (!err) {
      console.log('res::', res);
      setTotal(res.total);
      if (pageNo.current === 1) {
        setList([...res.records]);
        isInit.current = true;
      } else {
        setList([...list, ...res.records]);
      }
    }
  };

  // 支出
  const isConsumption = useCallback((item: IAccountFlowsRecordItem) => {
    return item.money < 0;
  }, []);

  const getIcon = useCallback((item: IAccountFlowsRecordItem) => {
    if (item.tradeType === ITradeType.balancePayment) {
      return 'svg_wallet-purchaseorder';
    } else if (item.tradeType === ITradeType.settlementAndEntry) {
      return 'svg_wallet-saleorder';
    } else if (item.tradeType === ITradeType.orderRefund) {
      return 'svg_wallet-purchaseorder-refund';
    } else if (item.tradeType === ITradeType.reverseSettlement) {
      return 'svg_wallet-saleorder-refund';
    } else if (item.tradeType === ITradeType.entrustedOrder) {
      return 'svg_wallet_entrusted';
    } else if (item.tradeType === ITradeType.consignOrder) {
      return 'svg_wallet_consign';
    } else {
      return 'svg_wallet-widthdraw';
    }
  }, []);

  const BalanceDetailItem: React.FC<{ detailItem: IAccountFlowsRecordItem }> = ({ detailItem }) => {
    const getPriceClass = () => {
      const baseClass = 'text-14 font-medium';
      return !isConsumption(detailItem)
        ? classNames(baseClass, 'text-2C2A2D')
        : classNames(baseClass, 'text-FF4848');
    };

    return (
      <View className="box-border flex flex-row items-center justify-between w-full h-64 px-8 py-12 border-b-1px">
        <View className="flex flex-row items-center">
          <SvgImage name={getIcon(detailItem)} className="w-32 h-32" />
          <View className="flex flex-col ml-8">
            <Text className="font-medium text-2C2A2D text-14">{detailItem.tradeTypeDesc}</Text>
            <Text className="mt-8 font-medium text-6A6A6A text-10">{detailItem.createTime}</Text>
          </View>
        </View>
        <View className={getPriceClass()}>
          {isConsumption(detailItem)
            ? `${detailItem.money.toFixed(2)}`
            : `+${detailItem.money.toFixed(2)}`}
        </View>
      </View>
    );
  };

  const renderBalanceDetail = () => {
    const sortData: ISortDataItem[] = [
      {
        title: '全部',
        showSort: false,
        value: '',
      },
      {
        title: '收入',
        showSort: false,
        value: IDirection.income,
      },
      {
        title: '支出',
        showSort: false,
        value: IDirection.payout,
      },
    ];

    const onScrollToLower = () => {
      console.log('onScrollToLower', hasMore);
      if (hasMore) {
        pageNo.current += 1;
        onGetAccountFlows();
      }
    };

    const handleTabChange = (index: number) => {
      isInit.current = false;
      const curSortData = sortData[index];
      direction.current = curSortData.value;
      onGetAccountFlows();
    };

    const renderItem = ({ item }) => {
      return <BalanceDetailItem key={item.id} detailItem={item} />;
    };

    return (
      <View className="box-border w-full bg-white">
        <SFSort
          className="box-border justify-between h-48 px-16 pr-0 border-b-1px"
          list={sortData}
          onChange={handleTabChange}
        />
        <View className="w-full">
          {list.length > 0 && isInit && (
            <>
              <SFListView
                className={classNames('w-full')}
                topHeight={48}
                bottomHeight={20}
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
        </View>

        {list.length === 0 && isInit && (
          <View
            className="flex flex-row items-center justify-center w-full"
            style={{ height: scrollViewMaxHeight }}
          >
            <View className="flex flex-col items-center justify-center mb-104">
              <SvgImage name="svg_wallet_detail_empty" className="w-63 h-74 mb-17" />
              <Text className="font-medium text-black text-20">暂无明细</Text>
            </View>
          </View>
        )}
      </View>
    );
  };

  Taro.useDidShow(() => {
    pageNo.current = 1;
    onGetAccountFlows();
  });

  return (
    <SFLayout
      showNavigation
      navigationOptions={{ title: '余额变动', showLeftIcon: true, leftIcon: 'back' }}
    >
      <View className="box-border relative w-full h-full bg-FAFAFA">{renderBalanceDetail()}</View>
    </SFLayout>
  );
}
