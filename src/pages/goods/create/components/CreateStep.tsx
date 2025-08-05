import SvgImage from '@/components/base/SvgImage';
import { IGoodsType } from '@/pages/goods/detail/hook';
import { View } from '@tarojs/components';
import classNames from 'classnames';
import React from 'react';

interface IProps {
  step: 1 | 2 | 3 | 4;
  goodsType?: IGoodsType;
  isEdit?: boolean;
}

const STEP_OWN_LIST = (isEdit?: boolean) => {
  return {
    1: {
      text: isEdit ? '编辑商品' : '创建商品',
      icon: 'svg_create_step_1',
    },
    2: {
      text: '发布渠道',
      icon: 'svg_create_step_2',
    },
    3: {
      text: isEdit ? '完成编辑' : '完成创建',
      icon: 'svg_create_step_3',
    },
  };
};

const STEP_CONSIGNMENT_LIST = (isEdit?: boolean) => {
  return {
    1: {
      text: isEdit ? '编辑商品' : '创建商品',
      icon: 'svg_create_step_1',
    },
    2: {
      text: '提交寄售',
      icon: 'svg_create_step_2',
    },
    3: {
      text: '发货商品',
      icon: 'svg_create_step_3',
    },
    4: {
      text: isEdit ? '完成编辑' : '完成创建',
      icon: 'svg_create_step_3',
    },
  };
};

const CreateStep = ({ step, goodsType = 0, isEdit }: IProps) => {
  const STEP_LIST: any = goodsType === 0 ? STEP_OWN_LIST(isEdit) : STEP_CONSIGNMENT_LIST(isEdit);

  if (goodsType === undefined) {
    return null;
  }

  const isOwnGoods = goodsType === 0;
  const isConsignmentGoods = goodsType === 1;

  const renderStep = (index: 1 | 2 | 3 | 4) => {
    return (
      <View
        className={classNames('w-88', 'flex flex-row justify-start items-center', {
          'mr-25': isOwnGoods && index !== 3,
          'mr-2': isConsignmentGoods && index !== 4,
        })}
      >
        <View
          className={classNames(
            'w-24 h-24 rounded-full',
            'flex flex-row justify-center items-center',
            'shrink-0',
            index <= step ? 'bg-2C2A2D' : 'bg-BDBDBD',
          )}
        >
          <SvgImage
            name={STEP_LIST[index].icon}
            className={index === 1 ? 'w-14 h-14' : 'w-12 h-12'}
          />
        </View>
        <View
          className={classNames(
            'text-12 ml-4 shrink-0',
            (isOwnGoods && index === 3) || (isConsignmentGoods && index === 4) ? 'mr-0' : 'mr-2',
            index <= step ? 'text-2C2A2D' : 'text-BDBDBD',
          )}
        >
          {STEP_LIST[index].text}
        </View>
        {(isOwnGoods && index !== 3) ||
          (isConsignmentGoods && index !== 4 && (
            <SvgImage
              key={`step-${goodsType}-${index}_arrow`}
              name="color_enable_right_arrow"
              color={index <= step ? '#2C2A2D' : '#BDBDBD'}
              className="w-8 h-8"
            />
          ))}
      </View>
    );
  };

  if (isConsignmentGoods) {
    return (
      <View className="w-screen h-44 bg-white flex flex-row justify-center items-center">
        {renderStep(1)}
        {renderStep(2)}
        {renderStep(3)}
        {renderStep(4)}
      </View>
    );
  }

  return (
    <View className="w-screen h-44 bg-white flex flex-row justify-center items-center">
      {renderStep(1)}
      {renderStep(2)}
      {renderStep(3)}
    </View>
  );
};

export default React.memo(CreateStep);
