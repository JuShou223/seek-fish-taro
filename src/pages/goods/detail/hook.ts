import { IShopInfo } from '@/types/goods';
import request from '@/utils/request';
import { showError, showSuccess } from '@/utils/toast';
import Taro, { useRouter } from '@tarojs/taro';
import { useCallback, useEffect, useState } from 'react';
import { emit } from '@/libs/eventBus';
import { getShareWxImage, shareGoodsToWechat } from '@/utils/share';
import { isWeapp } from '@/utils/platform';
import { useShareAppMessage } from '@/hooks/useShareHook';

// 商品类型 0:自有商品 1:寄售商品 2：受托商品: 3: 回收商品
export type IGoodsType = 0 | 1 | 2 | 3;

// 创建商品类型，0-商品库正常创建，1-售卖商品选择自有商品创建，2-售卖商品选择受托商品创建，3-回收订单商品创建
export type ICreatGoodsType = 0 | 1 | 2 | 3;
export interface IGoodsSkuDto {
  id: number; // SKU ID
  spuId: number; // SPU ID
  skuImage: string; // SKU 图片
  skuImageId: number; // SKU 图片ID
  goodsConsignmentPrice: number; // 寄售价
  costPrice: number; // 成本价
  pubPrice: number; // 发布价格
  marketPrice: number; // 市场价格
  skuCode: string; // SKU 代码
  spec: string; // 规格
  serviceFee: number; // 服务费
  isSoldOut: number; // 是否售罄
  inventoryCount: number; // 库存
  attachment?: string; // 附件
  skuImageIdList?: number[]; // 图片id列表
  skuImageList?: string[]; // 图片url列表
}

export interface IGoodsDetailAddressDto {
  provinceCode: string;
  provinceName: string;
  cityCode: string;
  cityName: string;
  areaCode: string;
  areaName: string;
}

// interface IStoreDTO {
//   storeId: number; // 店铺ID
//   storeName: string; // 店铺名称
//   storeLogo: string; // 店铺Logo
//   saleQuantity: number; // 销售数量
// }

export interface IGoodsDetail {
  [key: string]: any;
  id: number; // id
  brandId: number; // 商品品牌id
  brandName: string; // 商品品牌名称
  brandEnName: string; // 商品品牌英文名称
  categoryId: number; // 商品分类id
  categoryName: string; // 商品分类名称
  goodsName: string; // 商品名称
  specName: string[]; // 规格名称
  spuImage: string; // 主图
  spuImages: string[]; // 主图轮播
  spuImageIds: number[]; // 主图轮播id
  goodsDetails: string; // 商品详情 JSON 字符串
  spuDetailImages: string[]; // 详情图
  params: Record<string, any>; // 类目属性
  description: string; // 描述
  state: number; // 商品状态
  storeDTO: IShopInfo; // StoreDTO
  specPoolList: any[][]; // 规格池
  transportType: number; // 运输方式0：包邮 1：一口价
  freight: number; // 一口价运费
  skuDtoList: IGoodsSkuDto[]; // sku列表
  isSoldOut: number; // 是否售罄 1售罄
  favorite: number; // 是否收藏 0未收藏 1已收藏
  supportWy: 0 | 1; // 是否支持物鱼

  // 1.1.0 新增字段
  goodsType: IGoodsType; // 商品类型 0自有商品 1寄售商品 2 受托商品
  createGoodsType: ICreatGoodsType; // 创建商品类型，0-商品库正常创建，1-售卖商品选择自有商品创建，2-售卖商品选择受托商品创建
  attachment: string; // 附件
  addressDto: IGoodsDetailAddressDto; // 地址
}

export const useGoodsDetailHook = () => {
  const router = useRouter();
  const { id, preview } = router.params;
  const [detail, setDetail] = useState<IGoodsDetail>();
  const [showSharePanel, setShowSharePanel] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false); // 竞拍弹窗状态

  useShareAppMessage((res: any) => {
    const data = {
      path: `/pages/goods/detail/index?id=${id}`,
      title: detail?.goodsName,
      imageUrl: getShareWxImage(detail?.spuImage),
    };
    console.log('🚀 ~ useShareAppMessage ~ res:', res, data);
    return data;
  });

  // 加载商品详情数据
  const initData = async () => {
    // Taro.showLoading();
    if (id) {
      const { err, res } = await request.get<IGoodsDetail>('goods-service/goodsSpu/getSpuDetail', {
        id,
      });
      // Taro.hideLoading();
      if (res) {
        setDetail(res);
        // 显示分享按钮
        if (isWeapp) {
          Taro.showShareMenu({
            showShareItems: ['shareAppMessage'],
          });
        }
      }
    } else {
      showError('商品ID不存在');
    }
  };

  useEffect(() => {
    initData();
  }, []);

  // 收藏
  const handleLikeClick = useCallback(async () => {
    if (!detail) return;
    const status = detail?.favorite === 1 ? 2 : 1;

    // 乐观处理 直接改状态
    setDetail({
      ...detail,
      favorite: status === 2 ? 0 : 1,
    });

    const { err, res } = await request.post('goods-service/favoriteSpu/favorite', {
      spuId: detail?.id,
      status,
    });
    if (err) {
      // 回退
      setDetail({
        ...detail,
        favorite: status === 2 ? 1 : 0,
      });
      return;
    }
    showSuccess(status === 2 ? '取消收藏' : '收藏成功');
    // 发送事件
    emit('goods-favorite', { spuId: detail.id, favorite: status === 2 ? 0 : 1 });

    console.log('🚀 ~ handleLikeClick ~ res:', res);
  }, [detail]);

  const onCartAppend = async (skuId, count = 1) => {
    const { err, res } = await request.post('trade-service/v1/shoppingCart/cartAppend', {
      skuId,
      buyCount: count,
    });
    if (!err) {
      showSuccess('加入购物车成功');
    }
  };

  const hideSharePanel = useCallback(() => {
    setShowSharePanel(false);
  }, []);

  const handleShare = useCallback(
    (type: string) => {
      hideSharePanel();
      if (type === 'wechat') {
        if (!detail) {
          showError('商品信息获取失败');
          return;
        }

        shareGoodsToWechat({
          coverUrl: detail.spuImage!,
          title: detail.goodsName!,
          description: '商品分享',
          spuId: detail.id!,
        });
      }
    },
    [detail],
  );
  // 开始竞拍
  const handleStartAuction = useCallback(
    async auctionData => {
      if (!detail) {
        showError('商品信息缺失');
        return;
      }
      try {
        const params = {
          spuId: detail.id,
          startPrice: Number(auctionData.startPrice),
          startTimeType: auctionData.startTimeType || undefined,
          startTime: auctionData.startTime || undefined,
          endTimeType: auctionData.endTimeType || undefined,
          endTime: auctionData.endTime || undefined,
          biddingDesc: auctionData.biddingDesc || '',
        };

        const { err } = await request.post('goods-service/bidding/startBidding', params);
        if (!err) {
          showSuccess('竞拍已开始');
          setIsModalOpen(false);
        }
      } catch (e) {
        showError('竞拍发起失败');
      }
    },
    [detail],
  );

  return {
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
  };
};
