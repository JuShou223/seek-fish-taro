/*
 * @Author: bruce
 * @Date: 2024-09-08 20:21:34
 * @FilePath: /seek-fish-taro/src/pages/sale/index.tsx
 * @Description:
 */
import Taro, { useTabItemTap } from '@tarojs/taro';
import { ScrollView, View } from '@tarojs/components';
import SFLayout from '@/layouts';
import SFSort from '@/components/SFSort';
import SFButton from '@/components/SFButton';
import { useEffect, useMemo, useState } from 'react';
import { useSaleHook } from '@/pages/sale/hook';
import { useSalePopupHook } from '@/pages/sale/useSalePopupHook';
import SFEmpty from '@/components/SFEmpty';
import SFSearch from '@/components/SFSearch';
import { useScrollViewHook } from '@/hooks/useScrollViewHook';
import SFGoodsSelectPopup from '@/components/SFGoodsSelectPopup/index';
import TitleCountTabs from '@/pages/workspace/library/components/TitleCountTabs';
import { isRN } from '@/utils/platform';
import { useAccountStore } from '@/store/account';
import SaleGoodsItem from '@/pages/sale/components/SaleGoodsItem';
import SelectGoodsTypePopup from './components/SelectGoodsTypePopup';
import TipsModal from './components/TipsModal';

export default function Sale() {
  const [goodsShow, setGoodsShow] = useState(false);
  const {
    list,
    onScrollToLower,
    handleTabChange,
    currentOptions,
    pageTabList,
    handleSearch,
    handleCreateGoods,
  } = useSaleHook({});
  const { containerHeight } = useScrollViewHook();
  const [show, setShow] = useState(false);
  const [tipsShow, setTipsShow] = useState<boolean>(false);
  const accountStore = useAccountStore();

  const router = Taro.useRouter();
  const autoCreate = Boolean(router.params.autoCreate);

  useEffect(() => {
    if (autoCreate) {
      accountStore.checkAccountAndDoAction(valid => {
        if (valid) {
          setShow(true);
        }
      });
    }
  }, [autoCreate]);

  const renderHeaderRight = () => {
    return (
      <SFButton
        type="black"
        size="small"
        plain
        width="none"
        // className="w-68"
        className="w-36"
        onClick={() => {
          accountStore.checkAccountAndDoAction(valid => {
            if (valid) {
              setShow(true);
            }
          });
        }}
      >
        创建
      </SFButton>
    );
  };

  return (
    <SFLayout
      showNavigation
      navigationOptions={{
        title: '物鱼商品',
        leftIcon: 'back',
        showLeftIcon: true,
        showBorderBottom: true,
        rightChildren: renderHeaderRight(),
      }}
    >
      <SFSearch className="mx-16 mt-12 h-36" onSearch={handleSearch} placeholder="商品标题/品牌" />
      {/* <SFSort className="px-16 mt-8" list={sortData} onChange={handleTabChange} /> */}
      <TitleCountTabs
        tabs={pageTabList}
        initActive={0}
        onChange={handleTabChange}
        className="mt-4 gap-50"
      />
      {list.length ? (
        <ScrollView
          className="w-full h-full"
          style={{ height: containerHeight - 104 }}
          scrollY
          enhanced
          showScrollbar={false}
          // @ts-ignore
          showsVerticalScrollIndicator={false}
          onScrollToLower={onScrollToLower}
        >
          {list.map((item, index) => (
            <SaleGoodsItem key={item.id} item={item} swipeOptions={currentOptions} />
          ))}
        </ScrollView>
      ) : (
        <SFEmpty text="暂无商品" />
      )}
      <SelectGoodsTypePopup
        show={show}
        onCancel={() => {
          setShow(false);
        }}
        openGoods={() => {
          setGoodsShow(true);
        }}
      />
      <SFGoodsSelectPopup
        show={goodsShow}
        onCancel={() => {
          setGoodsShow(false);
        }}
        openTips={() => {
          setGoodsShow(false);
          setTimeout(
            () => {
              setTipsShow(true);
            },
            isRN ? 700 : 0,
          );
        }}
      />
      <TipsModal
        show={tipsShow}
        onConfirm={() => {
          setTipsShow(false);
        }}
      />
    </SFLayout>
  );
}
