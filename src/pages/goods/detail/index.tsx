import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { View, Image, Text, Input, Swiper, SwiperItem, ScrollView } from '@tarojs/components';

import SFLayout from '@/layouts';
import SFTabs from '@/components/SFTabs';
import { navigateTo } from '@/utils/router';
import { isWeapp } from '@/utils/platform';

import GoodsDetailBanner from '@/pages/goods/detail/components/GoodsDetailBanner';
import GoodsDetailTopInfo from '@/pages/goods/detail/components/GoodsDetailTopInfo';
import GoodsDetailInfo from '@/pages/goods/detail/components/GoodsDetailInfo';
import GoodsDetailImages from '@/pages/goods/detail/components/GoodsDetailImages';
import GoodsBottomBar from '@/pages/goods/detail/components/GoodsBottomBar';
import { bottomSafeArea, pix2px } from '@/utils/screen';
import { useUserStatusHook } from '@/hooks/useUserStatusHook';
import { useOrderStore } from '@/store/order';
import ShareGoodsPanel from '@/pages/workspace/components/ShareGoodsPanel';
import SFImage from '@/components/SFImage';
import SvgImage from '@/components/base/SvgImage';
import classNames from 'classnames';
import SpecsModal from './components/SpecsModal';
import BuyPanel from './components/BuyPanel';
import { useGoodsDetailHook } from './hook';
import BiddingModal from './components/BiddingModal';

const tabs = ['商品详情', '官方素材'];

