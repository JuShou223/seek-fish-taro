import Block from '@/pages/goods/create/components/Block';
import { Image, View, Text } from '@tarojs/components';
import React, { useRef, useState } from 'react';
import Title from '@/pages/goods/create/components/Title';
import { hoverOpacity } from '@/style/tools';
import SFImage from '@/components/SFImage';
import { useGoodsStore } from '@/store';
import { chooseImageAndUpload } from '@/utils/tools';
import SFButton from '@/components/SFButton';
import SvgImage from '@/components/base/SvgImage';

const GoodsDetail: React.FC<{}> = React.memo(() => {
  const list = useGoodsStore(state => JSON.parse(state.goodsDetails || '[]') || []);

  const onChange = (value: string) => {
    useGoodsStore.setState({
      goodsDetails: value,
    });
  };

  const handleAddText = () => {
    useGoodsStore.setState({
      showTextModal: true,
    });
  };

  const handleAddImage = () => {
    chooseImageAndUpload(9, true)
      .then(res => {
        const newList = [
          ...list,
          ...res.map(item => ({
            type: 2,
            value: item.url,
          })),
        ];
        onChange(JSON.stringify(newList));
      })
      .catch(e => {});
  };

  const handleEditClick = (item: { type: 1 | 2; value: string }, index: number) => {
    if (item.type === 1) {
      useGoodsStore.setState({
        textModalIndex: index,
        textModalValue: item.value,
        showTextModal: true,
      });
    } else {
      chooseImageAndUpload(9, true)
        .then(res => {
          const newList = [...list];
          newList[index].value = res[0].url;
          onChange(JSON.stringify(newList));
        })
        .catch(e => {});
    }
  };

  const handleDeleteClick = (index: number) => {
    const newList = list.filter((_, i) => i !== index);
    onChange(JSON.stringify(newList));
  };

  return (
    <Block className="mt-13">
      <View className="flex flex-row items-center">
        <SvgImage name="svg_goods_goods-detail" className="w-20 h-20" />
        <Title className="ml-2" required={false}>
          商品细节
        </Title>
      </View>
      <View className="mt-15 bg-F3F5F7 rounded-4 py-12 px-9 box-border">
        {list.length === 0 && (
          <View className="w-full h-60 box-border">
            <Text className="text-14 text-BDBDBD">请介绍商品并展示商品细节</Text>
          </View>
        )}
        {list.map((item, index) => {
          return (
            <View className="w-full box-border flex flex-col" key={index}>
              <View className="w-full flex flex-row items-center justify-end">
                <SFButton
                  type="black"
                  size="small"
                  plain
                  width="none"
                  className="w-50 mr-8"
                  onClick={() => handleEditClick(item, index)}
                >
                  编辑
                </SFButton>
                <SFButton
                  type="black"
                  size="small"
                  plain
                  width="none"
                  className="w-50"
                  onClick={() => handleDeleteClick(index)}
                >
                  删除
                </SFButton>
              </View>
              {item.type === 1 ? (
                <View className="text-14 text-2C2A2D">{item.value}</View>
              ) : (
                <View className="w-full h-auto py-4">
                  <SFImage className="w-full" src={item.value} cdnWidth={350} mode="widthFix" />
                </View>
              )}
            </View>
          );
        })}
        <View className="flex flex-row items-center mt-10">
          {/*<View className="flex flex-row items-center" {...hoverOpacity} onClick={handleAddImage}>*/}
          {/*  <SvgImage name="svg_goods_goods-image" className="w-14 h-13" />*/}
          {/*  <View className="text-12 text-2C2A2D ml-6">添加图片</View>*/}
          {/*</View>*/}
          <View
            className="flex flex-row items-center"
            {...hoverOpacity}
            onClick={handleAddText}
          >
            <SvgImage name="svg_goods_create_add-text" className="w-14 h-14" />
            <View className="text-12 text-2C2A2D ml-6">添加文字</View>
          </View>
        </View>
      </View>
    </Block>
  );
});

export default GoodsDetail;
