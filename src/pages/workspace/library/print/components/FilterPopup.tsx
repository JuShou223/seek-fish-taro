/*
 * @Author: bruce
 * @Date: 2024-11-16 19:47:31
 * @FilePath: /seek-fish-taro/src/pages/workspace/library/print/components/FilterPopup.tsx
 * @Description: 寄售方弹窗
 */
import FloatLayout from '@/components/base/FloatLayout';
import { View, Text, ScrollView } from '@tarojs/components';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { bottomSafeArea, px2pix } from '@/utils/screen';
import SvgImage from '@/components/base/SvgImage';
import SFSearch from '@/components/SFSearch';
import { useScrollViewHook } from '@/hooks/useScrollViewHook';
import classNames from 'classnames';
import GoodsItem from '@/pages/order/entrusted/created/components/GoodsItem';
import Checkbox from '@/components/base/Checkbox';
import SFTextOverflow from '@/components/SFTextOverflow';
import { check } from 'react-native-permissions';
import request from '@/utils/request';

const FilterPopup: React.FC<{
  show: boolean;
  onCancel: any;
  onConfirm: any;
}> = ({ show = false, onCancel, onConfirm }) => {
  const [filterList, setFilterList] = useState<any[]>([]);
  const [searchParams, setSearchParams] = useState<any>({
    storeId: '',
    manageStore: '',
    consignmentStatus: '',
  });

  const { containerHeight: scrollViewHeight } = useScrollViewHook({ topHeight: 220 });

  const onChangeItem = useCallback(
    (index: number, conditionIndex: number) => {
      filterList.forEach((item, index1) => {
        item.conditionList.forEach((conditionItem, index2) => {
          if (item.type === 'round' && index === index1) {
            // 单选
            conditionItem.checked = conditionIndex === index2 ? !conditionItem.checked : false;
            const { checked, code } = conditionItem;
            if (index === 0) {
              if (conditionIndex === index2 && checked) {
                searchParams['storeId'] = code;
              } else if (conditionIndex === index2 && !checked) {
                delete searchParams['storeId'];
              }
            } else if (index === 1) {
              if (conditionIndex === index2 && checked) {
                searchParams['manageStore'] = code;
              } else if (conditionIndex === index2 && !checked) {
                delete searchParams['manageStore'];
              }
            } else if (index === 2) {
              if (conditionIndex === index2 && checked) {
                searchParams['consignmentStatus'] = code;
              } else if (conditionIndex === index2 && !checked) {
                delete searchParams['consignmentStatus'];
              }
            }
            setSearchParams({ ...searchParams });
          }
          if (item.type === 'default' && index === index1) {
            // 多选
            conditionItem.checked =
              conditionIndex === index2 ? !conditionItem.checked : conditionItem.checked;
          }
        });
      });
      setFilterList([...filterList]);
    },
    [filterList],
  );

  const isEmptyVal = useMemo(() => {
    return Object.values(searchParams).every(item => !item);
  }, [searchParams]);

  const handleConfirm = useCallback(() => {
    onConfirm({ params: searchParams });
    onCancel();
  }, [filterList]);

  const renderFilterItem = useCallback(
    (item, index) => {
      if (item.conditionList.length > 0) {
        return (
          <View className="box-border w-full pt-12 pb-12 border-b-1px">
            <Text className="font-medium text-000 text-16">{item.conditionTypeName}</Text>
            <View className="flex flex-row flex-wrap items-center justify-between w-full">
              {item.conditionList.map((detailItem, detailIndex) => {
                return (
                  <View
                    className="flex flex-row items-center mt-12 w-167"
                    key={detailItem.conditionType}
                  >
                    <Checkbox
                      className="w-20 h-20 mr-4"
                      type={item.type}
                      initIsChecked={false}
                      checked={detailItem.checked}
                      onChange={() => {
                        onChangeItem(index, detailIndex);
                      }}
                    ></Checkbox>
                    <SFTextOverflow
                      content={detailItem.name}
                      line={1}
                      className="w-147 text-2C2A2D text-14"
                      style={{ width: 147 }}
                    />
                  </View>
                );
              })}
            </View>
          </View>
        );
      }
    },
    [filterList],
  );

  const getFilterContionList = useCallback(async () => {
    const { res, err } = await request.get('goods-service/goodsSpu/filterCondition');
    if (!err) {
      res.forEach((item, index) => {
        if (index === 0 || index === 1) {
          item['type'] = 'round'; // 单选
        } else {
          item['type'] = 'round'; // 多选
        }
        item.conditionList?.forEach((conditionItem, cIndex) => {
          conditionItem['checked'] = false;
        });
      });
      setFilterList([...res]);
    }
  }, []);

  useEffect(() => {
    if (show && isEmptyVal) {
      getFilterContionList();
    }
  }, [show]);

  const floatLayoutHeight = useMemo(() => {
    const popupHeight = px2pix(44 + 84, 1) + scrollViewHeight;
    return popupHeight;
  }, []);

  return (
    <FloatLayout
      isOpened={show}
      onClose={onCancel}
      showCloseIcon={false}
      height={floatLayoutHeight}
    >
      <View className="box-border w-full bg-white">
        <View className="relative flex flex-row items-center justify-center w-full bg-white h-44">
          <Text className="font-medium text-2C2A2D text-18">筛选</Text>
          <View
            className="absolute flex flex-row items-center justify-end right-12 top-12 z-1"
            onClick={onCancel}
          >
            <SvgImage name="svg_close-small" className="w-14 h-14" />
          </View>
        </View>

        <ScrollView
          className="w-full"
          scrollY
          enhanced
          showScrollbar={false}
          style={{ height: scrollViewHeight }}
          // @ts-ignore
          showsVerticalScrollIndicator={false}
        >
          <View className="box-border w-full h-full p-12">
            {filterList.length > 0 &&
              filterList.map((filterItem, filterIndex) => {
                return renderFilterItem(filterItem, filterIndex);
              })}
          </View>
        </ScrollView>

        <View
          className="flex flex-row items-center justify-center h-84"
          onClick={() => {
            handleConfirm();
          }}
        >
          <View
            className={classNames(
              'flex flex-row items-center justify-center w-343 h-38  rounded-4 bg-2C2A2D',
            )}
          >
            <Text className="text-white text-20">确定</Text>
          </View>
        </View>
      </View>
    </FloatLayout>
  );
};

export default React.memo(FilterPopup);
