import React from 'react';
import { View, Text, Button, Image } from '@tarojs/components';
import classNames from 'classnames';

import SvgIcon from '@/components/base/SvgIcon';

import type { IGlobalComponent } from '@/types/global';
import { hoverOpacity } from '@/style/tools';
import Divider from '@/components/base/Divider';
import SFButton from '@/components/SFButton';
import { useGoodsStore } from '@/store';
import SvgImage from '@/components/base/SvgImage';

interface ISpecRow extends IGlobalComponent {
  // info: ISpecData;
  spec: string;
  index: number;
  onAddSpecDetailClick: (index: number) => void;

  onEditSpecClick: (spec: string) => void;
  // onTitle;
  // onEdit
}

const SpecRow: React.FC<ISpecRow> = ({
  // info,
  spec,
  index,
  onAddSpecDetailClick,
  onEditSpecClick,
}) => {
  const list = useGoodsStore(state => state.specPoolList[index]);

  const handleAddSpecDetail = () => {
    onAddSpecDetailClick(index);
  };

  const handleDeleteSpecDetail = (detailIndex: number) => {
    useGoodsStore.setState(state => {
      const specPoolList = state.specPoolList;
      const _list = specPoolList[index];
      _list.splice(detailIndex, 1);
      specPoolList[index] = [..._list];
      return {
        specPoolList: [...specPoolList],
      };
    });
  };

  const handleSpecDeleteClick = () => {
    useGoodsStore.setState(state => {
      const specName = [...state.specName];
      // 删除当前specName
      const newSpecName = specName.filter(item => item !== spec);

      // 删除当前spec对应的specPoolList

      const specPoolList = [...state.specPoolList];
      specPoolList.splice(index, 1);
      return {
        specName: newSpecName,
        specPoolList,
      };
    });
  };

  const renderTitle = () => {
    return (
      <View className="h-48 w-full flex flex-row items-center justify-between">
        <View className="flex flex-row items-center ml-16">
          <Text className="text-16 text-2C2A2D font-medium">{spec}</Text>
          <View
            className="w-23 h-23 flex justify-center items-center  box-border ml-4"
            {...hoverOpacity}
            onClick={() => onEditSpecClick(spec)}
          >
            <SvgImage name="svg_goods_create_spec-edit" className="w-13 h-13" />
          </View>
        </View>
        <SvgIcon
          className="mr-8"
          iconClass="w-20 h-20"
          icon="svg_goods_create_close-12"
          onClick={handleSpecDeleteClick}
        />
      </View>
    );
  };

  const renderTag = (tag: string, _index: number) => {
    return (
      <View
        className="rounded-4 px-8 py-6 mr-12 mb-12 bg-F8BF8233 flex flex-row items-center"
        key={_index}
      >
        <Text className="text-12 text-2C2A2D font-medium">{tag}</Text>
        <SvgIcon
          className="ml-10"
          iconClass="w-16 h-16"
          icon="svg_goods_create_close-gray"
          onClick={() => handleDeleteSpecDetail(_index)}
        />
      </View>
    );
  };

  const renderTagList = () => {
    return (
      <View className="px-12 pt-12 flex flex-row flex-wrap self-stretch">
        {list?.map((tag, _index) => renderTag(tag, _index))}
      </View>
    );
  };

  return (
    <View className="mt-16 box-border flex flex-col bg-white">
      {renderTitle()}
      <Divider />
      {list?.length > 0 && renderTagList()}
      <View className={classNames('px-12 pb-20', { 'pt-20': !(list?.length > 0) })}>
        <SFButton
          type="gray"
          plain
          size="custom"
          width="none"
          className="w-127 h-36 text-14 font-medium"
          onClick={handleAddSpecDetail}
        >
          ＋添加规格选项
        </SFButton>
      </View>
    </View>
  );
};

export default React.memo(SpecRow);
