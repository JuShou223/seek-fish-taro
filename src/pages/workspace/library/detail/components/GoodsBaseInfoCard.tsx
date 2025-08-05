import { IGlobalComponent } from '@/types/global';
import { View, Text } from '@tarojs/components';
import SFKeyValue from '@/components/SFKeyValue';
import SvgImage from '@/components/base/SvgImage';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { isWeapp } from '@/utils/platform';
import { InfoData } from '../type';

interface IProps extends IGlobalComponent {
  infoData: InfoData;
  cardClass: string;
}

const GoodsBaseInfoCard: React.FC<IProps> = ({ infoData, cardClass }) => {
  const [expand, setExpand] = useState(false);
  const [paramsList, setParamsList] = useState([]);

  const showExpand = useMemo(() => {
    return paramsList.length > 5;
  }, [paramsList]);

  const initParamsList = () => {
    const keyValues = [
      { name: '商品分类', content: infoData?.categoryName || '' },
      { name: '品牌', content: infoData?.brandName || '' },
    ];
    Object.keys(infoData?.params || {}).map((key: string) => {
      const content =
        typeof infoData.params[key] === 'object'
          ? infoData.params[key].join('、')
          : infoData.params[key];
      keyValues.push({ name: key, content: content });
    });
    setParamsList(keyValues as any);
  };

  useEffect(() => {
    initParamsList();
  }, [infoData]);

  const Items = () => {
    let _paramsList = [];
    if (showExpand && !expand) {
      _paramsList = paramsList.slice(0, 5);
    } else {
      _paramsList = paramsList.slice(0);
    }
    return _paramsList.map(item => {
      const { name, content } = item;
      return (
        <SFKeyValue title={name} titleStyle={{ fontSize: 16 }} key={name}>
          <View className="flex flex-row items-center min-h-48 w-0 justify-end" style="flex: 1">
            <Text className="text-14 text-2C2A2D">{content}</Text>
          </View>
        </SFKeyValue>
      );
    });
  };
  return (
    <View className={cardClass}>
      <View className="flex flex-row items-center">
        <SvgImage name="svg_goods_info" className="w-20 h-20" />
        <Text className="text-16 font-medium ml-7 text-2C2A2D">商品信息</Text>
      </View>
      {Items()}
      {showExpand && (
        <View
          className="flex flex-row items-center justify-center h-24 mt-8"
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
    </View>
  );
};

export default React.memo(GoodsBaseInfoCard);
