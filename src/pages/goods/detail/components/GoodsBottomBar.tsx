/*
 * @Author: bruce
 * @Date: 2024-08-27 08:29:06
 * @FilePath: /seek-fish-taro/src/pages/goods/detail/components/GoodsBottomBar.tsx
 * @Description:
 */
import { IGoodsDetail } from '@/pages/goods/detail/hook';
import { Swiper, SwiperItem, View, Text, Image } from '@tarojs/components';
import React, { useCallback, useMemo } from 'react';
import { hoverOpacity } from '@/style/tools';
import SFButton from '@/components/SFButton';
import { showError } from '@/utils/toast';
import SvgImage from '@/components/base/SvgImage';

interface IGoodsBottomBarProps {
  onLikeClick: () => void;
  onAddCardClick: () => void;
  onBuyClick: () => void;
  onChatClick: () => void;
  onBiddingClick?: () => void; // 竞拍按钮点击事件
  detail?: IGoodsDetail;
}

const GoodsBottomBar: React.FC<IGoodsBottomBarProps> = ({
  detail,
  onLikeClick,
  onAddCardClick,
  onBuyClick,
  onChatClick,
  onBiddingClick = () => {}, // 默认空函数
}) => {
  const disabled = useMemo(() => {
    return !detail || detail.isSoldOut === 1;
  }, [detail]);

  const handleAddCardClick = useCallback(() => {
    if (disabled) {
      showError('商品已售罄');
      return;
    }
    onAddCardClick();
  }, [disabled, onAddCardClick]);

  const handleBuyClick = useCallback(() => {
    if (disabled) {
      showError('商品已售罄');
      return;
    }
    onBuyClick();
  }, [disabled, onBuyClick]);

  return (
    <View className="box-border absolute bottom-0 left-0 right-0 flex flex-row justify-end h-84 bg-FAFAFA pr-17 pt-15 border-t-1px border-BDC5CD">
      <View
        className="flex flex-col items-center h-40 grow tap"
        {...hoverOpacity}
        onClick={onChatClick}
      >
        <SvgImage name="svg_goods_customer" className="w-16 h-16" />
        <Text className="text-black text-14">联系卖家</Text>
      </View>
      <View
        className="flex flex-col items-center h-40 grow tap"
        {...hoverOpacity}
        onClick={onLikeClick}
      >
        <SvgImage
          name={detail?.favorite ? 'svg_goods_goods-like-16-active' : 'svg_goods_goods-like-16'}
          className="w-16 h-16"
        />
        <Text className="text-black text-14">收藏</Text>
      </View>
      <View
        className="flex flex-col items-center h-40 grow tap"
        {...hoverOpacity}
        onClick={onBiddingClick}
      >
        <SvgImage
          name={detail?.favorite ? 'svg_goods_goods-like-16-active' : 'svg_goods_goods-like-16'}
          className="w-16 h-16"
        />
        <Text className="text-black text-14">竞拍</Text>
      </View>
      <SFButton
        type="black"
        size="normal"
        plain
        onClick={handleAddCardClick}
        disabled={disabled}
        width="none"
        className="w-120 mr-7"
      >
        加入购物车
      </SFButton>
      <SFButton
        type="primary"
        size="normal"
        onClick={handleBuyClick}
        disabled={disabled}
        width="none"
        className="w-120"
      >
        立即购买
      </SFButton>
    </View>
  );
};

export default React.memo(GoodsBottomBar);
