import { IUploaderFile } from '@/components/SFUploader';
import { IBrand, IBrandResponse, ICategoryTree } from '@/pages/goods/category/types';
import {
  ICreatGoodsType,
  IGoodsDetail,
  IGoodsDetailAddressDto,
  IGoodsType,
} from '@/pages/goods/detail/hook';
import { IAddress } from '@/pages/order/address/hook';
import { useConsignmentStore } from '@/store/consignment';
import { ICategoryParams } from '@/types/goods';
import { IStoreDTO } from '@/types/shop';
import request from '@/utils/request';
import { showError } from '@/utils/toast';
import { create } from 'zustand';
import Taro from '@tarojs/taro';

interface IChannelExtendDto {
  channel: 0 | 1;
  goodsId: number;
  state?: any;
}

export interface ISkuDto {
  id?: number;
  skuImage?: number; // SKU图片
  skuImageUrl?: string; // SKU图片
  costPrice?: string; // 成本价
  pubPrice?: string; // 发布价格
  goodsConsignmentPrice?: string; // 受托商品 寄售价格
  marketPrice?: string; // 市场价格
  skuCode?: string; // SKU编码
  inventoryCount?: string; // 库存数量
  spec?: string; // 规格
  attachment?: string; // 附件
  skuImageList?: number[]; // SKU图片列表
  skuImageUrlList?: string[]; // SKU图片列表
  goodsCode?: string; // 商品编码
}

type CreateGoodsState = {
  brandId?: number; // 商品品牌id
  categoryId?: number; // 商品分类id
  goodsName: string; // 商品名称
  spuImage?: number; // 主图
  spuImages: number[]; // 主图轮播
  spuImageIds?: number[]; //
  spuDetailImages: number[]; // 详情图
  params: Record<string, string | string[]>; // 类目属性
  description: string; // 描述
  state?: number; // 商品状态
  transportType?: number; // 运输方式0：包邮 1：一口价
  freight?: number; // 一口价运费
  specName: string[]; // 规格名
  specPoolList: string[][]; // 规格池
  skuList: ISkuDto[]; // 规格列表
  supportWy: number; // 是否支持物鱼宝 0 不支持 1 支持
  descriptionMismatch: number; // 描述不符包邮退 0 不支持 1 支持
  twentyFourHoursDelivery: number; // 24小时发货 0 不支持 1 支持
  goodsDetails: string; // 商品详情

  id?: number; // 商品id
  // 一些临时数据
  showPanelType: 'none' | 'category' | 'brand' | 'params';
  paramsList: ICategoryParams[];
  currentParamsIndex: number;
  showTextModal: boolean;
  textModalIndex: number;
  textModalValue: string;
  showAddressPopup: boolean; // 是否展示商品所在地选择弹窗

  publishToXy: boolean; // 是否发布到闲鱼严选
  publishToWy: boolean; // 是否发布到物鱼店铺
  goodsChannel?: number; // 商品渠道
  isWuyuGoods?: boolean; // 是否为物鱼商品 (指的是从pages/goods/create/index页面打开)

  addressDto?: IGoodsDetailAddressDto;

  // 商品库新增数据
  goodsType?: IGoodsType;
  creatGoodsType?: ICreatGoodsType | undefined;
  consignmentStore?: IStoreDTO;
  channelExtendList?: IChannelExtendDto[];

  spuModel?: string;

  categoryInfo?: ICategoryTree;
  brandInfo?: IBrand;
  singleSku: ISkuDto;
  spuImageFiles?: IUploaderFile[]; // 编辑时的回填数据
  publishStatus: boolean;
  failReason?: string;
  userAddress?: IAddress;
  relationInfo?: any;

  fromSpuId?: number;
  storeId?: number;
  subtitle?: string;
};

type CreateGoodsAction = {
  setState: (newState: Partial<CreateGoodsState>) => void; // 更新
  createLibraryGoods: (pageGoodsType?: string) => Promise<any>;
  createXianYuGoods: () => Promise<any>;
  saveWeGoGoods: () => Promise<any>;
  createRecycleGoods: (pageGoodsType) => Promise<any>;
  createGoods: (pageGoodsType?: string) => Promise<any>;
  loadData: (id: string | number, goodsInfo?: any) => Promise<void>;
  loadWeGoData: (id: string | number, goodsInfo?: any) => Promise<void>;
  loadCategoryParams: () => Promise<void>;
  resetState: (id?: number | string) => void;
  isOwnGoods: () => boolean;
  isConsignmentGoods: () => boolean;
  isReycleGoods: () => boolean;
  isEntrustedGoods: () => boolean;
  pushChannelGoods: () => Promise<any>;
  checkGoodsParams: (pageGoodsType?: string) => boolean;
};

