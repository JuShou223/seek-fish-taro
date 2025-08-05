import SFKeyValue from '@/components/SFKeyValue';
import SFTextarea from '@/components/SFTextarea';
import Block from '@/pages/goods/create/components/Block';
import Title from '@/pages/goods/create/components/Title';
import { useGoodsStore } from '@/store/goods';
import { Text, View } from '@tarojs/components';
import React, { useCallback, useMemo, useState } from 'react';
import { hoverOpacity } from '@/style/tools';
import SvgImage from '@/components/base/SvgImage';
import { isWeapp } from '@/utils/platform';

const SelectedInfo: React.FC<{ list: string[]; modifyType: 1 | 2; onModifyClick: () => void }> =
  React.memo(({ list, modifyType = 1, onModifyClick }) => {
    return (
      <View className="flex flex-row grow flex-wrap w-265 py-4">
        {list.map((item, index) => (
          <View
            key={index}
            className="h-28 bg-F8BF8233 px-8 flex flex-row justify-center items-center rounded-4 mr-8 shrink-0 my-6"
          >
            <Text className="text-12 text-F8BF82 font-medium">{item}</Text>
          </View>
        ))}
        {modifyType === 1 && (
          <View
            {...hoverOpacity}
            className="h-28 bg-F3F5F7 px-8 flex flex-row justify-center items-center rounded-4 mr-8 my-6"
            onClick={onModifyClick}
          >
            <Text className="text-12 text-6A6A6A font-medium mr-4">切换分类</Text>
            <SvgImage name="svg_goods_create_change" className="w-12 h-12" />
          </View>
        )}
        {modifyType === 2 && (
          <View
            {...hoverOpacity}
            className="h-28 w-28 bg-F3F5F7 flex flex-row justify-center items-center rounded-4 mr-8 my-6"
            onClick={onModifyClick}
          >
            <SvgImage name="svg_goods_create_modify" className="w-12 h-12" />
          </View>
        )}
      </View>
    );
  });

const GoodsInfo: React.FC<any> = ({}) => {
  const setGoodsState = useGoodsStore(state => state.setState);
  const categoryInfo = useGoodsStore(state => state.categoryInfo);
  const brandInfo = useGoodsStore(state => state.brandInfo);
  const paramsList = useGoodsStore(state => state.paramsList);
  const [expand, setExpand] = useState(false);

  const brandStr = useMemo(() => {
    if (brandInfo) {
      if (brandInfo.brandNameEn && brandInfo.brandName) {
        return `${brandInfo.brandNameEn}/${brandInfo.brandName}`;
      }
      return brandInfo.brandNameEn || brandInfo.brandName;
    }
    return '';
  }, [brandInfo]);

  const showExpand = useMemo(() => {
    return paramsList.length > 5;
  }, [paramsList]);

  const currentParamsList = useMemo(() => {
    // 条数少, 直接显示全部
    if (!showExpand) {
      return paramsList;
    }
    // 超过六条 判断是否展开
    if (expand) {
      return paramsList;
    }

    // 判断必填项数量 超过5条显示全部必填, 低于5条显示前5条
    const requiredCount = paramsList.filter(item => !!item.required).length;
    return paramsList.slice(0, Math.max(requiredCount, 5));
  }, [paramsList, showExpand, expand]);

  const onClassifyClick = () => {
    setGoodsState({
      showPanelType: 'category',
    });
  };

  const onBrandClick = () => {
    setGoodsState({
      showPanelType: 'brand',
    });
  };

  const onParamsClick = (index: number) => {
    setGoodsState({
      currentParamsIndex: index,
      showPanelType: 'params',
    });
  };

  return (
    <Block className="mt-13">
      <View className="flex flex-row items-center">
        <SvgImage name="svg_goods_goods-info" className="w-20 h-20" />
        <Title required={false} className="ml-2">
          商品信息
        </Title>
      </View>
      <SFKeyValue title="商品分类" required onClick={categoryInfo ? undefined : onClassifyClick}>
        {categoryInfo && (
          <SelectedInfo
            list={[categoryInfo.categoryName]}
            modifyType={1}
            onModifyClick={onClassifyClick}
          />
        )}
      </SFKeyValue>
      {categoryInfo?.categoryName && (
        <SFKeyValue title="品牌" required>
          <SelectedInfo
            list={brandInfo ? [brandStr] : []}
            modifyType={2}
            onModifyClick={onBrandClick}
          />
        </SFKeyValue>
      )}
      {currentParamsList.map((item, index) => (
        <SFKeyValue
          key={item.confParamId}
          title={item.paramName}
          required={!!item.required}
          subTitle={item.selectType === 2 ? '(多选)' : undefined}
        >
          <SelectedInfo
            list={item.paramValue}
            modifyType={2}
            onModifyClick={() => onParamsClick(index)}
          />
        </SFKeyValue>
      ))}
      {showExpand && (
        <View
          className="flex flex-row items-center justify-center h-24 mt-8"
          {...hoverOpacity}
          onClick={() => {
            setExpand(!expand);
          }}
        >
          <Text className="text-12 text-6A6A6A">{expand ? '向上收起' : '向下展开'}</Text>
          <SvgImage
            name="svg_create_goods_expand"
            className="w-10 h-10 ml-8"
            style={{
              // @ts-ignore
              transform: isWeapp
                ? expand
                  ? 'rotate(0deg)'
                  : 'rotate(180deg)'
                : [{ rotate: expand ? '0deg' : '180deg' }],
            }}
          />
        </View>
      )}
    </Block>
  );
};

export default React.memo(GoodsInfo);
