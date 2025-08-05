/*
 * @Author: bruce
 * @Date: 2024-11-16 19:47:31
 * @FilePath: /seek-fish-taro/src/pages/workspace/stock/components/StockDetailItem.tsx
 * @Description:
 */
import { View, Text, ScrollView } from '@tarojs/components';
import React, { useMemo } from 'react';
import Modal from '@/components/base/Modal';
import SFImage from '@/components/SFImage';
import SFTextOverflow from '@/components/SFTextOverflow';
import { ConsignmentGoodsStatus } from '@/constants/library';
import EntrustedDeliveryStatus from '@/pages/workspace/library/components/EntrustedDeliveryStatus';
import DeliveryStatus from '@/pages/workspace/library/components/DeliveryStatus';

// 去除字符串中的null和undefined
const replaceEmpty = (content: string) => {
  return content.replace(/null|undefined/g, '');
};

const StockDetailItem: React.FC<{ item: any; goodsType: 0 | 1 | 2 | 3 }> = ({
  item,
  goodsType,
}) => {
  const isOwnGoods = goodsType === 0;
  const isConsignmentGoods = goodsType === 1;
  const isEntrustedGoods = goodsType === 2; // 受托商品
  console.log('isConsignmentGoods:::', isConsignmentGoods);

  // 受托商品 在途
  const isEntrustedWaitReceive = useMemo(() => {
    return item.consignmentStatus === ConsignmentGoodsStatus.WAIT_RECEIVE;
  }, [item.consignmentStatus]);

  // 寄售3个表头
  const showConsignThreeHeader = useMemo(() => {
    return (
      [ConsignmentGoodsStatus.WAIT_SHIP, ConsignmentGoodsStatus.WAIT_RECEIVE].includes(
        item.consignmentStatus,
      ) && isConsignmentGoods
    );
  }, []);

  // 寄售5个表头
  const showConsignFiveHeader = useMemo(() => {
    return (
      [
        ConsignmentGoodsStatus.COMPLETED,
        ConsignmentGoodsStatus.CANCELED,
        ConsignmentGoodsStatus.FINISH,
      ].includes(item.consignmentStatus) && isConsignmentGoods
    );
  }, []);

  // 受托3个表头
  const showEntrustedThreeHeader = useMemo(() => {
    return (
      [ConsignmentGoodsStatus.WAIT_SHIP, ConsignmentGoodsStatus.WAIT_RECEIVE].includes(
        item.consignmentStatus,
      ) && isEntrustedGoods
    );
  }, []);

  // 受托7个表头
  const showEntrustedSevenHeader = useMemo(() => {
    return (
      [
        ConsignmentGoodsStatus.COMPLETED,
        ConsignmentGoodsStatus.CANCELED,
        ConsignmentGoodsStatus.FINISH,
      ].includes(item.consignmentStatus) && isEntrustedGoods
    );
  }, []);

  return (
    <View className="box-border w-full px-12 pb-12 mt-12 border-b-1px">
      <View className="flex flex-row w-full">
        <SFImage src={item.spuImageUrl} className="w-64 h-64" cdnWidth={64} mode="aspectFill" />
        <View className="ml-10 w-274">
          <View className="flex flex-row items-center justify-between w-full">
            <SFTextOverflow
              content={item.brandEnName}
              line={1}
              className="font-semibold w-220 text-2C2A2D text-16"
              style={{ width: 220, color: '#2C2A2D', fontSize: 16 }}
            />
            {isEntrustedGoods && (
              <EntrustedDeliveryStatus
                item={item}
                isEntrustedWaitReceive={isEntrustedWaitReceive}
              />
            )}
            {isConsignmentGoods && <DeliveryStatus item={item} />}
          </View>

          <View className="flex flex-row justify-between mb-4 w-274">
            {/* <SFTextOverflow
              content={replaceEmpty(`${item.brandName} ${item.goodsName}`)}
              line={1}
              className="font-medium w-274 text-2C2A2D text-14"
              style={{ width: 274, color: '#2C2A2D', fontSize: 14 }}
            /> */}
            <Text className="font-medium text-2C2A2D text-14">
              {replaceEmpty(`${item.brandName} ${item.goodsName}`)}
            </Text>
          </View>
          <View className="flex flex-row items-center w-full text-14">
            <Text className="text-6A6A6A text-14">型号&nbsp;</Text>
            <Text className="text-6A6A6A text-14">{item.spuModel || '-'}</Text>
          </View>
          <View className="flex flex-row items-center w-full text-14">
            <View className="flex flex-row items-center w-137">
              <Text className="text-6A6A6A text-14">款式数量&nbsp;</Text>
              <Text className="text-6A6A6A text-14">{item.stockSkuList?.length || 0}</Text>
            </View>

            <View className="flex flex-row items-center">
              <Text className="text-6A6A6A text-14">总库存&nbsp;</Text>
              <Text className="text-6A6A6A text-14">{item.inventoryCount || '-'}</Text>
            </View>
          </View>
        </View>
      </View>
      {/* 自有商品2个表头 */}
      {isOwnGoods && item.stockSkuList.length === 1 && (
        <View className="mt-10">
          <View className="box-border flex flex-row items-center w-full pl-4 min-h-36 bg-F3F5F7">
            <View className="w-131">
              <Text className="font-medium text-2C2A2D text-12">款式</Text>
            </View>
            <View className="w-85">
              <Text className="font-medium text-2C2A2D text-12">库存</Text>
            </View>
          </View>
          {item.stockSkuList.map((stockItem, stockIndex) => {
            return (
              <View
                className="box-border flex flex-row items-center w-full pl-4 min-h-36 border-b-1px"
                key={stockItem.id}
              >
                <View className="w-131">
                  <Text className="break-all text-6A6A6A text-12">{stockItem.spec || '-'}</Text>
                </View>
                <View className="w-85">
                  <Text className="text-6A6A6A text-12">{stockItem.inventoryCount || '-'}</Text>
                </View>
              </View>
            );
          })}
        </View>
      )}
      {/* 自有商品3个表头 */}
      {isOwnGoods && item.stockSkuList.length > 1 && (
        <View className="mt-10">
          <View className="box-border flex flex-row items-center w-full pl-4 min-h-36 bg-F3F5F7">
            <View className="w-131">
              <Text className="font-medium text-2C2A2D text-12">款式</Text>
            </View>
            <View className="w-131">
              <Text className="font-medium text-2C2A2D text-12">商品编码</Text>
            </View>
            <View className="w-85">
              <Text className="font-medium text-2C2A2D text-12">库存</Text>
            </View>
          </View>
          {item.stockSkuList.map((stockItem, stockIndex) => {
            return (
              <View
                className="box-border flex flex-row items-center w-full pl-4 min-h-36 border-b-1px"
                key={stockItem.id}
              >
                <View className="w-131">
                  <Text className="break-all text-6A6A6A text-12">{stockItem.spec || '-'}</Text>
                </View>
                <View className="w-131">
                  <Text className="break-all text-6A6A6A text-12">{stockItem.skuCode || '-'}</Text>
                </View>
                <View className="w-85">
                  <Text className="text-6A6A6A text-12">{stockItem.inventoryCount || '-'}</Text>
                </View>
              </View>
            );
          })}
        </View>
      )}
      {/* 寄售商品3个表头*/}
      {isConsignmentGoods && item.stockSkuList.length > 0 && showConsignThreeHeader && (
        <View className="mt-10">
          <View className="box-border flex flex-row items-center w-full pl-4 min-h-36 bg-F3F5F7">
            <View className="w-100">
              <Text className="font-medium text-2C2A2D text-12">款式</Text>
            </View>
            <View className="w-100">
              <Text className="font-medium text-2C2A2D text-12">寄售码</Text>
            </View>
            <View className="w-48">
              <Text className="font-medium text-2C2A2D text-12">
                {item.consignmentStatus === ConsignmentGoodsStatus.WAIT_SHIP ? '未寄售' : '在途'}
              </Text>
            </View>
          </View>
          {item.stockSkuList.map(stockItem => {
            return (
              <View
                className="box-border flex flex-row items-center w-full pl-4 min-h-36 border-b-1px"
                key={stockItem.id}
              >
                <View className="w-100">
                  <Text className="break-all text-6A6A6A text-12">{stockItem.spec || '-'}</Text>
                </View>
                <View className="w-100">
                  <Text className="break-all text-6A6A6A text-12">{stockItem.skuCode || '-'}</Text>
                </View>
                <View className="w-48">
                  <Text className="text-6A6A6A text-12">
                    {item.consignmentStatus === ConsignmentGoodsStatus.WAIT_SHIP
                      ? stockItem.unConsignmentCount || '-'
                      : stockItem.passageCount || '-'}
                  </Text>
                </View>
              </View>
            );
          })}
        </View>
      )}
      {/* 寄售商品5个表头*/}
      {isConsignmentGoods && item.stockSkuList.length > 0 && showConsignFiveHeader && (
        <View className="mt-10">
          <View className="box-border flex flex-row items-center w-full pl-4 min-h-36 bg-F3F5F7">
            <View className="w-100">
              <Text className="font-medium text-2C2A2D text-12">款式</Text>
            </View>
            <View className="w-100">
              <Text className="font-medium text-2C2A2D text-12">寄售码</Text>
            </View>
            <View className="w-48">
              <Text className="font-medium text-2C2A2D text-12">寄售中</Text>
            </View>
            <View className="w-48">
              <Text className="font-medium text-2C2A2D text-12">已结算</Text>
            </View>
            <View className="w-48">
              <Text className="font-medium text-2C2A2D text-12">已取消</Text>
            </View>
          </View>
          {item.stockSkuList.map(stockItem => {
            return (
              <View
                className="box-border flex flex-row items-center w-full pl-4 min-h-36 border-b-1px"
                key={stockItem.id}
              >
                <View className="w-100">
                  <Text className="font-medium break-all text-2C2A2D text-12">
                    {stockItem.spec || '-'}
                  </Text>
                </View>
                <View className="w-100">
                  <Text className="font-medium text-2C2A2D text-12">
                    {stockItem.skuCode || '-'}
                  </Text>
                </View>
                <View className="w-48">
                  <Text className="font-medium text-2C2A2D text-12">
                    {stockItem.isConsignment || '-'}
                  </Text>
                </View>
                <View className="w-48">
                  <Text className="font-medium text-2C2A2D text-12">
                    {stockItem.settlementCount || '-'}
                  </Text>
                </View>
                <View className="w-48">
                  <Text className="font-medium text-2C2A2D text-12">
                    {stockItem.cancelcount || '-'}
                  </Text>
                </View>
              </View>
            );
          })}
        </View>
      )}
      {/* 受托商品3个表头*/}
      {isEntrustedGoods && item.stockSkuList.length > 0 && showEntrustedThreeHeader && (
        <View className="mt-10">
          <View className="box-border flex flex-row items-center w-full pl-4 min-h-36 bg-F3F5F7">
            <View className="w-131">
              <Text className="font-medium text-2C2A2D text-12">款式</Text>
            </View>
            <View className="w-131">
              <Text className="font-medium text-2C2A2D text-12">寄售码</Text>
            </View>
            <View className="w-85">
              <Text className="font-medium text-2C2A2D text-12">在途</Text>
            </View>
          </View>
          {item.stockSkuList.map(stockItem => {
            return (
              <View
                className="box-border flex flex-row items-center w-full pl-4 min-h-36 border-b-1px"
                key={stockItem.id}
              >
                <View className="w-131">
                  <Text className="break-all text-6A6A6A text-12">{stockItem.spec || '-'}</Text>
                </View>
                <View className="w-131">
                  <Text className="break-all text-6A6A6A text-12">{stockItem.skuCode || '-'}</Text>
                </View>
                <View className="w-85">
                  <Text className="text-6A6A6A text-12">{stockItem.passageCount || '-'}</Text>
                </View>
              </View>
            );
          })}
        </View>
      )}
      {/* 寄售商品7个表头*/}
      {isEntrustedGoods && item.stockSkuList.length > 0 && showEntrustedSevenHeader && (
        <ScrollView
          scrollX
          className="box-border mt-10 whitespace-nowrap"
          enhanced
          showScrollbar={false}
          // @ts-ignore
          showsHorizontalScrollIndicator={false}
        >
          <View className="w-fit">
            <View className="box-border flex flex-row items-center pl-4 min-h-36 bg-F3F5F7">
              <View className="w-120">
                <Text className="font-medium text-2C2A2D text-12">款式</Text>
              </View>
              <View className="w-120">
                <Text className="font-medium text-2C2A2D text-12">寄售码</Text>
              </View>
              <View className="w-48">
                <Text className="font-medium text-2C2A2D text-12">待销售</Text>
              </View>
              <View className="w-48">
                <Text className="font-medium text-2C2A2D text-12">已锁定</Text>
              </View>
              <View className="w-48">
                <Text className="font-medium text-2C2A2D text-12">未结算</Text>
              </View>
              <View className="w-48">
                <Text className="font-medium text-2C2A2D text-12">已结算</Text>
              </View>
              <View className="w-48">
                <Text className="font-medium text-2C2A2D text-12">已取消</Text>
              </View>
            </View>
            {item.stockSkuList.map(stockItem => {
              return (
                <View
                  className="box-border flex flex-row items-center w-full pl-4 min-h-36 border-b-1px"
                  key={stockItem.id}
                >
                  <View className="w-120">
                    <Text className="font-medium break-all text-2C2A2D text-12">
                      {stockItem.spec || '-'}
                    </Text>
                  </View>
                  <View className="w-120">
                    <Text className="font-medium break-all text-2C2A2D text-12">
                      {stockItem.skuCode || '-'}
                    </Text>
                  </View>
                  <View className="w-48">
                    <Text className="font-medium text-2C2A2D text-12">
                      {stockItem.waitSaleCount || '-'}
                    </Text>
                  </View>
                  <View className="w-48">
                    <Text className="font-medium text-2C2A2D text-12">
                      {stockItem.lockCount || '-'}
                    </Text>
                  </View>
                  <View className="w-48">
                    <Text className="font-medium text-2C2A2D text-12">
                      {stockItem.unsettledCount || '-'}
                    </Text>
                  </View>
                  <View className="w-48">
                    <Text className="font-medium text-2C2A2D text-12">
                      {stockItem.settlementCount || '-'}
                    </Text>
                  </View>
                  <View className="w-48">
                    <Text className="font-medium text-2C2A2D text-12">
                      {stockItem.cancelcount || '-'}
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>
        </ScrollView>
      )}
    </View>
  );
};

export default React.memo(StockDetailItem);
