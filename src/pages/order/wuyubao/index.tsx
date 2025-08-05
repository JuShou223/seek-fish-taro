/*
 * @Author: bruce
 * @Date: 2024-08-01 22:38:48
 * @FilePath: /seek-fish-taro/src/pages/order/wuyubao/index.tsx
 * @Description: 申请退款
 */
import { View, Text, Image, ScrollView } from '@tarojs/components';
import { useEffect, useMemo, useState } from 'react';
import SFLayout from '@/layouts';
import Taro from '@tarojs/taro';
import request from '@/utils/request';
import { useScrollViewHook } from '@/hooks/useScrollViewHook';
import { bottomSafeArea } from '@/utils/screen';
import classNames from 'classnames';
import SvgImage from '@/components/base/SvgImage';
import DetailGoodsItem from '../componnets/DetailGoodsItem';
import LogisticsStepItem from '../componnets/LogisticsStepItem';
import LogisticsStep from '../componnets/LogisticsStep';
import {
  type IWyShippingInfo,
  type IWuyuGoodsItem,
  type IWuyuNodeListItem,
  PACKAGE_TYPE_ENUM,
} from '../types/index';
import { useOrderRelationInfoHook } from '../hooks/useOrderRelationInfoHook';

interface IWuyuPackageItemProps {
  item: IWuyuGoodsItem;
  index: number;
  length: number;
}

// 底部空余距离
const bottomFreeHeight = 39;

export default function RefundPage() {
  const [wuyubaoInfo, setWuyubaoInfo] = useState<IWyShippingInfo | null>(null);
  const { logisticsInfo, onGetLogisticsInfo } = useOrderRelationInfoHook();
  const { containerHeight } = useScrollViewHook();

  const { params } = Taro.useRouter();

  const scrollViewHeight = useMemo(() => {
    const bottomHeight = bottomSafeArea() > 0 ? bottomSafeArea() : 20;
    return containerHeight - bottomHeight;
  }, [containerHeight]);

  const initInfo = async () => {
    const body = {
      orderNo: params.orderNo,
    };
    const { res, err } = await request.get('trade-service/v1/tradeOrder/wybOrderDetailInfo', body);
    if (res) {
      setWuyubaoInfo(res);
    }
  };

  useEffect(() => {
    initInfo();
    onGetLogisticsInfo();
  }, []);

  const renderGoodsInfo = (item: IWuyuGoodsItem, index: number, length: number) => {
    const transferLogisticsItem = (logisticsItem: IWuyuNodeListItem) => {
      return {
        status: logisticsItem.nodeName,
        context: logisticsItem.nodeRemark,
        time: logisticsItem.nodeDate,
        ...logisticsItem,
      };
    };
    return (
      <View className="box-border w-full px-8 py-16 mt-8 bg-white rounded-4">
        <DetailGoodsItem
          goodsItem={item as any}
          showButton={false}
          showPrice={false}
          showQuantity={false}
        />
        <View className="flex flex-row items-center mt-12">
          <SvgImage name="svg_order_wuyu-service-progress" className="w-13 h-14" />
          <Text className="ml-4 font-medium text-2C2A2D text-14">鉴定服务进度</Text>
        </View>
        <View className="w-full mt-12">
          {item.nodeList?.length > 0 &&
            item.nodeList.map((logisticsItem, logisticsIndex) => {
              return (
                <LogisticsStepItem
                  key={logisticsIndex}
                  item={transferLogisticsItem(logisticsItem) as any}
                  packageType={PACKAGE_TYPE_ENUM.FORWARD_PACKAGE}
                  index={logisticsIndex}
                />
              );
            })}
          {!item.nodeList && (
            <View className="flex-row items-center w-full text-center felx">
              <Text className="w-full text-center text-BDBDBD text-12">未开始</Text>
            </View>
          )}
        </View>
      </View>
    );
  };

  const renderGoodsLogisticStep = (item: IWyShippingInfo) => {
    return (
      <View className="box-border w-full px-8 py-16 mt-8 bg-white rounded-4">
        <Text className="mb-8 mb-12 font-medium text-black text-14">商品发往物鱼宝基地</Text>
        <View className="flex flex-row items-center my-12">
          <Text className="mr-12 font-medium text-6A6A6A text-12">{item.shippingCompanyName}</Text>
          <Text className="font-medium text-6A6A6A text-12">{item.shippingNo}</Text>
        </View>
        {logisticsInfo && (
          <LogisticsStep
            list={logisticsInfo.nodeList}
            fullExpand={false}
            moreText="查看物流明细"
            upText="向上收起"
          />
        )}
      </View>
    );
  };

  const WuyuPackageItem: React.FC<IWuyuPackageItemProps> = ({ item, index, length }) => {
    return renderGoodsInfo(item, index, length);
  };

  return (
    <SFLayout
      showNavigation
      navigationOptions={{ title: '物鱼宝服务', showLeftIcon: true, leftIcon: 'back' }}
    >
      <View className={classNames('w-full h-full box-border bg-EFEFEF')}>
        <ScrollView scrollY enableFlex style={{ height: scrollViewHeight }}>
          {wuyubaoInfo && (
            <View className="px-8 pt-4">
              {wuyubaoInfo.itemList?.length > 0 &&
                wuyubaoInfo.itemList.map((wuyuItem, wuyuIndex) => {
                  return (
                    <WuyuPackageItem
                      key={wuyuIndex}
                      item={wuyuItem}
                      index={wuyuIndex}
                      length={wuyubaoInfo.itemList.length}
                    />
                  );
                })}
              {renderGoodsLogisticStep(wuyubaoInfo)}
            </View>
          )}
        </ScrollView>
      </View>
    </SFLayout>
  );
}
