import React, { useState, useEffect } from 'react';
import { View, Image, Text, ScrollView } from '@tarojs/components';
import request from '@/utils/request';
import { isWeapp, isRN } from '@/utils/platform';
import { navigateTo, navigateWithParams } from '@/utils/router';

export default function AuctionPage() {
  const [list, setList] = useState<any[]>([]);
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);

  /** 获取竞拍列表 */
  const goActivityList = async (pageNum: number) => {
    if (loading) return;
    setLoading(true);

    const body = { page: pageNum, limit };
    const { err, res } = await request.post('goods-service/bidding/page', body);

    if (res?.records) {
      const records = res.records.map((item: any) => {
        const now = new Date().getTime();
        const startTime = new Date(item.startTime).getTime();
        const endTime = new Date(item.endTime).getTime();

        let status = '即将开拍';
        let timeLeft = '';

        if (now >= startTime && now < endTime) {
          status = '正在竞拍';
          timeLeft = `${item.biddingCount || 0} 次出价`;
        } else if (now < startTime) {
          status = '即将开拍';
          const diff = startTime - now;
          const hours = Math.floor(diff / 3600000);
          const minutes = Math.floor((diff % 3600000) / 60000);
          const seconds = Math.floor((diff % 60000) / 1000);
          timeLeft = `${hours}:${minutes}:${seconds} 后开始`;
        } else {
          status = '已结束';
          timeLeft = '';
        }

        return {
          id: item.id,
          title: item.goodsName,
          code: item.skuCode,
          image: item.spuImageUrl,
          status,
          timeLeft,
          followers: item.viewCount,
          startPrice: item.startPrice > 0 ? item.startPrice : null,
          currentPrice: item.currentPrice > 0 ? item.currentPrice : null,
          buttonText: status === '正在竞拍' ? '立即出价' : '预约竞拍',
          buttonType: status === '正在竞拍' ? 'bid' : 'reserve',
        };
      });

      setList(prev => (pageNum === 1 ? records : [...prev, ...records]));
      setHasMore(records.length >= limit);
      setPage(pageNum);
    } else {
      console.log(err);
    }

    setLoading(false);
  };

  /** 触底加载下一页 */
  const onScrollToLower = () => {
    if (hasMore && !loading) {
      goActivityList(page + 1);
    }
  };

  /** 点击预约 */
  const handleReserve = (itemId: number) => {
    console.log('预约竞拍:', itemId);
  };

  /** 点击出价 */
  const handleBid = (itemId: number) => {
    console.log('立即出价:', itemId);
  };

  useEffect(() => {
    goActivityList(1);
  }, []);

  // 点击跳转详情
  const handleClick = item => {
    console.log('点击跳转详情', item.id);
    navigateTo({
      url: `/pages/goods/bidding/index?id=${item.id}`,
    });
  };

  return (
    <View style={{ height: 'calc(100% - 60rpx)' }} className="bg-white">
      <ScrollView onScrollToLower={onScrollToLower} scrollY className="h-full" lowerThreshold={60}>
        <View className="px-12">
          {list.map(item => (
            <View
              onClick={() => handleClick(item)}
              key={item.id}
              className="border-solid border border-EBEBEB bg-white rounded-12 overflow-hidden mt-12"
            >
              {/* 图片 */}
              <View className="relative h-162 bg-white rounded-t-12 overflow-hidden">
                <Image
                  src={item.image} // 小程序模式
                  {...(isWeapp && { mode: 'aspectFill' })}
                  className="w-full h-full object-cover"
                />
                <View className="flex flex-col absolute bottom-12 left-12 right-12 z-10">
                  <Text
                    numberOfLines={2}
                    ellipsizeMode="tail"
                    className="text-white text-18 font-bold mb-1 text-line-2"
                  >
                    {item.title}
                  </Text>
                  {item.code && (
                    <Text className="text-white text-14 opacity-90">唯一码: {item.code}</Text>
                  )}
                </View>
              </View>

              {/* 信息 */}
              <View className="p-16">
                <View className="flex flex-row items-center justify-between mb-3">
                  <View className="flex flex-row items-center gap-2">
                    <View
                      className={`px-7 py-4 rounded-4 ${
                        item.status === '即将开拍'
                          ? 'bg-FEF2F2'
                          : item.status === '正在竞拍'
                            ? 'bg-F0FDF4'
                            : item.status === '已结束'
                              ? 'bg-gray-100'
                              : ''
                      }`}
                    >
                      <Text
                        className={`text-12 ${
                          item.status === '即将开拍'
                            ? 'text-DC2626'
                            : item.status === '正在竞拍'
                              ? 'text-16A34A'
                              : item.status === '已结束'
                                ? 'text-4B5563'
                                : ''
                        }`}
                      >
                        {item.status}
                      </Text>
                    </View>
                    <Text className="text-gray-500 text-14 ml-7">{item.timeLeft}</Text>
                  </View>
                  <Text className="text-gray-500 text-14">{item.followers}人已关注</Text>
                </View>

                <View className="flex flex-row mt-5 items-end justify-between">
                  <View className="flex flex-col">
                    <Text className="text-gray-500 text-14">
                      {item.currentPrice ? '当前价' : '起拍价'}
                    </Text>
                    <Text className="text-1E40AF mt-2 text-20">
                      ¥{(item.currentPrice || item.startPrice)?.toLocaleString()}
                    </Text>
                  </View>
                  {item.status !== '已结束' && (
                    <View
                      className="px-23 pt-7 pb-9 rounded-4 cursor-pointer bg-1E40AF"
                      onClick={() =>
                        item.buttonType === 'bid' ? handleBid(item.id) : handleReserve(item.id)
                      }
                    >
                      <Text className="text-white font-medium">{item.buttonText}</Text>
                    </View>
                  )}
                </View>
              </View>
            </View>
          ))}

          {/* 加载中提示 */}
          {loading && <View className="text-center py-4 text-gray-400 text-14">加载中...</View>}

          {/* 没有更多 */}
          {!hasMore && !loading && list.length > 0 && (
            <View className="text-center py-4 text-gray-400 text-14">没有更多了</View>
          )}
        </View>

        <View className="h-20" />
      </ScrollView>

      {/* 底部导航栏 */}
      <View className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-4 py-2">
        <View className="flex justify-around items-center">
          <View className="flex flex-col items-center py-2">
            <View className="w-6 h-6 bg-gray-300 rounded mb-1" />
            <Text className="text-xs text-gray-500">首页</Text>
          </View>
          <View className="flex flex-col items-center py-2">
            <View className="w-6 h-6 bg-gray-300 rounded mb-1" />
            <Text className="text-xs text-gray-500">采购</Text>
          </View>
          <View className="flex flex-col items-center py-2">
            <View className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center">
              <Text className="text-white text-lg font-bold">+</Text>
            </View>
            <Text className="text-xs text-gray-500 mt-1">发布</Text>
          </View>
          <View className="flex flex-col items-center py-2">
            <View className="w-6 h-6 bg-gray-300 rounded mb-1" />
            <Text className="text-xs text-gray-500">宝库</Text>
          </View>
          <View className="flex flex-col items-center py-2">
            <View className="w-6 h-6 bg-gray-300 rounded mb-1" />
            <Text className="text-xs text-gray-500">我的</Text>
          </View>
        </View>
      </View>
    </View>
  );
}