export default function Detail(params: any) {
  const {
    preview,
    detail,
    handleLikeClick,
    onCartAppend,
    showSharePanel,
    setShowSharePanel,
    hideSharePanel,
    handleShare,
    isModalOpen,
    setIsModalOpen,
    handleStartAuction,
  } = useGoodsDetailHook();

  useUserStatusHook();

  const [opacity, setOpacity] = useState(0);
  const [currentTab, setCurrentTab] = useState(0);
  const [panelType, setPanelType] = useState<'buy' | 'addCart' | 'none'>('none');
  const handleBuy = useOrderStore(state => state.handleBuy);
  const [useWy, setUseWy] = useState(false);
  const [showSpecsModal, setShowSpecsModal] = useState(false);
  const bgColor = useMemo(() => `rgba(255,255,255,${opacity})`, [opacity]);
  const detail2 = {
    id: '1',
    name: 'Hermes Birkin 30',
    subtitle: '深棕色',
    condition: '95新',
    price: 68000,
    originalPrice: 168000,
    discount: '4折',
    location: '上海',
    spuImages: [
      'https://images.pexels.com/photos/1152077/pexels-photo-1152077.jpeg?auto=compress&cs=tinysrgb&w=800',
      'https://images.pexels.com/photos/1152077/pexels-photo-1152077.jpeg?auto=compress&cs=tinysrgb&w=800',
      'https://images.pexels.com/photos/1152077/pexels-photo-1152077.jpeg?auto=compress&cs=tinysrgb&w=800',
    ],
    attachments: ['防尘袋', '钥匙', '锁头', '保卡', '购物袋', '配件盒'],
    guarantees: [
      { icon: '✓', title: '正品保障', color: '#3B82F6' },
      { icon: '✓', title: '专业鉴定', color: '#3B82F6' },
      { icon: '✓', title: '七天退换', color: '#3B82F6' },
      { icon: '✓', title: '顺丰包邮', color: '#3B82F6' },
    ],
    specs: [
      { name: '品牌', value: 'Hermes' },
      { name: '型号', value: 'Birkin 30' },
      { name: '材质', value: 'Togo小牛皮' },
      { name: '颜色', value: '深棕色' },
      { name: '尺寸', value: '30×22×16cm' },
      { name: '重量', value: '约1.2kg' },
    ],
    storeDTO: {
      storeName: '林小姐',
      storeLogo:
        'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=200',
      registerTime: '2',
      saleQuantity: '已售出32件商品',
      positiveReviewRate: '98',
      averageResponseTime: '24小时',
      shippingSpeed: '48小时',
    },
    officialMaterials: [
      {
        id: 1,
        image:
          'https://images.pexels.com/photos/1152077/pexels-photo-1152077.jpeg?auto=compress&cs=tinysrgb&w=400',
        description:
          '这款Birkin包具的太百搭了！深棕色超级显气质，搭配金色五金简直绝配。无论是通勤还是约会都能hold住全场～#爱马仕 #奢侈品 #包包分享',
      },
      {
        id: 2,
        image:
          'https://images.pexels.com/photos/1152077/pexels-photo-1152077.jpeg?auto=compress&cs=tinysrgb&w=400',
        description:
          'Birkin30的容量太感人了！能装下我的iPad、化妆包、钱包还有各种小物件，反正就是能装！金属扣设计不愧是爱马仕的经典之作！#奢侈品开箱 #包包测评',
      },
      {
        id: 3,
        image:
          'https://images.pexels.com/photos/1152077/pexels-photo-1152077.jpeg?auto=compress&cs=tinysrgb&w=400',
        description:
          '分享我的Birkin搭配心得：深棕色配色太太太绝了！秋冬季节背这个颜色低调又有内涵，姐妹们快冲了！#奢侈品搭配 #秋冬穿搭',
      },
    ],
  };
  // 详细规格参数数据
  const detailSpecs = {
    basicInfo: [
      { name: '品牌', value: 'Rolex' },
      { name: '系列', value: 'Submariner' },
      { name: '编号', value: '126610LN' },
      { name: '产地', value: '瑞士' },
      { name: '出产厂商', value: '劳力士制表公司' },
    ],
    movementInfo: [
      { name: '机芯类型', value: '自动机械' },
      { name: '机芯型号', value: 'Cal.3235' },
      { name: '机芯厚度', value: '28.5mm' },
      { name: '机芯厚度', value: '6.37mm' },
      { name: '摆频', value: '28800次/小时' },
      { name: '宝石数', value: '31颗' },
      { name: '动力储备', value: '70小时' },
      { name: '避震装置', value: 'Paraflex' },
    ],
    appearanceSpecs: [
      { name: '表径', value: '41mm' },
      { name: '表壳厚度', value: '12.7mm' },
      { name: '表链间距', value: '21mm' },
      { name: '表链间隔', value: '18mm' },
      { name: '重量', value: '约155g' },
      { name: '防水性能', value: '300米' },
    ],
    materialSpecs: [
      { name: '表壳材质', value: '904L精钢' },
      { name: '表圈材质', value: '陶瓷' },
      { name: '表链材质', value: '蓝宝石水晶玻璃' },
      { name: '表带材质', value: '904L精钢' },
      { name: '表镜材质', value: '904L精钢' },
    ],
    appearanceDetails: [
      { name: '表盘颜色', value: '黑色' },
      { name: '表盘形状', value: '圆形' },
      { name: '表带颜色', value: '银色' },
      { name: '表扣类型', value: '蚝式折叠扣' },
      { name: '表底类型', value: '旋入式底盖' },
      { name: '时标类型', value: '圆点或条形' },
    ],
    sizeWeight: [
      { name: '长度', value: '30cm' },
      { name: '宽度', value: '22cm' },
      { name: '高度', value: '16cm' },
      { name: '手柄高度', value: '9cm' },
      { name: '重量', value: '1.2kg' },
    ],
    packagingInfo: [
      { name: '包装材质', value: '豪马仕橙色礼盒' },
      { name: '包装尺寸', value: '35×25×20cm' },
      { name: '包装重量', value: '约1.8kg' },
    ],
  };

  const opacityHeight = 300;
  const handleScroll = e => {
    let scrollTop = e.detail.scrollTop;
    // 处理非0异常
    if (scrollTop < 0) scrollTop = 0;
    if (scrollTop > opacityHeight) scrollTop = opacityHeight;
    const _opacity = scrollTop / opacityHeight;
    setOpacity(_opacity);
  };

  const handleTabChange = useCallback((index: number) => {
    setCurrentTab(index);
  }, []);

  // 购买
  const handleBuyClick = () => {
    // 判断是否单SKU
    if (!detail) {
      return;
    }
    if (detail.skuDtoList?.length === 1 && !detail.skuDtoList[0].spec) {
      // 单SKu 并且没有规格名称 直接购买
      handleBuy(detail.storeDTO.storeId, [
        {
          buyCount: 1,
          selectWy: useWy ? 1 : 0,
          skuId: detail.skuDtoList[0].id,
        },
      ]);
    } else {
      setPanelType('buy');
      // 设置购买标记
    }
  };

  // 去客服
  const handleChatClick = () => {
    navigateTo({
      url: `/pages/im/chat/index?receiveId=${detail?.storeDTO?.userId}&goodsId=${detail?.id}`,
    });
  };

  // 加入购物车
  const handleAddCartClick = () => {
    if (!detail) {
      return;
    }

    if (detail.skuDtoList?.length === 1) {
      // 单SKu 直接加购
      onCartAppend(detail.skuDtoList[0].id);
    } else {
      // 设置加购标记
      setPanelType('addCart');
    }
  };

  // 规格型号数组
  const specList = [
    {
      name: '品牌',
      value: detail?.brandName,
    },
  ];

  const hideBuyPanel = useCallback(() => {
    setPanelType('none');
  }, []);

  const handleShopClick = useCallback(() => {
    navigateTo({ url: '/pages/goods/shop/index?id=' + detail?.storeDTO.storeId });
  }, [detail]);
  // 显示规格参数弹窗
  const handleShowSpecsModal = useCallback(() => {
    setShowSpecsModal(true);
  }, []);

  // 隐藏规格参数弹窗
  const handleHideSpecsModal = useCallback(() => {
    setShowSpecsModal(false);
  }, []);

  // 规格弹窗中的收藏操作
  const handleSpecsCollect = useCallback(() => {
    handleLikeClick();
  }, [handleLikeClick]);

  // 规格弹窗中的分享操作
  const handleSpecsShare = useCallback(() => {
    setShowSharePanel(true);
  }, [setShowSharePanel]);

  // 规格弹窗中的购买操作
  const handleSpecsBuy = useCallback(() => {
    handleHideSpecsModal();
    handleBuyClick();
  }, [handleBuyClick]);

  const productInfo = {
    image: '', // 替换为实际图片
    name: 'Hermes Birkin 30 深棕色',
    condition: '95新',
    currentPrice: 68000,
    originalPrice: 169000,
  };

  return (
    <SFLayout
      showNavigation
      navigationOptions={{
        // style: {
        //   backgroundColor: bgColor,
        // },
        // absolute: true,
        showLeftIcon: true,
        leftIcon: 'back',
        showRightIcon: !isWeapp,
        rightIcons: [
          { icon: 'svg_shopping-cart', key: 'cart', className: 'w-20 h-20' },
          { icon: 'svg_share-square', key: 'share', className: 'w-20 h-20' },
        ],
        onRightIconClick(key) {
          // if (key === 'share') {} else if ()
          console.log('🚀 ~ onRightIconClick ~ key:', key);
          if (key === 'cart') {
            navigateTo({
              url: '/pages/goods/shoppingcart/index',
            });
          } else if (key === 'share') {
            setShowSharePanel(true);
          }
        },
      }}
    >
      <ScrollView
        className="flex flex-col w-screen h-screen"
        style={{ flex: 1, overflow: 'hidden' }}
        scrollY
        enableFlex
        onScroll={handleScroll}
      >
        <GoodsDetailBanner images={detail?.spuImages} />
        <GoodsDetailTopInfo
          detail={detail}
          onBuyClick={handleBuyClick}
          useWy={useWy}
          onUseWyChange={setUseWy}
        />
        {/* 商品详情 */}
        {detail?.description && (
          <View className="px-16 mt-12">
            <View>
              <Text className="text-18 text-black font-semibold">商品详情</Text>
            </View>
            <View className="p-10 bg-F9FAFB mt-12 rounded-6 text-14 text-4B5563">
              {detail?.description}
            </View>
          </View>
        )}

        {/* 附件清单 */}
        <View className="bg-F9FAFB mt-12 mx-16 p-12">
          <View className="text-base font-semibold mb-12">附件清单</View>
          <View className="flex flex-row flex-wrap gap-2">
            {detail2.attachments.map((item, index) => (
              <View
                key={index}
                className="bg-blue-600 rounded-full flex flex-row items-center gap-3 w-101 mb-12"
              >
                <SvgImage name="svg_icon_tick" className="w-14 h-14" />
                {/* <Text className="text-xs text-4B5563">✓</Text> */}
                <Text className="text-xs text-4B5563">{item}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* 规格参数 */}
        <View className="px-16 mt-12">
          <View>
            <Text className="text-18 text-black font-semibold">规格参数</Text>
          </View>
          <View className="p-16 bg-F9FAFB mt-12 rounded-6">
            {specList.map(item => (
              <View key={item.name}>
                <View className="text-14 text-6B7280">{item.name}</View>
                <View className="text-14 mt-6 text-black">{item.value}</View>
              </View>
            ))}
            <View
              className="text-center mt-8 gap-3 flex flex-row items-center justify-center"
              onClick={handleShowSpecsModal}
            >
              <Text className="text-14 text-1E40AF">查看更多参数</Text>
              <SvgImage name="svg_arrow_down" className="w-14 h-14 text-1E40AF" />
            </View>
          </View>
        </View>
        {/* 卖家信息 */}
        <View className="px-16 mt-12">
          <View>
            <Text className="text-18 text-black font-semibold">卖家信息</Text>
          </View>
          <View className="p-16 bg-F9FAFB mt-12 rounded-6">
            <View className="flex flex-row items-center">
              <SFImage className="w-48 h-48 rounded-full" src={detail?.storeDTO?.storeLogo} />
              <View className="ml-8">
                <View className="text-14 text-black font-semibold">
                  {detail?.storeDTO?.storeName}
                </View>
                <View className="flex flex-row mt-6 text-14 text-6B7280">
                  <Text>注册{detail?.storeDTO?.registerTime}年</Text>
                  <Text className="ml-4 mr-4">|</Text>
                  <Text>{detail?.storeDTO?.saleQuantity}款在售</Text>
                </View>
              </View>
            </View>
            <View className="flex flex-row justify-between mt-16">
              <View className="flex flex-col">
                <Text className="text-14 text-black font-semibold text-center">
                  {detail?.storeDTO?.positiveReviewRate}%
                </Text>
                <Text className="text-14 text-6B7280 mt-10">好评率</Text>
              </View>
              <View className="flex flex-col">
                <Text className="text-14 text-black font-semibold text-center">
                  {detail?.storeDTO?.averageResponseTime}小时
                </Text>
                <Text className="text-14 text-6B7280 mt-10">平均回复</Text>
              </View>
              <View className="flex flex-col">
                <Text className="text-14 text-black font-semibold text-center">
                  {detail?.storeDTO?.shippingSpeed}小时
                </Text>
                <Text className="text-14 text-6B7280 mt-10">发货速度</Text>
              </View>
            </View>
          </View>
        </View>
        {/* 交易须知 */}
        <View className="px-16 mt-12">
          <View>
            <Text className="text-18 text-black font-semibold">交易须知</Text>
          </View>
          <View className="p-16 bg-F9FAFB mt-12 rounded-6">
            {detail?.tradingNotice?.map((item, index) => (
              <View
                key={item.title}
                className={classNames('flex flex-row items-center', index !== 0 && 'mt-10')}
              >
                <SvgImage name="svg_icon_tick" className="w-14 h-14" />
                <View className="text-14 text-black ml-10">{item}</View>
              </View>
            ))}
          </View>
        </View>

        <SFTabs
          className="px-16"
          fontSizeClass="text-16"
          tabs={tabs}
          current={currentTab}
          onCurrentChange={handleTabChange}
        />
        {/* 商品信息 */}
        {currentTab === 0 && <GoodsDetailInfo detail={detail} />}
        {/* {currentTab === 1 && <GoodsDetailImages images={detail?.spuDetailImages} />} */}
        {currentTab === 1 && <GoodsDetailImages value={detail?.goodsDetails} />}
        <View className="w-1 h-84 shrink-0" />
      </ScrollView>
      {!preview && (
        <GoodsBottomBar
          detail={detail}
          onLikeClick={handleLikeClick}
          onAddCardClick={handleAddCartClick}
          onBuyClick={handleBuyClick}
          onChatClick={handleChatClick}
          onBiddingClick={() => setIsModalOpen(true)}
        />
      )}
      {preview && (
        <View
          className="absolute bottom-0 left-0 right-0 flex flex-row justify-center bg-2C2A2DB2"
          style={{ height: 40 + pix2px(bottomSafeArea()) }}
        >
          <Text className="mt-12 font-medium text-white text-12">商品页面预览中</Text>
        </View>
      )}

      <BuyPanel
        panelType={panelType}
        detail={detail}
        hideBuyPanel={hideBuyPanel}
        onAddCart={onCartAppend}
        useWy={useWy}
        onUseWyChange={setUseWy}
      />
      <ShareGoodsPanel
        spuId={detail?.id}
        isOpened={showSharePanel}
        onClose={hideSharePanel}
        wxShare={handleShare}
      />
      {/* 规格参数弹窗 */}
      <SpecsModal
        isOpen={showSpecsModal}
        onClose={handleHideSpecsModal}
        specs={detailSpecs}
        onCollect={handleSpecsCollect}
        onShare={handleSpecsShare}
        onBuy={handleSpecsBuy}
      />
      {detail && (
        <BiddingModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          productInfo={detail}
          onStartAuction={handleStartAuction}
        />
      )}
    </SFLayout>
  );
}