export const getGoodsCategoryTree = async () => {
  const { err, res } = await request.get<ICategoryTree[]>('goods-service/category/tree', {
    isShowAll: false,
  });
  return res;
};

const getBrandList = async () => {
  const { err, res } = await request.get<IBrandResponse>(
    'goods-service/goodsBrand/queryAllBrandList',
  );
  return res?.groupBrandList || [];
};

const initSingleSku: any = {
  pubPrice: '',
  marketPrice: '',
  costPrice: '',
  skuCode: '',
  inventoryCount: '',
  attachment: undefined,
};

const initAddressDto: any = {
  provinceCode: '',
  provinceName: '',
  cityCode: '',
  cityName: '',
  areaCode: '',
  areaName: '',
};

const initStatus = (): CreateGoodsState => {
  const _status: Partial<CreateGoodsState> = {
    brandId: undefined,
    categoryId: undefined,
    goodsName: '',
    spuImage: undefined,
    description: '',
    state: 1,
    transportType: 0,
    freight: undefined,
    supportWy: 0,
    goodsDetails: '',
    currentParamsIndex: -1,
    descriptionMismatch: 1,
    twentyFourHoursDelivery: 1,

    // 中间数据
    categoryInfo: undefined,
    brandInfo: undefined,
    spuImageFiles: undefined,
    showAddressPopup: false,
    isWuyuGoods: false,

    id: undefined,

    showPanelType: 'none',
    showTextModal: false,
    textModalIndex: -1,
    textModalValue: '',
    userAddress: undefined,

    publishToXy: false,
    publishToWy: false,
    goodsChannel: undefined,
    publishStatus: true,
    failReason: '',

    // 商品库新增数据
    goodsType: undefined,
    creatGoodsType: undefined,
    consignmentStore: undefined,
    channelExtendList: undefined,

    spuModel: '',
  };

  return {
    ...(_status as CreateGoodsState),
    addressDto: {
      ...initAddressDto,
    },
    singleSku: {
      ...initSingleSku,
    },
    specName: [],
    specPoolList: [],
    skuList: [],
    paramsList: [],
    spuImages: [],
    spuDetailImages: [],
    params: {},
    relationInfo: {},
  };
};

