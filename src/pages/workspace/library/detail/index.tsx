import SFLayout from '@/layouts';
import SFTabs from '@/components/SFTabs';
import { Text, View, Image } from '@tarojs/components';
import React, { useCallback, useState, useEffect } from 'react';
import Taro from '@tarojs/taro';
import request from '@/utils/request';
import { IGoodsDetail } from '@/pages/goods/detail/hook';
import KeyboardAwareScrollView from '@/components/base/KeyboardAwareScrollView';
import { useScrollViewHook } from '@/hooks/useScrollViewHook';
import GoodsMainInfoCard from './components/GoodsMainInfoCard';
import GoodsBaseInfoCard from './components/GoodsBaseInfoCard';
import GoodsDetailInfoCard from './components/GoodsDetailInfoCard';
import GoodsOtherInfoCard from './components/GoodsOtherInfoCard';
import SendInfoCard from './components/SendInfoCard';
import ShipInfoCard from './components/ShipInfoCard';
import WuYuServiceCard from './components/WuYuServiceCard';
import { INFO_DATA_DEFAULT } from './type';

const TABS = ['寄售商品信息', '寄售情况'];

export default function Library() {
  const [currentTab, setCurrentTab] = useState(0);
  const [infoData, setInfoData] = useState(INFO_DATA_DEFAULT);
  const [showBarCode, setShowBarCode] = useState(false);

  const openBarCode = () => {
    setShowBarCode(true);
  };
  const hideBarCode = () => {
    setShowBarCode(false);
  };
  const { params } = Taro.useRouter();

  const handleTabChange = useCallback((index: number) => {
    setCurrentTab(index);
  }, []);

  const attachmentStr = (_attachment?: string) => {
    if (_attachment) {
      let list: any = [];
      try {
        const _list = JSON.parse(_attachment);
        if (Array.isArray(_list)) {
          list = _list;
        }
      } catch (err) {
        console.error('解析规格失败', _attachment);
      }
      if (list?.length > 0) {
        return list
          .filter(item => item && item?.value)
          .map(item => {
            if (item?.data) {
              return `${item.key}（${item.data}）`;
            }
            return item.key;
          })
          .join('，');
      }
    }
    return '';
  };

  // 初始化与整合页面数据
  const initInfo = useCallback((goodsData, orderData, shipData) => {
    const _infoData = JSON.parse(JSON.stringify(INFO_DATA_DEFAULT));

    _infoData.goodsName = goodsData.goodsName || '';
    _infoData.spuImages = (goodsData.spuImages || []).map((url: string) => ({ url }));
    _infoData.categoryName = goodsData.categoryName || '--';
    _infoData.brandName = goodsData.brandName || '--';
    try {
      const goodsDetails = JSON.parse(goodsData.goodsDetails);
      if (typeof goodsDetails === 'object' && goodsDetails.length > 0) {
        _infoData.goodsDetails = goodsDetails;
      } else {
        throw new Error('解析商品细节出错');
      }
    } catch (err) {
      _infoData.goodsDetails = [];
    }
    _infoData.spuId = orderData.spuId;
    _infoData.commissionStoreName = orderData.commissionStoreName || '--';
    _infoData.wyBaseName = orderData.wyBaseName || '--';
    _infoData.businessNo = orderData.businessNo || '--';
    _infoData.businessName = orderData.businessName || '';
    _infoData.shipList = shipData || [];
    _infoData.orderId = orderData.id || 0;
    _infoData.params = goodsData.params || [];
    _infoData.specName = goodsData.specName || [];
    _infoData.specPoolList = goodsData.specPoolList || [];
    _infoData.consignmentLowAmount = orderData.consignmentLowAmount || '--';
    _infoData.consignmentHigAmount = orderData.consignmentHigAmount || '--';
    _infoData.lowPubPrice = goodsData.lowMarketPrice || '--';
    _infoData.highPubPrice = goodsData.highMarketPrice || '--';
    const skuDtoListOne = goodsData.skuDtoList?.[0] || {};
    _infoData.consignmentNo = skuDtoListOne.skuCode || '--';
    _infoData.goodsCode = skuDtoListOne.goodsCode || '--';
    _infoData.barCode = skuDtoListOne.barcode || '';
    _infoData.waitdeliveNum = skuDtoListOne.waitdeliveNum || '0';
    _infoData.passagenum = skuDtoListOne.passagenum || '0';
    _infoData.consigningnum = skuDtoListOne.consigningnum || '0';
    _infoData.settlednum = skuDtoListOne.settlednum || '0';
    _infoData.cancelnum = skuDtoListOne.cancelnum || '0';
    _infoData.attachment = attachmentStr(skuDtoListOne.attachment || '');
    _infoData.unSettleNum = orderData.unSettleNum || '';
    _infoData.consignmentState = orderData.consignmentState || '';
    _infoData.consignmentStateDesc = orderData.consignmentStateDesc || '--';

    setInfoData(_infoData);
    Taro.hideLoading();
  }, []);

  const getData = useCallback(() => {
    Taro.showLoading();
    const { spuId } = params;
    const promiseList = [
      // 获取商品详情
      request.get<IGoodsDetail>('goods-service/goodsSpu/getSpuDetail', { id: spuId }),
      // 获取订单详情
      request.post<IGoodsDetail>(
        `trade-service/v1/consignmentOrder/getInforBySpuId?spuId=${spuId}`,
      ),
    ];
    Promise.all(promiseList)
      .then(resList => {
        const [goodsRes, orderRes] = resList;
        const goodsData = goodsRes?.res;
        const orderData = orderRes?.res;
        if (!goodsData) throw new Error('查询商品信息出错');
        if (!orderData) throw new Error('查询订单信息出错');
        // 查询物流信息
        request
          .post<IGoodsDetail>('trade-service/v1/consignmentOrder/getShippingInfoByNo', {
            consignmentOrderId: orderData?.id,
          })
          .then(shipRes => {
            const shipData = shipRes?.res;
            if (!shipData) throw new Error('查询物流信息出错');
            initInfo(goodsData, orderData, shipData);
          })
          .catch(err => {
            Taro.hideLoading();
          });
      })
      .catch(err => {
        Taro.hideLoading();
      });
  }, []);

  useEffect(() => {
    getData();
  }, []);

  const Popup = () => {
    return (
      <View
        className="absolute top-0 left-0 w-full h-screen sf-overflay flex flex-col justify-center items-center z-999"
        style="background-color: rgba(0, 0, 0, 0.4);"
      >
        <View className="bg-FFFFFF rounded-8 w-270">
          <View className="h-64 flex flex-col justify-center items-center text-17 font-medium">
            <Text>条形码</Text>
          </View>
          <View className="px-18 py-40">
            <Image src={infoData.barCode} className="w-full" mode="widthFix" />
          </View>
          <View
            className="h-44 flex flex-col justify-center items-center text-18 text-165DFF"
            style="border-top: 1px solid #E5E6EB"
            onClick={hideBarCode}
          >
            <Text>关闭</Text>
          </View>
        </View>
      </View>
    );
  };

  const cardClass = 'mx-8 mb-12 px-8 py-12 bg-FFFFFF rounded-4';
  const { containerHeight } = useScrollViewHook({ bottomHeight: 0, topHeight: 41 });

  return (
    <SFLayout
      navigationOptions={{
        title: '查看商品信息',
        leftIcon: 'back',
        showLeftIcon: true,
      }}
      showNavigation
    >
      {showBarCode && Popup()}
      <SFTabs
        className="px-16 mt-12"
        tabs={TABS}
        current={currentTab}
        onCurrentChange={handleTabChange}
        position="left"
        activeColorClass="text-F8BF82"
        activeColorBgClass="bg-F8BF82"
        activeLineWidthClass="w-24"
        fontSizeClass="text-16"
      />
      <KeyboardAwareScrollView
        scrollY
        className="box-border"
        // style={scrollStyle}
        style={{ height: containerHeight }}
        showScrollbar={false}
        // @ts-ignore
        showsVerticalScrollIndicator={false}
      >
        <View className="bg-EFEFEF" style="min-height: 100%">
          {currentTab === 0 && (
            <View className="py-12">
              <GoodsMainInfoCard infoData={infoData} cardClass={cardClass} />
              <GoodsBaseInfoCard infoData={infoData} cardClass={cardClass} />
              <GoodsDetailInfoCard infoData={infoData} cardClass={cardClass} />
              <GoodsOtherInfoCard
                infoData={infoData}
                cardClass={cardClass}
                openBarCode={openBarCode}
              />
            </View>
          )}
          {currentTab === 1 && (
            <View className="py-12">
              <SendInfoCard infoData={infoData} cardClass={cardClass} />
              {infoData.shipList.map(item => item.packageTypeDesc).includes('退货包裹') && (
                <WuYuServiceCard infoData={infoData} cardClass={cardClass} />
              )}
              {infoData.shipList.length > 0 && (
                <View className={cardClass}>
                  {infoData.shipList.map((item, index) => (
                    <View style={{ paddingTop: index > 0 ? '12px' : '0' }} key={index}>
                      <ShipInfoCard data={item} orderId={infoData.orderId} index={index} />
                    </View>
                  ))}
                </View>
              )}
            </View>
          )}
        </View>
      </KeyboardAwareScrollView>
    </SFLayout>
  );
}
