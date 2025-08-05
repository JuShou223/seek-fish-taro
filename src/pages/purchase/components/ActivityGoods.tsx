import { View, Image, Text } from '@tarojs/components';
import { navigateTo } from '@/utils/router';
import { isAndroid, isWeapp } from '@/utils/platform';
import classNames from 'classnames';

// 格式化金额，添加千分位逗号
const formatPrice = (price: string | number): string => {
  if (!price) return '';
  const priceStr = String(price);
  // 如果包含小数点，只格式化整数部分
  if (priceStr.indexOf('.') > -1) {
    const integerPart = priceStr.slice(0, priceStr.indexOf('.'));
    const decimalPart = priceStr.slice(priceStr.indexOf('.'));
    return integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + decimalPart;
  }
  // 只有整数部分
  return priceStr.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
};

export const ActivityGoods = ({ arrayType, goodsList }) => {
  // console.log('ActivityGoods', arrayType, goodsList);
  // arrayType: 排列方式 1：横排4个 2：横排2个 3：竖排
  if (arrayType === 1 && goodsList.length > 0) {
    // 横排4个
    return (
      <View className="flex flex-row justify-between items-center py-20">
        {goodsList.map((item, index) => (
          <View
            key={index}
            className="flex flex-col"
            style={{
              width: '23%',
              marginLeft: index !== 0 ? '2.6%' : 0,
              borderRadius: 10,
              overflow: 'hidden',
              // 移除不兼容的shadowColor属性
              shadowOffset: { width: 0, height: 1 },
              shadowOpacity: 0.2,
              shadowRadius: 2,
              elevation: 2,
              backgroundColor: '#fff',
              boxShadow: '0px 1px 2px 0px rgba(0, 0, 0, 0.05)',
            }}
            hoverStyle={{ opacity: 0.7 }}
            onClick={() =>
              navigateTo({
                url: `/pages/goods/detail/index?id=${item.spuId}`,
              })
            }
          >
            <Image src={item.spuImageUrl} style={{ width: '100%', height: 96 }} />
            <View className="py-6 flex flex-col">
              <Text className="theme-color font-bold text-center text-14">
                ¥{formatPrice(item.minPubPrice)}
              </Text>
              <Text className="text-9CA3AF text-center text-12 line-through">
                {formatPrice(item.minMarketPrice)}
              </Text>
            </View>
          </View>
        ))}
      </View>
    );
  }

  if ((arrayType === 3 || arrayType === 2) && goodsList.length > 0) {
    // 竖排
    return (
      <View className="flex flex-row flex-wrap pt-20 justify-between">
        {goodsList.map((item, index) => (
          <View
            key={index}
            className="w-full mb-4 border border-solid border-EBEBEB box-border rounded-12 pb-10"
            style={{
              width: '48%',
              marginRight: index % 2 === 1 ? 0 : '2%',
              marginLeft: index % 2 === 0 ? 0 : '2%',
              marginBottom: isWeapp ? '20rpx' : 18,
              overflow: 'hidden',
              // boxShadow: '0px 1px 2px 0px rgba(0, 0, 0, 0.05)',
            }}
            hoverStyle={{ opacity: 0.8 }}
            onClick={() =>
              navigateTo({
                url: `/pages/goods/detail/index?id=${item.spuId}`,
              })
            }
          >
            <View
              style={{
                width: '100%',
                height: isWeapp ? '320rpx' : isAndroid() ? 160 : 186,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: '#fff',
                overflow: 'hidden',
              }}
            >
              <Image
                className="w-full"
                src={item.spuImageUrl}
                style={{
                  // width: '126px',
                  // maxWidth: '100%',
                  display: 'flex',
                  maxHeight: isWeapp ? '320rpx' : isAndroid() ? 162 : 188,
                }}
                mode="aspectFill"
              />
            </View>
            <View className={classNames('px-10 pb-6 flex flex-col', isWeapp ? 'pt-12' : 'pt-10')}>
              <Text numberOfLines={1} className="text-black text-14 text-line-1">
                {item.goodsName}
              </Text>
            </View>
            <View className="flex flex-row items-center justify-between px-10">
              <Text className="theme-color font-bold">
                <Text className="text-14">¥</Text>
                <Text className="text-18">
                  {item.minPubPrice && item.minPubPrice.indexOf('.') > -1
                    ? formatPrice(item.minPubPrice.slice(0, item.minPubPrice.indexOf('.')))
                    : formatPrice(item.minPubPrice)}
                </Text>
              </Text>
              <Text className={classNames('text-9CA3AF text-12 ml-6 line-through')}>
                {item.minMarketPrice && item.minMarketPrice.indexOf('.') > -1
                  ? formatPrice(item.minMarketPrice.slice(0, item.minMarketPrice.indexOf('.')))
                  : formatPrice(item.minMarketPrice)}
              </Text>
            </View>
          </View>
        ))}
      </View>
    );
  }
  return null;
};
