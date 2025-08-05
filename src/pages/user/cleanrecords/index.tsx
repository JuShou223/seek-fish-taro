/*
 * @Author: bruce
 * @Date: 2024-08-01 22:38:48
 * @FilePath: /seek-fish-taro/src/pages/user/cleanrecords/index.tsx
 * @Description:
 */
import { View, Text, Image, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { useState, useMemo, useRef, useEffect } from 'react';
import SFLayout from '@/layouts';
import { navigateTo } from '@/utils/router';
import classNames from 'classnames';
import OrderSearchHeader from '@/pages/order/componnets/OrderSearchHeader';
import { bottomSafeArea } from '@/utils/screen';
import request from '@/utils/request';
import { useUserStore } from '@/store';
import { useScrollViewHook } from '@/hooks/useScrollViewHook';
import TitleCountTabs from '@/pages/workspace/library/components/TitleCountTabs';
import SvgImage from '@/components/base/SvgImage';
import { SETTLE_TYPE } from '../types/index';
import '../index.scss';

// 媒体区域高度，375设计图标准
// 标题高度，375设计图标准
const searchHeight = 58;
const tabHeight = 48;

const TABS = [
  {
    title: '售卖订单',
    type: SETTLE_TYPE.split,
    count: '0',
  },
  {
    title: '受托结算',
    type: SETTLE_TYPE.commission,
    count: '0',
  },
  {
    title: '寄售结算',
    type: SETTLE_TYPE.consignment,
    count: '0',
  },
];

export default function CleanRecords() {
  const [list, setList] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [curIndex, setCurIndex] = useState(0);
  const hasMore = useMemo(() => list.length < total, [list, total]);
  const pageNo = useRef(1);
  const orderNo = useRef('');
  const settleType = useRef(SETTLE_TYPE.split);
  const initVal = useRef(0);
  const [sortData, setSortData] = useState<any[]>([]);

  const { containerHeight } = useScrollViewHook();

  const handleTabChange = (index: number) => {
    pageNo.current = 1;
    initVal.current = 0;
    // 关闭所有滑动弹窗
    setList([]);
    settleType.current = sortData[index].type;
    setCurIndex(index);
    getCleanRecords();
  };

  const { containerHeight: scrollViewMaxHeight } = useScrollViewHook({
    topHeight: 104,
    bottomHeight: 0,
  });

  const userStore = useUserStore();
  console.log('userStore::', userStore);

  const handleSearch = (orderSn: string) => {
    console.log('确认搜索', orderSn);
    orderNo.current = orderSn;
    getCleanRecords();
  };

  const onScrollToLower = () => {
    console.log('onScrollToLower');
    if (hasMore) {
      pageNo.current += 1;
      getCleanRecords();
    }
  };

  const getOrderListNums = async () => {
    const { res, err } = await request.post(
      'trade-service/v1/settleAggregate/getSettleAggregateCount',
    );
    if (!err) {
      TABS.forEach((item, index) => {
        if (index === 0) {
          item.count = res.splitCount;
        } else if (index === 1) {
          item.count = res.commissionCount;
        } else if (index === 2) {
          item.count = res.consignmentCount;
        }
      });
      setSortData(TABS);
    }
  };

  const getCleanRecords = async () => {
    const { res, err } = await request.post('trade-service/v1/settleAggregate/getSettleAggregate', {
      pageNo: pageNo.current,
      limit: 10,
      sellerId: userStore.sellerId,
      orderNo: orderNo.current,
      settleType: settleType.current,
    });
    if (!err) {
      let totalNum = 0;
      let records = [];
      const { splitOrderPage, commissionOrderPage, consignmentSettlePage } = res;
      if (settleType.current === SETTLE_TYPE.split) {
        records = splitOrderPage.records;
        totalNum = splitOrderPage.total;
      } else if (settleType.current === SETTLE_TYPE.commission) {
        records = commissionOrderPage.records;
        totalNum = commissionOrderPage.total;
      } else if (settleType.current === SETTLE_TYPE.consignment) {
        records = consignmentSettlePage.records;
        totalNum = consignmentSettlePage.total;
      }
      setTotal(totalNum);
      if (pageNo.current === 1) {
        initVal.current = records.length > 0 ? 1 : 2;
        setList([...records]);
      } else {
        setList([...list, ...records]);
      }
    }
  };

  useEffect(() => {
    getOrderListNums();
    getCleanRecords();
  }, []);

  const RecordItem: React.FC<any> = ({ item }) => {
    const gotoDetailPage = () => {
      let id = item.id;
      if (settleType.current === SETTLE_TYPE.split) {
        id = item.id;
      } else if (settleType.current === SETTLE_TYPE.commission) {
        id = item.commissionOrderNo;
      } else if (settleType.current === SETTLE_TYPE.consignment) {
        id = item.id;
      }
      navigateTo({
        url: `/pages/user/cleanrecords/detail/index?id=${id}&orderType=${settleType.current}`,
      });
    };

    return (
      <View
        className="box-border flex flex-row items-center justify-between w-full h-64 px-16 py-4 bg-white border-b-1px"
        onClick={gotoDetailPage}
      >
        <View className="flex flex-col">
          {settleType.current === SETTLE_TYPE.split && (
            <Text className="font-medium text-2C2A2D text-12">订单编号 {item.orderNo}</Text>
          )}
          {[SETTLE_TYPE.commission, SETTLE_TYPE.consignment].includes(settleType.current) && (
            <Text className="font-medium text-2C2A2D text-12">
              订单编号 {item.commissionOrderNo}
            </Text>
          )}
          <Text className="mt-4 text-6A6A6A text-10">{item.gmtCreate}</Text>
        </View>
        <View className="">
          {item.splitAmount && (
            <Text className="font-medium text-2C2A2D text-14">
              {item.splitAmount > 0 ? `+${item.splitAmount}` : item.splitAmount}
            </Text>
          )}
          {item.commissionAmount && (
            <Text className="font-medium text-2C2A2D text-14">-{item.commissionAmount}</Text>
          )}
          {item.settleAmount && (
            <Text className="font-medium text-2C2A2D text-14">+{item.settleAmount}</Text>
          )}
        </View>
      </View>
    );
  };

  return (
    <SFLayout
      showNavigation
      navigationOptions={{ title: '结算记录', showLeftIcon: true, leftIcon: 'back' }}
    >
      <View className="box-border flex flex-col items-center w-full h-full bg-FAFAFA">
        <OrderSearchHeader
          placeholder="订单编号"
          showBackIcon={false}
          showRightIcon={false}
          onSearch={handleSearch}
          className="px-12"
        />
        <TitleCountTabs
          tabs={sortData}
          initActive={curIndex}
          layout="between"
          onChange={handleTabChange}
          className={classNames('w-343 box-inner h-48')}
          style={{ display: 'flex', justifyContent: 'space-between' }}
        />

        {list.length > 0 && initVal.current === 1 && (
          <ScrollView
            className="box-border w-full"
            scrollY
            enhanced
            showScrollbar={false}
            // @ts-ignore
            showsVerticalScrollIndicator={false}
            style={{ height: scrollViewMaxHeight }}
            onScrollToLower={onScrollToLower}
          >
            <View className="box-border w-full h-full bg-white">
              {list.map(item => {
                return <RecordItem key={item.id} item={item} />;
              })}
            </View>
          </ScrollView>
        )}
        {list.length === 0 && initVal.current === 2 && (
          <View
            className="flex flex-row items-center justify-center w-full"
            style={{ height: scrollViewMaxHeight }}
          >
            <View className="flex flex-col items-center justify-center mb-104">
              <SvgImage name="svg_order_empty-order" className="w-62 h-79" />
              <Text className="font-medium text-black text-20 mt-19">暂无明细</Text>
            </View>
          </View>
        )}
      </View>
    </SFLayout>
  );
}
