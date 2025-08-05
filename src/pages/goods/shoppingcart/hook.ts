import { useEventBus } from '@/libs/eventBus';
import { IGoodsDetail } from '@/pages/goods/detail/hook';
import { ICartItem, useCartStore } from '@/store/cart';
import { useOrderStore } from '@/store/order';
import request from '@/utils/request';
import Taro from '@tarojs/taro';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

export const useShoppingCartHook = () => {
  const [refreshing, setRefreshing] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const list = useCartStore(state => state.list);
  const [totalAmount, setTotalAmount] = useState(0);
  const [skuCount, setSkuCount] = useState(0);
  const [detail, setDetail] = useState<IGoodsDetail>();
  const [panelType, setPanelType] = useState<'addCart' | 'none'>('none');
  const [currentCartItem, setCurrentCartItem] = useState<ICartItem>();

  // 当前购物车支持物鱼宝状态 2 未选中 1 仅可选中物鱼宝商品 0 仅可选中非物鱼宝商品
  const currentSelectStatus = useMemo(() => {
    let status = 2;
    list.forEach(item => {
      if (item.cartItemList.some(cartItem => cartItem.selected)) {
        // 有一个选中
        if (item.supportWy === 1) {
          status = 1;
        } else {
          status = 0;
        }
      }
    });
    return status;
  }, [list]);

  const currentSelectStoreId = useMemo(() => {
    let id: number | undefined;
    list.forEach(item => {
      if (item.cartItemList.some(cartItem => cartItem.selected)) {
        id = item.storeId;
      }
    });
    return id;
  }, [list]);
  const currentSelectStore = useMemo(() => {
    return list.find(item => item.storeId === currentSelectStoreId);
  }, [currentSelectStoreId, list]);

  const initData = async () => {
    // 更新购物车列表
    await useCartStore.getState().loadData();
    await loadTotalAmount();
    setLoaded(true);
  };

  useEventBus('cart-update', () => {
    initData();
  });

  const loadTotalAmount = async () => {
    const { err, res } = await request.get<{ skuCount: number; totalAmount: number }>(
      'trade-service/v1/shoppingCart/getCartAmount',
    );
    if (res) {
      setTotalAmount(res.totalAmount);
      setSkuCount(res.skuCount);
    }
  };

  const loadData = async () => {
    setRefreshing(true);
    await initData();
    setRefreshing(false);
  };

  Taro.useDidShow(() => {
    loadData();
  });

  const removeItem = useCallback(async (id: string) => {
    const newList = useCartStore
      .getState()
      .list.map(item => {
        const { cartItemList, ...others } = item;
        const _list = cartItemList.filter(cartItem => cartItem.id !== id);
        return {
          ...others,
          cartItemList: _list,
        };
      })
      .filter(item => item.cartItemList.length > 0);

    useCartStore.setState({ list: newList });
    loadTotalAmount();
  }, []);

  const onCheckedChange = useCallback(async (checked: boolean, ids: string[]) => {
    const { err, res } = await request.post('trade-service/v1/shoppingCart/checkItem', {
      checkedIdList: checked ? ids : [],
      unCheckedIdList: checked ? [] : ids,
    });

    if (!err) {
      const cartList = useCartStore.getState().list;
      // useCartStore.getState().loadData();
      // 更新列表状态
      const newList = cartList.map(item => {
        const { cartItemList, ...others } = item;
        return {
          ...others,
          cartItemList: cartItemList.map(cartItem => {
            console.log('🚀 ~ newList ~ cartItem:', cartItem);
            return {
              ...cartItem,
              selected: ids.includes(cartItem.id) ? checked : cartItem.selected,
            };
          }),
        };
      });
      useCartStore.setState({ list: newList });
      loadTotalAmount();
    }
  }, []);

  const goToCartBuy = (selectWy: boolean) => {
    const goodsList: any[] = [];
    list.forEach(item => {
      if (item.storeId === currentSelectStoreId) {
        const _goodsList = item.cartItemList
          .filter(cartItem => cartItem.selected)
          .map(cartGoodsItem => {
            return {
              buyCount: cartGoodsItem.buyCount,
              selectWy: selectWy ? 1 : 0,
              skuId: cartGoodsItem.skuId,
              shoppingCartGoodsKey: cartGoodsItem.id,
            };
          });
        goodsList.push(..._goodsList);
      }
    });

    useOrderStore.getState().handleBuy(currentSelectStoreId!, goodsList);
  };

  const handleCartPay = () => {
    // 首先判断商品是否都支持物鱼宝

    if (currentSelectStore?.supportWy === 1) {
      Taro.showModal({
        title: '物鱼宝服务',
        content: '请确定是否需要付费使用物鱼宝服务', // 内容
        confirmText: '需要',
        confirmColor: '#007AFF',
        cancelText: '不需要',
        success(result) {
          if (result.confirm) {
            goToCartBuy(true);
          } else {
            goToCartBuy(false);
          }
        },
      });
    } else {
      goToCartBuy(false);
    }
  };

  // 点击规格
  const onSpecChange = useCallback(async (item: ICartItem) => {
    // 获取商品详情
    const { err, res } = await request.get<IGoodsDetail>('goods-service/goodsSpu/getSpuDetail', {
      id: item.spuId,
    });
    if (res) {
      // currentPanelSkuId.current = item.skuId!;
      setCurrentCartItem(item);
      setDetail(res);
      // 显示弹窗
      setPanelType('addCart');
    }
  }, []);

  const onCartSpecChange = useCallback(
    async (skuId: number, count: number) => {
      const body: any = {
        skuId,
        buyCount: count,
      };
      if (currentCartItem?.skuId !== skuId) {
        body.removeSkuId = currentCartItem?.skuId;
      }

      const { err, res } = await request.post('trade-service/v1/shoppingCart/cartAppend', body);
      if (!err) {
        // 更新购物车列表
        initData();
      }
    },
    [currentCartItem],
  );

  return {
    list,
    detail,
    loadData,
    refreshing,
    totalAmount,
    currentCartItem,
    skuCount,
    removeItem,
    onCheckedChange,
    onSpecChange,
    handleCartPay,
    currentSelectStatus,
    currentSelectStoreId,
    onCartSpecChange,
    panelType,
    setPanelType,
    loaded,
  };
};