// @ts-ignore
export const useGoodsStore = create<CreateGoodsState & CreateGoodsAction>((set, get) => ({
  ...initStatus(),
  setState: (newState: Partial<CreateGoodsState>) => {
    set(() => ({ ...newState }));
  },

  resetState: (id?: number | string) => {
    if (id) {
      if (Number(id) === get().id) {
        // id相同才进行重置
        set({
          ...initStatus(),
        });
      }
    } else {
      set({
        ...initStatus(),
      });
    }
  },

  pushChannelGoods: async () => {
    // 推送商品到渠道
    const wyPublishInfo = get()?.channelExtendList?.find((item: any) => item?.channel === 0);
    const xyPublishInfo: any = get()?.channelExtendList?.find((item: any) => item?.channel === 1);
    const isPublishToWy = get().publishToWy && !wyPublishInfo;
    const isPublishToXy = get().publishToXy && xyPublishInfo?.pushState !== 1;

    const body: any = {
      channelDtoList: [],
    };

    const useFromSpuId = get().fromSpuId && isPublishToXy;

    if (useFromSpuId) {
      body.spuId = get().fromSpuId;
    } else {
      body.spuId = get().id;
    }

    if (isPublishToWy) {
      body.channelDtoList.push({
        channel: 0, // 物鱼
        state: get().state,
        transportType: get().transportType,
        freight: get().freight,
        supportWy: get().supportWy,
      });
    }

    if (isPublishToXy) {
      if (!get().addressDto?.areaCode) return showError('发布闲鱼，商品所在地不能为空！');
      const publishChannelBody: any = {
        channel: 1, // 闲鱼
        state: get().state,
        transportType: get().transportType,
        freight: get().freight,
        supportWy: get().supportWy,
        descriptionMismatch: get().descriptionMismatch,
        twentyFourHoursDelivery: get().twentyFourHoursDelivery,
      };
      if (useFromSpuId) publishChannelBody.spuId = get().id;
      body.channelDtoList.push(publishChannelBody);
    }

    Taro.showLoading({
      complete(res: TaroGeneral.CallbackResult): void {},
      fail(res: TaroGeneral.CallbackResult): void {},
      success(res: TaroGeneral.CallbackResult): void {},
      title: '',
      mask: true,
    });

    const { err, res } = await request.post<{ channel: 0 | 1; spuId: number }[]>(
      'goods-service/goodsSpu/pushChannelGoods',
      body,
    );

    Taro.hideLoading();

    if (res && res?.length > 0) {
      set({
        channelExtendList: res.map(item => ({
          goodsId: item.spuId,
          ...item,
        })),
      });
    }

    return { err, res };
  },

  checkGoodsParams: (pageGoodsType?: string) => {
    const isEntrustedGoods = pageGoodsType === '2'; // 页面路由上携带的参数, 通过这个来判断是否为受托商品
    const isWuyuGoods = pageGoodsType === '3'; // 3 表示物鱼商品  pages/goods/create/index 页面调用创建方法固定传入
    const isRecycleGoods = pageGoodsType === '4'; // 4 回收订单商品
    // 校验必填数据
    if (!get().goodsName) {
      showError('请输入商品标题');
      return false;
    }
    if (!get().spuImage) {
      showError('请上传商品图片');
      return false;
    }
    if (!get().categoryId) {
      showError('请选择商品分类');
      return false;
    }
    if (!get().brandId) {
      showError('请选择商品品牌');
      return false;
    }

    const requireList = get().paramsList.filter(item => item.required);

    if (requireList.length > 0) {
      for (let i = 0; i < requireList.length; i++) {
        const item = requireList[i];
        if (!item.paramValue || item.paramValue.length === 0) {
          showError(`请${item.selectType === 3 ? '输入' : '选择'}${item.paramName}`);
          return false;
        }
      }
    }

    // if (!get().goodsDetails || (JSON.parse(get().goodsDetails || '[]')?.length || 0) === 0) {
    //   showError('请输入商品细节');
    //   return false;
    // }
    // 校验params
    if (get().skuList.length === 0) {
      if (get().singleSku.costPrice === '' && isRecycleGoods) {
        showError('请输入成本价');
        return false;
      }
      if (get().singleSku.pubPrice === '' && !isRecycleGoods) {
        showError('请输入同行价');
        return false;
      }
      if (get().singleSku.inventoryCount === '') {
        showError('请输入库存');
        return false;
      }
      if (get().categoryInfo?.isShowAttachment) {
        // 附件必填
        if (!get().singleSku.attachment) {
          showError('请选择附件');
          return false;
        }
        // 校验勾选了附件
        const obj = JSON.parse(get().singleSku.attachment || '[]');
        if (obj.length === 0) {
          showError('请选择附件');
          return false;
        }
        if (obj.filter(item => item?.value).length === 0) {
          showError('请选择附件');
          return false;
        }
      }
    } else {
      for (let i = 0; i < get().skuList.length; i++) {
        const item = get().skuList[i];
        if (item.costPrice === '' && isRecycleGoods) {
          showError('请输入成本价');
          return false;
        }
        if (item.pubPrice === '' && !isRecycleGoods) {
          showError('请输入同行价');
          return false;
        }
        if (item.inventoryCount === '') {
          showError('请输入库存');
          return false;
        }
        if (get().categoryInfo?.isShowAttachment) {
          // 附件必填
          if (!item.attachment) {
            showError('请选择附件');
            return false;
          }
          // 校验勾选了附件
          const obj = JSON.parse(item.attachment || '[]');
          if (obj.length === 0) {
            showError('请选择附件');
            return false;
          }
          if (obj.filter(_ => _?.value).length === 0) {
            showError('请选择附件');
            return false;
          }
        }
      }
    }
    // 物鱼商品 自有商品 受托商品判断所在地
    // if (!get().isConsignmentGoods() || isEntrustedGoods || isWuyuGoods) {
    //   // 非寄售商品(指的是通过服务端返回的 goodsType 字段判断的, 这里受托商品的goodsType也是 1, 无法和寄售商品区分, 因此需要通过页面携带参数来区分受托/寄售)
    //   const { provinceCode } = get().addressDto || {};
    //   if (!provinceCode) {
    //     showError('请选择商品所在地');
    //     return false;
    //   }
    // }

    return true;
  },

  createLibraryGoods: async (pageGoodsType?: string) => {
    if (!get().checkGoodsParams(pageGoodsType)) {
      return { err: true, res: undefined };
    }

    // 创建商品库商品
    const skuList = get().skuList;
    if (skuList.length === 0) {
      skuList.push(get().singleSku);
    }

    const body: any = {
      brandId: get().brandId,
      categoryId: get().categoryId,
      goodsName: get().goodsName,
      spuImage: get().spuImage,
      spuImages: get().spuImages,
      spuDetailImages: get().spuDetailImages,
      params: get().params,
      description: get().description,
      specName: get().specName,
      specPoolList: get().specPoolList,
      goodsDetails: get().goodsDetails,
      goodsType: get().goodsType,
      addressDto: get().addressDto,
      spuModel: get().spuModel,
      skuList: skuList.map(sku => {
        return {
          ...sku,
          inventoryCount: sku.inventoryCount ? Number(sku.inventoryCount) : 0,
        };
      }),
    };
    const isSaleGoods = [1, 2].includes(get().creatGoodsType as ICreatGoodsType);
    if (get().id && !isSaleGoods) {
      body.id = get().id;
      // 更新
      body.state = get().state || 2;
      body.transportType = get().transportType;
      body.freight = get().freight;
      body.supportWy = get().supportWy;

      if (get().publishToWy && get().publishToXy) {
        // 发布到物鱼和闲鱼
        body.goodsChannel = 2;
      } else {
        if (get().publishToWy) {
          body.goodsChannel = 0;
        }
        if (get().publishToXy) {
          body.goodsChannel = 1;
        }
      }

      const { err, res } = await request.post('goods-service/goodsSpu/update', body);
      return { err, res };
    } else {
      // if (get().goodsType === 1) {
      // 自有 & 寄售商品创建
      if (isSaleGoods) {
        body.fromSpuId = get().id;
      }

      const { err, res } = await request.post('goods-service/goodsSpu/addConsignmentSpu', body);
      if (!err && res) {
        // 创建成功
        // 首先回写id
        set({ id: res.id });

        // 首先写入spuId与name
        if (get().goodsType === 1) {
          // 寄售商品 写入id
          useConsignmentStore.setState({
            spuId: res.id,
            spuName: res.goodsName,
          });
        }
        const { skuDtoList, spuImageIds, spuImages } = res;

        // 回写图片信息
        if (spuImageIds.length > 0) {
          set({
            spuImageFiles: spuImageIds.map((imgId, index) => {
              return {
                id: imgId,
                url: spuImages[index],
              };
            }),
          });
        }

        // 回写skuId
        if (skuDtoList.length === 1) {
          // 单个
          if (get().skuList?.length > 0) {
            set({
              skuList: [
                {
                  ...get().skuList[0],
                  id: skuDtoList[0].id,
                },
              ],
              singleSku: {
                ...get().singleSku,
                id: skuDtoList[0].id,
              },
            });
          } else {
            set({
              singleSku: {
                ...get().singleSku,
                id: skuDtoList[0].id,
              },
            });
          }
        } else {
          // 多SKU 回写
          set({
            skuList: skuDtoList.map(sku => {
              const marketPrice = sku.marketPrice;
              return {
                id: sku.id,
                costPrice: `${sku.costPrice ?? ''}`, // 成本价
                pubPrice: `${sku.pubPrice}`, // 发布价格
                marketPrice:
                  marketPrice === null || marketPrice === undefined ? '' : `${marketPrice}`, // 市场价格
                skuCode: sku.skuCode, // SKU编码
                skuImage: sku.skuImageId,
                skuImageUrl: sku.skuImage,
                inventoryCount: `${sku.inventoryCount}`, // 库存数量
                spec: sku.spec, // 规格
                attachment: sku.attachment,
                skuImageList: sku.skuImageIdList,
                skuImageUrlList: sku.skuImageList,
              };
            }),
          });
        }
      }
      return { err, res };
      // } else {
      //   const { err, res } = await request.post('goods-service/goodsSpu/addSpu', body);
      //   return { err, res };
      // }
    }
  },

  createXianYuGoods: async () => {
    // 创建闲鱼商品
    const skuList = get().skuList;
    if (skuList.length === 0) {
      skuList.push(get().singleSku);
    }

    const body: any = {
      brandId: get().brandId,
      categoryId: get().categoryId,
      goodsName: get().goodsName,
      spuImage: get().spuImage,
      spuImages: get().spuImages,
      spuDetailImages: get().spuDetailImages,
      params: get().params,
      description: get().description,
      specName: get().specName,
      specPoolList: get().specPoolList,
      goodsDetails: get().goodsDetails,
      // goodsType: 0,
      addressDto: get().addressDto,
      spuModel: get().spuModel,
      fromSpuId: get().fromSpuId,
      skuList: skuList.map(sku => {
        return {
          ...sku,
          inventoryCount: sku.inventoryCount ? Number(sku.inventoryCount) : 0,
        };
      }),
    };
    body.goodsChannel = 1;
    body.goodsType = -2;
    if (get().id) {
      body.id = get().id;
      // 更新
      body.state = get().state || 2;
      body.transportType = get().transportType;
      body.freight = get().freight;
      body.supportWy = get().supportWy;

      const { err, res } = await request.post('goods-service/goodsSpu/update', body);
      return { err, res };
    } else {
      const { err, res } = await request.post('goods-service/goodsSpu/addSpu', body);
      set({ id: res });
      return { err, res };
    }
  },

  // 创建回收商品
  createRecycleGoods: async (pageGoodsType: string) => {
    if (!get().checkGoodsParams(pageGoodsType)) {
      return { err: true, res: undefined };
    }

    // 创建商品库商品
    const skuList = get().skuList;
    if (skuList.length === 0) {
      skuList.push(get().singleSku);
    }

    console.log('skuList', skuList);

    const body: any = {
      brandId: get().brandId,
      categoryId: get().categoryId,
      goodsName: get().goodsName,
      spuImage: get().spuImage,
      spuImages: get().spuImages,
      spuImageIds: get().spuImageIds,
      spuDetailImages: get().spuDetailImages,
      params: get().params,
      description: get().description,
      specName: get().specName,
      specPoolList: get().specPoolList,
      goodsDetails: get().goodsDetails,
      goodsType: get().goodsType,
      addressDto: get().addressDto,
      spuModel: get().spuModel,
      skuList: skuList.map(sku => {
        return {
          ...sku,
          inventoryCount: sku.inventoryCount ? Number(sku.inventoryCount) : 0,
        };
      }),
    };

    return {
      err: null,
      res: { ...body },
    };
  },

  createGoods: async (pageGoodsType?: string) => {
    if (!get().checkGoodsParams(pageGoodsType)) {
      return { err: true, res: undefined };
    }

    const skuList = get().skuList;
    if (skuList.length === 0) {
      skuList.push(get().singleSku);
    }

    const body: any = {
      brandId: get().brandId,
      categoryId: get().categoryId,
      goodsName: get().goodsName,
      spuImage: get().spuImage,
      spuImages: get().spuImages,
      spuDetailImages: get().spuDetailImages,
      params: get().params,
      description: get().description,
      state: get().state,
      transportType: get().transportType,
      freight: get().freight,
      specName: get().specName,
      specPoolList: get().specPoolList,
      supportWy: get().supportWy,
      goodsDetails: get().goodsDetails,
      addressDto: get().addressDto,
      spuModel: get().spuModel,
      skuList: skuList.map(sku => {
        return {
          ...sku,
          inventoryCount: sku.inventoryCount ? Number(sku.inventoryCount) : 0,
        };
      }),
    };
    // 是否选择模版创建
    const isSelectGoods = [1, 2].includes(get().creatGoodsType as ICreatGoodsType);
    if (isSelectGoods) {
      body.fromSpuId = get().id;
      body.goodsType = -1;
    }

    if (get().id && !isSelectGoods) {
      body.id = get().id;
      // 更新
      const { err, res } = await request.post('goods-service/goodsSpu/update', body);
      return { err, res };
    } else {
      const { err, res } = await request.post('goods-service/goodsSpu/addSpu', body);
      return { err, res };
    }
  },
  loadCategoryParams: async () => {
    if (get().categoryInfo?.id) {
      const id = get().categoryInfo!.id;
      const { err, res } = await request.post<ICategoryParams[]>(
        'goods-service/category/param/details',
        {
          id,
        },
      );
      if (!err) {
        // 清空已选
        set({
          paramsList: res?.sort((a, b) => b.required - a.required) || [],
          params: {},
          currentParamsIndex: -1,
        });
      }
    }
  },

  // goodsInfo本地商品信息，回收订单添加商品
  loadData: async (id: string | number, goodsInfo?: any) => {
    // 先填坑
    let res;
    let relationInfo: any = null;
    // 处理前端数据回显
    const isMockId = id === 'RecycleGoodsId';
    const isReycleGoods = get().goodsType === 3;
    if (!isMockId) {
      set({
        id: Number(id),
      });
      // 加载商品详情 回填数据
      const { err, res: goodsRes } = await request.get<IGoodsDetail>(
        'goods-service/goodsSpu/getSpuDetail',
        {
          id,
        },
      );
      res = goodsRes;
    } else {
      res = goodsInfo;
    }

    console.log('当前详情', res);

    if (res) {
      const tree = await getGoodsCategoryTree();
      const brandList = await getBrandList();
      // 获取关联的商品信息
      if (!isMockId) {
        const { err: relationInfoErr, res: relationInfoRes } = await request.get<IGoodsDetail>(
          'goods-service/goodsSpu/getFromSpu',
          {
            id,
          },
        );
        relationInfo = relationInfoRes;
      }

      const {
        id: _id,
        brandId,
        categoryId,
        goodsName,
        params,
        description,
        state,
        transportType,
        freight,
        specName,
        specPoolList,
        skuDtoList,
        supportWy,
        goodsDetails,
        spuImageIds,
        spuImages,
        addressDto,

        // 新增字段
        goodsType,
        goodsChannel,
        consignmentStore,
        spuModel,
        channelExtendList,
        fromSpuId,
      } = res;

      const data: Partial<CreateGoodsState> = {
        id: _id,
        brandId,
        categoryId,
        goodsName,
        params,
        description,
        state,
        transportType,
        freight,
        specName: specName || [],
        specPoolList: specPoolList || [],
        supportWy,
        goodsDetails,

        // 新增字段
        goodsType,
        consignmentStore,
        spuModel,
      };
      if (channelExtendList) {
        data.channelExtendList = channelExtendList;
      }
      if (fromSpuId) {
        data.fromSpuId = fromSpuId;
      }

      if (addressDto) {
        data.addressDto = addressDto;
      } else {
        data.addressDto = {
          provinceCode: '',
          provinceName: '',
          cityCode: '',
          cityName: '',
          areaCode: '',
          areaName: '',
        };
      }
      data.goodsChannel = goodsChannel;

      if (goodsChannel === 0) {
        data.publishToWy = true;
        data.publishToXy = false;
      } else if (goodsChannel === 1) {
        data.publishToWy = false;
        data.publishToXy = true;
      } else if (goodsChannel === 2) {
        data.publishToWy = true;
        data.publishToXy = true;
      } else {
        data.goodsChannel = undefined;
      }

      if (spuImageIds.length > 0) {
        data.spuImages = isReycleGoods ? spuImages : spuImageIds;
        data.spuImage = isReycleGoods ? spuImages[0] : spuImageIds[0];

        data.spuImageFiles = spuImageIds.map((imgId, index) => {
          return {
            id: imgId,
            url: spuImages[index],
          };
        });
      }
      if (categoryId && tree) {
        tree.forEach(item1 => {
          if (item1.id === categoryId) {
            data.categoryInfo = item1;
          } else {
            item1.child?.forEach(item2 => {
              if (item2.id === categoryId) {
                data.categoryInfo = item2;
              }
            });
          }
        });
      }
      if (data.categoryInfo?.id) {
        const { res: _paramsList } = await request.post<ICategoryParams[]>(
          'goods-service/category/param/details',
          {
            id: data.categoryInfo.id,
          },
        );
        data.paramsList = (_paramsList?.sort((a, b) => b.required - a.required) || []).map(item => {
          const value = params?.[item.paramName];
          if (value) {
            return {
              ...item,
              paramValue: value,
            };
          }
          return item;
        });
      }
      if (brandId && brandList.length > 0) {
        brandList.forEach(item => {
          item.hotBrandList.forEach(brand => {
            if (brand.id === brandId) {
              data.brandInfo = brand;
            }
          });
        });
      }
      if (skuDtoList.length === 1) {
        const marketPrice = skuDtoList[0].marketPrice;
        const count = skuDtoList[0].inventoryCount;
        data.singleSku = {
          id: skuDtoList[0].id,
          skuImage: isReycleGoods ? skuDtoList[0].skuImage : skuDtoList[0].skuImageId, // SKU图片
          skuImageUrl: isReycleGoods ? skuDtoList[0].skuImageUrl : skuDtoList[0].skuImage, // SKU图片
          costPrice: `${skuDtoList[0].costPrice ?? ''}`, // 成本价
          pubPrice: `${skuDtoList[0].pubPrice}`, // 发布价格
          marketPrice: marketPrice === null || marketPrice === undefined ? '' : `${marketPrice}`, // 市场价格
          skuCode: skuDtoList[0].skuCode, // SKU编码
          inventoryCount: count > 0 || count === 0 ? `${count}` : '',
          spec: skuDtoList[0].spec, // 规格
          attachment: skuDtoList[0].attachment,
          skuImageList: isReycleGoods ? skuDtoList[0].skuImageList : skuDtoList[0].skuImageIdList,
          skuImageUrlList: isReycleGoods
            ? skuDtoList[0].skuImageUrlList
            : skuDtoList[0].skuImageList,
          goodsConsignmentPrice: `${skuDtoList[0].goodsConsignmentPrice ?? ''}`,
        };
      }
      // } else {
      data.skuList = skuDtoList.map(sku => {
        const marketPrice = sku.marketPrice;
        return {
          id: sku.id,
          costPrice: `${sku.costPrice ?? ''}`, // 成本价
          pubPrice: `${sku.pubPrice}`, // 发布价格
          marketPrice: marketPrice === null || marketPrice === undefined ? '' : `${marketPrice}`, // 市场价格
          skuCode: sku.skuCode, // SKU编码
          skuImage: isReycleGoods ? sku.skuImage : sku.skuImageId,
          skuImageUrl: isReycleGoods ? sku.skuImageUrl : sku.skuImage,
          inventoryCount:
            sku.inventoryCount > 0 || sku.inventoryCount === 0 ? `${sku.inventoryCount}` : '', // 库存数量
          spec: sku.spec, // 规格
          attachment: sku.attachment,
          skuImageList: isReycleGoods ? sku.skuImageList : sku.skuImageIdList,
          skuImageUrlList: isReycleGoods ? sku.skuImageUrlList : sku.skuImageList,
          goodsConsignmentPrice: `${sku.goodsConsignmentPrice ?? ''}`,
        };
      });

      // 关联商品库商品信息
      if (relationInfo) {
        data.relationInfo = relationInfo;
      }
      set(data);

      // 编辑寄售商品时 回写spuId与name
      if (goodsType === 1) {
        useConsignmentStore.setState({
          spuId: _id,
          spuName: goodsName,
        });
        useConsignmentStore.getState().loadData();
      }
    }
  },

  // goodsInfo本地商品信息，回收订单添加商品
  loadWeGoData: async (skuId: string | number) => {
    // 先填坑
    let res;
    // 处理前端数据回显
    set({
      id: Number(skuId),
    });
    // 加载商品详情 回填数据
    const { err, res: goodsRes } = await request.post<IGoodsDetail>(
      `goods-service/wgGoodsSpu/getDetail?id=${skuId}`,
      {},
    );
    res = goodsRes;

    if (res) {
      const tree = await getGoodsCategoryTree();
      const brandList = await getBrandList();
      const {
        id,
        addressDto,
        brandId,
        brandName,
        params,
        categoryId,
        categoryName,
        goodsId,
        goodsName,
        images,
        marketPrice,
        pubPrice,
        skusDtoList,
        specName,
        specPoolList,
        spuImages,
        spuModel,
        storeId,
        subtitle,
        totalStock,
      } = res;

      const data: Partial<any> = {
        id,
        addressDto,
        brandId,
        categoryId,
        goodsId,
        goodsName,
        marketPrice,
        pubPrice,
        specName: specName || [],
        specPoolList: specPoolList || [],
        spuModel,
        storeId,
        subtitle,
        totalStock,
        params: params ? JSON.parse(params) : {},
      };

      if (categoryId && tree) {
        tree.forEach(item1 => {
          if (item1.id === categoryId) {
            data.categoryInfo = item1;
          } else {
            item1.child?.forEach(item2 => {
              if (item2.id === categoryId) {
                data.categoryInfo = item2;
              }
            });
          }
        });
      }
      if (data.categoryInfo?.id) {
        const { res: _paramsList } = await request.post<ICategoryParams[]>(
          'goods-service/category/param/details',
          {
            id: data.categoryInfo.id,
          },
        );
        data.paramsList = (_paramsList?.sort((a, b) => b.required - a.required) || []).map(item => {
          const value = data.params?.[item.paramName];
          if (value) {
            return {
              ...item,
              paramValue: value,
            };
          }
          return item;
        });
      }

      if (brandId && brandList.length > 0) {
        brandList.forEach(item => {
          item.hotBrandList.forEach(brand => {
            if (brand.id === brandId) {
              data.brandInfo = brand;
            }
          });
        });
      }

      const isReycleGoods = false;

      if (skusDtoList.length === 1) {
        const _marketPrice = skusDtoList[0].marketPrice;
        const count = skusDtoList[0].inventoryCount;
        data.singleSku = {
          id: skusDtoList[0].id,
          skuImage: isReycleGoods ? skusDtoList[0].skuImage : skusDtoList[0].skuImageId, // SKU图片
          skuImageUrl: isReycleGoods ? skusDtoList[0].skuImageUrl : skusDtoList[0].skuImage, // SKU图片
          costPrice: `${skusDtoList[0].costPrice ?? ''}`, // 成本价
          pubPrice: `${skusDtoList[0].pubPrice}`, // 发布价格
          marketPrice: _marketPrice === null || _marketPrice === undefined ? '' : `${_marketPrice}`, // 市场价格
          skuCode: skusDtoList[0].skuCode, // SKU编码
          inventoryCount: count > 0 || count === 0 ? `${count}` : '',
          spec: skusDtoList[0].spec, // 规格
          attachment: skusDtoList[0].attachment,
          skuImageList: isReycleGoods ? skusDtoList[0].skuImageList : skusDtoList[0].skuImageIdList,
          skuImageUrlList: isReycleGoods
            ? skusDtoList[0].skuImageUrlList
            : skusDtoList[0].skuImageList,
          goodsConsignmentPrice: `${skusDtoList[0].goodsConsignmentPrice ?? ''}`,
        };
      }
      // } else {
      data.skuList = skusDtoList.map(sku => {
        const _marketPrice = sku.marketPrice;
        return {
          id: sku.id,
          costPrice: `${sku.costPrice ?? ''}`, // 成本价
          pubPrice: `${sku.pubPrice}`, // 发布价格
          marketPrice: _marketPrice === null || _marketPrice === undefined ? '' : `${_marketPrice}`, // 市场价格
          skuCode: sku.skuCode, // SKU编码
          skuImage: isReycleGoods ? sku.skuImage : sku.skuImageId,
          skuImageUrl: isReycleGoods ? sku.skuImageUrl : sku.skuImage,
          inventoryCount:
            sku.inventoryCount > 0 || sku.inventoryCount === 0 ? `${sku.inventoryCount}` : '', // 库存数量
          spec: sku.spec, // 规格
          attachment: sku.attachment,
          skuImageList: isReycleGoods ? sku.skuImageList : sku.skuImageIdList,
          skuImageUrlList: isReycleGoods ? sku.skuImageUrlList : sku.skuImageList,
          goodsConsignmentPrice: `${sku.goodsConsignmentPrice ?? ''}`,
        };
      });

      data.spuImageFiles = (images || []).map(item => ({
        id: item.id,
        url: item.fileUrl,
      }));

      console.log('当前详情', data);

      if (addressDto) {
        data.addressDto = addressDto;
      } else {
        data.addressDto = {
          provinceCode: '',
          provinceName: '',
          cityCode: '',
          cityName: '',
          areaCode: '',
          areaName: '',
        };
      }

      set(data);
    }
  },
  saveWeGoGoods: async () => {
    const skuList = get().skuList;
    if (skuList.length === 0) {
      skuList.push(get().singleSku);
    }

    const body: any = {
      id: get().fromSpuId,
      addressDto: get().addressDto,
      brandId: get().brandId,
      // brandName: get().brandName,
      categoryId: get().categoryId,
      // categoryName: get().categoryName,
      // goodsId: get().goodsId,
      goodsName: get().goodsName,
      specName: get().specName,
      specPoolList: get().specPoolList,
      spuModel: get().spuModel,
      storeId: get().storeId,
      subtitle: get().subtitle,
      skusDtoList: skuList,
      params: get().params,
    };
    body.params = JSON.stringify(get().params || {});
    body.specName = get().specName || [];
    body.images = (get().spuImageIds || []).map((item, index) => ({
      id: item,
      fileUrl: get().spuImages[index],
    }));

    if (skuList?.length > 0) {
      body.pubPrice = skuList[0].pubPrice;
      body.marketPrice = skuList[0].marketPrice;
      body.totalStock = skuList[0].inventoryCount;
    } else {
      body.pubPrice = null;
      body.marketPrice = null;
      body.totalStock = null;
    }

    const { err, res } = await request.post('goods-service/wgGoodsSpu/update', body);
    return { err, res };
  },
  // 工具方法
  isOwnGoods: () => {
    return get().goodsType === 0;
  },
  isConsignmentGoods: () => {
    return get().goodsType === 1;
  },
  isEntrustedGoods: () => {
    return get().goodsType === 2;
  },
  isReycleGoods: () => {
    return get().goodsType === 3;
  },
}));
