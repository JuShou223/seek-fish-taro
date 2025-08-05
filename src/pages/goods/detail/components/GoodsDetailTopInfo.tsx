import { IGoodsDetail } from '@/pages/goods/detail/hook';
import { navigateTo } from '@/utils/router';
import { Swiper, SwiperItem, View, Text, Image } from '@tarojs/components';
import React, { useCallback, useMemo } from 'react';
import SFShop from '@/components/SFShop';
import { hoverOpacity } from '@/style/tools';
import Checkbox from '@/components/base/Checkbox';
import { jumpToWy } from '@/pages/goods/detail/tools';
import SvgImage from '@/components/base/SvgImage';

interface IGoodsDetailBannerProps {
  useWy: boolean;
  detail?: IGoodsDetail;
  onBuyClick: () => void;
  onUseWyChange: (useWy: boolean) => void;
}

const GoodsDetailTopInfo: React.FC<IGoodsDetailBannerProps> = ({
  detail,
  onBuyClick,
  useWy,
  onUseWyChange,
}) => {
  const sku = detail?.skuDtoList?.[0];

  // 单规格商品附件
  const attachmentStr = useMemo(() => {
    if ((detail?.skuDtoList?.length ?? 0) > 1) {
      return null;
    }

    if (sku?.attachment) {
      const obj = JSON.parse(sku.attachment);
      if (obj?.length > 0) {
        return obj
          .filter(item => item?.value)
          .map(item => {
            if (item?.data) {
              return `${item.key}（${item.data}）`;
            }
            return item.key;
          })
          .join('、');
      }
    }
    return null;
  }, [sku]);

  const addressStr = useMemo(() => {
    const { provinceName, cityName } = detail?.addressDto || {};
    if (provinceName) {
      if (!cityName) {
        return provinceName;
      }
      if (cityName === '市辖区') {
        return provinceName;
      }
      return `${provinceName} ${cityName}`;
    }
    return '';
  }, [detail]);

  const transportInfo = useMemo(() => {
    if (!detail) return '';
    if (detail.transportType === 0) {
      return '卖家包邮';
    } else {
      return `¥ ${detail.freight}`;
    }
  }, [detail]);

  const serviceFee = useMemo(() => {
    if ((detail?.skuDtoList?.length || 0) > 0) {
      return detail!.skuDtoList[0].serviceFee;
    }
    return 0;
  }, [detail]);

  const skuLength = useMemo(() => {
    return detail?.skuDtoList?.length || 0;
  }, [detail]);

  const showSkuNum = useMemo(() => {
    if (skuLength === 1 && !detail?.skuDtoList[0].spec) {
      return false;
    }
    return true;
  }, [skuLength]);

  return (
    <View className="flex flex-col px-16 pt-12">
      <View className="flex flex-row justify-between">
        <Text className="font-semibold text-black text-18">{detail?.brandEnName}</Text>
        {detail?.addressDto && detail?.addressDto.cityName && (
          <View className="flex flex-row items-center">
            <SvgImage name="svg_goods_location" className="w-16 h-16" />
            <Text className="text-14 ml-2">{detail.addressDto.cityName}</Text>
          </View>
        )}
      </View>
      <Text>
        {detail?.params && detail?.params['成色'] && (
          <Text className="text-6B7280 text-14">{detail.params['成色'][0]}</Text>
        )}
      </Text>
      <Text numberOfLines={2} className="h-40 mt-5 text-black text-14 text-line-2">
        {detail?.brandName} {detail?.goodsName}
      </Text>
      <View className="flex flex-row items-center mt-6">
        <Text className="font-semibold text-20 theme-color">¥ {sku?.pubPrice}</Text>
        {sku?.marketPrice && (
          <Text className="mt-5 ml-12 font-semibold line-through text-12 text-979797">
            ¥ {sku?.marketPrice}
          </Text>
        )}
      </View>

      {/* 交易须知 */}
      <View
        className="box-border flex flex-row items-center h-32 px-6 mt-12 bg-F7F2EA"
        onClick={() => {
          navigateTo({ url: '/pages/user/settings/article/buyernotice/index', needLogin: false });
        }}
        {...hoverOpacity}
      >
        <View className="mr-16 font-semibold text-2C2A2D text-12">物鱼交易须知</View>
        <View className="text-2C2A2D text-12 grow">购买前了解退货规则，保障你的交易权益</View>
        <SvgImage name="svg_right-arrow" className="w-6 h-12" />
      </View>

      {/* 型号选择 */}
      {showSkuNum && (
        <View
          className="flex flex-row items-center pr-6 mt-12"
          {...hoverOpacity}
          onClick={onBuyClick}
        >
          <View className="mr-16 font-semibold text-6A6A6A text-12">选择</View>
          <View className="text-6A6A6A text-12 grow">{`共有${skuLength}个型号可选择`}</View>
          <SvgImage name="svg_right-arrow" className="w-6 h-12" />
        </View>
      )}
      {/* 附件 单规格显示 */}
      {/*{attachmentStr && (*/}
      {/*  <View className="flex flex-row items-center justify-start mt-12">*/}
      {/*    <View className="flex flex-row items-start grow">*/}
      {/*      <View className="mr-16 font-semibold text-6A6A6A text-12 shrink-0">附件</View>*/}
      {/*      <Text className="text-6A6A6A text-12 w-303">{attachmentStr}</Text>*/}
      {/*    </View>*/}
      {/*  </View>*/}
      {/*)}*/}
      {/* 地点 & 运费 */}
      {/*<View className="flex flex-row items-center justify-between mt-12">*/}
      {/*  {addressStr && (*/}
      {/*    <View className="flex flex-row items-center grow">*/}
      {/*      <View className="mr-16 font-semibold text-6A6A6A text-12">地点</View>*/}
      {/*      <View className="text-6A6A6A text-12">{addressStr}</View>*/}
      {/*    </View>*/}
      {/*  )}*/}
      {/*  <View className="flex flex-row items-center grow">*/}
      {/*    <View className="mr-16 font-semibold text-6A6A6A text-12">运费</View>*/}
      {/*    <View className="text-6A6A6A text-12">{transportInfo}</View>*/}
      {/*  </View>*/}
      {/*</View>*/}

      {/* 单规格商品 物鱼宝 */}
      {detail?.supportWy === 1 && (
        // <View className="flex flex-row items-center self-stretch justify-between mt-12">
        <View className="flex flex-row items-center justify-between mt-12">
          <View
            className="flex flex-row items-center grow"
            onClick={jumpToWy}
            hoverStyle={{ opacity: 0.7 }}
          >
            <View className="mr-4 font-semibold text-6A6A6A text-12">物鱼宝服务</View>
            <SvgImage name="svg_new_tips" className="w-12 h-12" />
          </View>

          <View className="flex flex-row items-center mr-16">
            <Checkbox
              width="custom"
              className="w-14 h-14"
              checked={useWy}
              onChange={() => {
                onUseWyChange(!useWy);
              }}
            />
            <Text className="ml-6 text-12 text-6A6A6A">服务费 ¥{serviceFee}</Text>
          </View>
        </View>
      )}
    </View>
  );
};

export default React.memo(GoodsDetailTopInfo);
