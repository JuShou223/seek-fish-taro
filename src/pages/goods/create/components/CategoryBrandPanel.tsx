import FloatLayout from '@/components/base/FloatLayout';
import { IBrand, ICategoryTree } from '@/pages/goods/category/types';
import BrandSelect from '@/pages/goods/create/components/BrandSelect';
import CategorySelect from '@/pages/goods/create/components/CategorySelect';
import { useGoodsStore } from '@/store';
import React, { useCallback } from 'react';

export const CategoryBrandPanel: React.FC = React.memo(() => {
  const showPanelType = useGoodsStore(state => state.showPanelType);
  const goodsStore = useGoodsStore();

  const handlePanelHide = useCallback(() => {
    useGoodsStore.setState({
      showPanelType: 'none',
    });
  }, []);

  const handleCategorySelect = useCallback(
    (item: ICategoryTree) => {
      if (goodsStore.categoryId !== item.id) {
        if (goodsStore.skuList.length > 0) {
          const list = goodsStore.skuList.map(sku => {
            return {
              ...sku,
              attachment: '',
            };
          });
          goodsStore.setState({
            skuList: list,
          });
        }
        if (goodsStore.singleSku) {
          goodsStore.setState({
            singleSku: {
              ...goodsStore.singleSku,
              attachment: '',
            },
          });
        }
      }
      useGoodsStore.setState({
        categoryInfo: item,
        categoryId: item.id,
      });
      // 加载参数
      useGoodsStore.getState().loadCategoryParams();
    },
    [goodsStore],
  );

  const handleBrandSelect = useCallback((item: IBrand) => {
    useGoodsStore.setState({
      brandId: item.id,
      brandInfo: item,
    });
  }, []);

  return (
    <FloatLayout
      height={560}
      isOpened={showPanelType !== 'none' && showPanelType !== 'params'}
      onClose={handlePanelHide}
      showCloseIcon={false}
    >
      {showPanelType === 'category' && (
        <CategorySelect onClose={handlePanelHide} onSelect={handleCategorySelect} />
      )}
      {showPanelType === 'brand' && (
        <BrandSelect onClose={handlePanelHide} onSelect={handleBrandSelect} />
      )}
    </FloatLayout>
  );
});
