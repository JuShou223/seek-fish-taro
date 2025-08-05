/*
 * @Author: bruce
 * @Date: 2024-12-28 10:09:57
 * @FilePath: /seek-fish-taro/src/pages/order/recycle/add/useGoodsPopup.ts
 * @Description:
 */
import request from '@/utils/request';
import { useMemo, useRef, useState } from 'react';

export function useGoodsPopup() {
  const [list, setList] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const pageNo = useRef(1);
  const keyword = useRef('');
  const hasMore = useMemo(() => list.length < total, [list, total]);

  const onSearch = val => {
    keyword.current = val;
    pageNo.current = 1;
    onGetGoodsList();
  };

  const onGetGoodsList = async () => {
    const { res, err } = await request.post('goods-service/goodsSpu/getSpuListByStoreId', {
      pageNo: pageNo.current,
      limit: 10,
      keyword: keyword.current,
      goodsType: 1,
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
      setTotal(_total);
      if (pageNo.current === 1) {
        setList([...records]);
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

  const handleConfirm = (onConfirm, onCancel) => {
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
            amount: totalAmount,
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
    onConfirm({ goodsList: checkedList });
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

  return {
    list,
    disabled,
    onGetGoodsList,
    onSearch,
    onScrollToLower,
    handleConfirm,
    onChangeGoodsItem,
    onSkuItemChange,
    onSkuItemChangeCount,
  };
}
