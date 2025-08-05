/*
 * @Author: bruce
 * @Date: 2024-11-16 19:47:31
 * @FilePath: /seek-fish-taro/src/pages/order/entrusted/created/components/GoodsListPopup.tsx
 * @Description: 寄售方弹窗
 */
import FloatLayout from '@/components/base/FloatLayout';
import { View, Text, ScrollView } from '@tarojs/components';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { bottomSafeArea, px2pix } from '@/utils/screen';
import SvgImage from '@/components/base/SvgImage';
import SFSearch from '@/components/SFSearch';
import request from '@/utils/request';
import { useScrollViewHook } from '@/hooks/useScrollViewHook';
import classNames from 'classnames';
import GoodsItem from './GoodsItem';
import type { IEntrustedGoodsItemPopup } from '../../types';

interface IStoreInfo {
  saleQuantity: number;
  storeId: number;
  storeLogo: string;
  storeName: string;
  userId: number;
  wyStrictFlag: string;
}

const GoodsListPopup: React.FC<{
  show: boolean;
  sellerId: number;
  merchantId: number; // 寄售方ID
  onCancel: any;
  onConfirm: any;
}> = ({ show = false, sellerId, merchantId, onCancel, onConfirm }) => {
  const [list, setList] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const pageNo = useRef(1);
  const keyword = useRef('');
  const hasMore = useMemo(() => list.length < total, [list, total]);
  const { containerHeight: scrollViewHeight } = useScrollViewHook({ topHeight: 240 });
  const [isBaseStore, setIsBaseStore] = useState(false);

  const onSearch = (val: string) => {
    keyword.current = val;
    pageNo.current = 1;
    onGetGoodsList();
  };

  useEffect(() => {
    if (show) {
      onGetGoodsList();
    }
  }, [show]);

  // 获取管理方绑定店铺
  const onGetBindStoreInfo = async (managerInfo: IStoreInfo, entrustedInfo: IStoreInfo) => {
    const { storeId } = managerInfo;
    if (!storeId) return;
    const { res, err } = await request.get('trade-service/v1/wuyuHomeBaseInfo/get', {
      id: storeId,
    });
    if (!err) {
      setIsBaseStore(res.relationSellerId === entrustedInfo.storeId);
    }
  };

  const onGetGoodsList = async () => {
    if (!sellerId) return;
    const { res, err } = await request.post('goods-service/goodsSpu/getSpuListByStoreId', {
      storeId: sellerId,
      merchantId,
      pageNo: pageNo.current,
      limit: 10,
      keyword: keyword.current,
    });
    if (!err) {
      const { total: _total, records = [] } = res;
      records.forEach(item => {
        item.skuList?.forEach(skuItem => {
          skuItem['checked'] = false;
          skuItem['quantity'] = 1;
          skuItem['canBuyCount'] = 9999;
          skuItem['totalAmount'] = skuItem.goodsConsignmentPrice;
        });
      });
      console.log('records::', records);
      setTotal(_total);
      if (pageNo.current === 1) {
        setList([...records]);
        if (records.length) {
          const { entrusted, manageStore } = records[0];
          onGetBindStoreInfo(manageStore, entrusted);
        }
      } else {
        setList([...list, ...records]);
      }
    }
  };

  const onScrollToLower = () => {
    if (hasMore) {
      pageNo.current += 1;
      onGetGoodsList();
    }
  };

  const floatLayoutHeight = useMemo(() => {
    const bottomHeight = bottomSafeArea() > 0 ? bottomSafeArea() : 20;
    const popupHeight = px2pix(44 + 84 + 40, 1) + scrollViewHeight + bottomHeight;
    return popupHeight;
  }, []);

  const handleConfirm = () => {
    if (disabled) return;
    let checkedList: any[] = [];
    list.forEach(item => {
      const { spuImageUrl, brandEnName, brandName } = item;
      item.skuList.forEach(skuItem => {
        const {
          id,
          totalAmount,
          quantity,
          skuName = '',
          skuProperties = '',
          skuCode,
          checked,
          spec,
          goodsName,
          skuImage,
          goodsConsignmentPrice,
        } = skuItem;

        if (checked) {
          checkedList.push({
            skuId: id,
            skuPic: skuImage || spuImageUrl,
            brandNameEn: brandEnName,
            goodAmount: totalAmount,
            brandName,
            skuName,
            quantity,
            skuProperties,
            skuCode,
            spec,
            goodsName,
            consignmentAmount: goodsConsignmentPrice,
          });
        }
      });
    });
    onConfirm({ goodsList: checkedList, isBaseStore });
    onCancel();
  };

  const onChangeGoodsItem = data => {
    const { goodsIndex } = data;
    list[goodsIndex].allChecked = !list[goodsIndex].allChecked;
    list[goodsIndex].skuList.forEach(item => {
      item.checked = list[goodsIndex].allChecked;
    });
    setList([...list]);
  };

  const onSkuItemChange = data => {
    const { skuIndex, goodsIndex } = data;
    list[goodsIndex].skuList[skuIndex].checked = !list[goodsIndex].skuList[skuIndex].checked;
    let allChecked = list[goodsIndex].skuList.every(item => item.checked);
    if (allChecked) {
      // 所有SKU选中
      list[goodsIndex].allChecked = true;
    }
    let allUnChecked = list[goodsIndex].skuList.every(item => !item.checked);
    if (allUnChecked) {
      // 所有SKU取消
      list[goodsIndex].allChecked = false;
    }
    setList([...list]);
  };

  // sku增加购买数量
  const onSkuItemChangeCount = data => {
    const { skuIndex, goodsIndex, quantity } = data;
    list[goodsIndex].skuList[skuIndex].quantity = quantity;
    const { checked, goodAmount } = list[goodsIndex].skuList[skuIndex];
    //选中
    if (!checked) {
      list[goodsIndex].skuList[skuIndex].checked = true;
    }
    list[goodsIndex].skuList[skuIndex].totalAmount = quantity * goodAmount;
    setList([...list]);
  };

  const disabled = useMemo(() => {
    return !list?.some(item => item?.skuList?.some(skuItem => skuItem.checked));
  }, [list]);

  return (
    <FloatLayout
      isOpened={show}
      onClose={onCancel}
      showCloseIcon={false}
      height={floatLayoutHeight}
    >
      <View className="box-border w-full bg-white">
        <View className="relative flex flex-row items-center justify-center w-full bg-white h-44">
          <Text className="font-medium text-2C2A2D text-18">选择商品</Text>
          <View
            className="absolute flex flex-row items-center justify-end right-12 top-12 z-1"
            onClick={onCancel}
          >
            <SvgImage name="svg_close-small" className="w-14 h-14" />
          </View>
        </View>

        <View className="box-border flex flex-row items-center w-full px-12 mb-8">
          <View className="w-317">
            <SFSearch placeholder="商品标题/品牌" onSearch={onSearch} />
          </View>
          <View className="ml-4">
            <Text className="text-2C2A2D text-14">搜索</Text>
          </View>
        </View>

        <View
          className="box-border flex flex-row items-center w-full px-12 h-26"
          style={{ backgroundColor: 'rgba(248, 191, 130, 0.30)' }}
        >
          <Text className="text-2C2A2D text-12">
            只支持选择受托商品中库存状态为“待销售”的商品。
          </Text>
        </View>

        <ScrollView
          className="w-full"
          scrollY
          enhanced
          showScrollbar={false}
          style={{ height: scrollViewHeight }}
          // @ts-ignore
          showsVerticalScrollIndicator={false}
          onScrollToLower={onScrollToLower}
        >
          <View className="box-border w-full h-full p-12">
            {list.length > 0 &&
              list.map((item, index) => {
                return (
                  <GoodsItem
                    key={index}
                    goodsItem={item}
                    goodsIndex={index}
                    onChangeItem={onChangeGoodsItem}
                    onSkuChange={onSkuItemChange}
                    onSkuChangeCount={onSkuItemChangeCount}
                  />
                );
              })}
            {list.length === 0 && (
              <View
                className="flex flex-row items-center justify-center w-full h-full bg-white"
                style={{ height: scrollViewHeight }}
              >
                <View className="flex flex-col items-center justify-center">
                  <SvgImage name="svg_sale_empty" className="w-64 h-64" />
                  <View className="mt-19">
                    <Text className="font-medium text-black text-20">暂无商品</Text>
                  </View>
                </View>
              </View>
            )}
          </View>
        </ScrollView>

        <View className="flex flex-row items-center justify-center h-84" onClick={handleConfirm}>
          <View
            className={classNames(
              'flex flex-row items-center justify-center w-343 h-38  rounded-4',
              disabled ? 'bg-BDBDBD' : 'bg-2C2A2D',
            )}
          >
            <Text className="text-white text-20">确定</Text>
          </View>
        </View>
      </View>
    </FloatLayout>
  );
};

export default React.memo(GoodsListPopup);
