/*
 * @Author: bruce
 * @Date: 2024-11-23 14:02:31
 * @FilePath: /seek-fish-taro/src/components/SFGoodsSelectPopup/index.tsx
 * @Description: 选择商品弹窗-无sku勾选
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { bottomSafeArea, px2pix } from '@/utils/screen';
import { View, Text, ScrollView } from '@tarojs/components';
import classNames from 'classnames';
import { navigateTo } from '@/utils/router';
import { ISaleGoodsItem } from '@/pages/sale/hook';
import { useScrollViewHook } from '@/hooks/useScrollViewHook';
import { useSalePopupHook } from '@/pages/sale/useSalePopupHook';
import SFButton from '@/components/SFButton';
import TitleCountTabs from '@/pages/workspace/library/components/TitleCountTabs';
import FloatLayout from '../base/FloatLayout';
import SvgImage from '../base/SvgImage';
import Checkbox from '../base/Checkbox';
import SFSearch from '../SFSearch';
import SFEmpty from '../SFEmpty';
import SFImage from '../SFImage';

interface ICheckedOrderGoods extends ISaleGoodsItem {
  checked: boolean;
}

interface ISFGoodsSelectPopup {
  show: boolean;
  onCancel: any;
  openTips: any;
}

const SFGoodsSelectPopup: React.FC<ISFGoodsSelectPopup> = ({ show, onCancel, openTips }) => {
  const {
    tabList,
    popupList: goodsList,
    onPopupScrollToLower: onScrollToLower,
    handlePopupTabChange: tabChange,
    handlePopupSearch: onSearch,
    loaded,
    onRefresh,
  } = useSalePopupHook(show);

  // const [initVal, setInitVal] = useState<number>(1);
  const [newList, setNewList] = useState<ICheckedOrderGoods[]>([]);
  const [checkedItem, setCheckedItem] = useState<ICheckedOrderGoods | null>(null);
  // const [curTab, setCurTab] = useState<number>(0);
  const { containerHeight: scrollViewHeight } = useScrollViewHook({ topHeight: 280 });
  const curTab = useRef(0);

  // useEffect(() => {
  //   if (show) {
  //     onRefresh();
  //   }
  // }, [show]);

  useEffect(() => {
    let checkedList = goodsList.map(item => {
      return { ...item, checked: false };
    });
    // setInitVal(goodsList.length > 0 ? 2 : 1);
    setNewList([...checkedList]);
  }, [goodsList]);

  // const floatLayoutHeight = useMemo(() => {
  //   const bottomHeight = bottomSafeArea() > 0 ? bottomSafeArea() : 20;
  //   const btnHeight = goodsList.length > 0 ? 64 : 0;
  //   const popupHeight = px2pix(44 + 44 + 40 + btnHeight, 1) + scrollViewHeight;
  //   return popupHeight;
  // }, [goodsList]);

  const floatLayoutHeight = useMemo(() => {
    const bottomHeight = bottomSafeArea() > 0 ? bottomSafeArea() : 20;
    const btnHeight = 62;
    return 44 + 36 + 40 + btnHeight + scrollViewHeight + bottomHeight;
  }, [scrollViewHeight]);

  const handleConfirm = () => {
    if (!checkedItem) return;
    onCancel();
    const { id } = checkedItem;
    navigateTo({
      url: `/pages/goods/create/index?id=${id}&goodsType=${curTab.current}&creatGoodsType=1`,
    });
  };

  const disabled = useMemo(() => {
    return !checkedItem;
  }, [checkedItem]);

  const handleChange = (index: number) => {
    newList.forEach(item => {
      item.checked = false;
    });
    newList[index].checked = !newList[index].checked;
    setCheckedItem(newList[index]);
    setNewList([...newList]);
  };

  const handleTabChange = data => {
    curTab.current = (tabList[data] as any).code;
    tabChange(data);
  };

  return (
    <FloatLayout isOpened={show} onClose={onCancel} showCloseIcon height={floatLayoutHeight}>
      <View className="box-border w-full bg-white">
        <View className="relative flex flex-row items-center justify-center w-full bg-white h-44">
          <View className="flex flex-row items-center" onClick={openTips}>
            <Text className="font-medium text-2C2A2D text-18">选择商品</Text>
            <SvgImage name="svg_tips" className="w-16 h-16 ml-4" />
          </View>
        </View>

        <View className="box-border flex flex-row items-center w-full px-12">
          <View className="w-317">
            <SFSearch placeholder="请输入" onSearch={onSearch} />
          </View>

          <View className="ml-4">
            <Text className="text-2C2A2D text-14">搜索</Text>
          </View>
        </View>

        <View className="w-full h-40">
          <TitleCountTabs
            tabs={tabList}
            initActive={0}
            layout="start"
            onChange={data => {
              handleTabChange(data);
            }}
            className="px-16 mt-4"
          />
        </View>

        {goodsList.length > 0 && (
          <>
            <ScrollView
              className="w-full"
              scrollY
              enhanced
              showScrollbar={false}
              style={{ height: scrollViewHeight }}
              // @ts-ignore
              showsVerticalScrollIndicator={false}
              onScrollToLower={onScrollToLower}
            >
              <View className="box-border w-full h-full p-12">
                {newList.length > 0 &&
                  newList.map((item, index) => {
                    return (
                      <View className="box-border py-12 border-b-1px border-F3F5F7 " key={item.id}>
                        <View className="flex flex-row items-center w-full">
                          <Checkbox
                            className="w-16 mr-4 rounded-full"
                            checked={item.checked}
                            onChange={() => handleChange(index)}
                          />
                          <View className="flex flex-row items-center bg-white h-90 w-249">
                            <View className="w-64 h-64 overflow-hidden border border-solid rounded-4 border-F9F9F9 shrink-0">
                              <SFImage
                                src={item.spuImageUrl}
                                className="w-64 h-64 rounded-4"
                                cdnWidth={64}
                              />
                            </View>
                            <View className="flex flex-col justify-between h-full ml-12 w-270">
                              <View className="flex flex-col">
                                <Text className="font-semibold text-black text-15">
                                  {item.brandEnName}
                                </Text>
                                <Text
                                  numberOfLines={1}
                                  className="mt-5 text-12 text-2C2A2D ellipsis-single-line"
                                >
                                  {item.brandName} {item.goodsName}
                                </Text>
                              </View>
                              <View className="flex flex-row items-center justify-between">
                                <Text className="font-semibold text-2C2A2D text-14">
                                  ¥ {item.pubPrice}
                                </Text>
                              </View>
                            </View>
                          </View>
                        </View>
                        {item?.consignmentStore && (
                          <View className="flex flex-row items-center w-full mt-8">
                            <Text className="mr-4 font-semibold text-2C2A2D text-14">寄售方</Text>
                            <Text className="text-2C2A2D text-14">
                              {(item?.consignmentStore as any).storeName}
                            </Text>
                          </View>
                        )}
                      </View>
                    );
                  })}
              </View>
            </ScrollView>

            <View
              className="flex flex-row items-center justify-center h-62"
              onClick={() => handleConfirm()}
            >
              <View
                className={classNames(
                  'flex flex-row items-center justify-center w-343 h-38  rounded-4',
                  disabled ? 'bg-BDBDBD' : 'bg-2C2A2D',
                )}
              >
                <Text className="text-white text-20">确定</Text>
              </View>
            </View>
          </>
        )}
        {loaded && !(goodsList.length > 0) && (
          <View
            className="flex flex-col items-center justify-start w-full"
            style={{ height: scrollViewHeight }}
          >
            <SFEmpty text="暂无商品" top={160} />

            {curTab.current !== 2 && (
              <SFButton
                type="black"
                size="custom"
                width="none"
                className="w-186 h-36 mt-22"
                onClick={() => {
                  onCancel();
                  navigateTo({ url: '/pages/workspace/library/create/index?goodsType=0' });
                }}
              >
                去商品库创建
              </SFButton>
            )}
          </View>
        )}
      </View>
    </FloatLayout>
  );
};

export default React.memo(SFGoodsSelectPopup);
