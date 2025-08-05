import SFTextarea from '@/components/SFTextarea';
import { Text, View } from '@tarojs/components';
import classNames from 'classnames';
import React, { useMemo, useState } from 'react';
import { hoverOpacity } from '@/style/tools';
import { ICategoryParams } from '@/types/goods';
import SvgIcon from '@/components/base/SvgIcon';
import SFButton from '@/components/SFButton';

interface ICategorySelectProps {
  info: ICategoryParams;
  onClose: () => void;
  onConfirm: (value: string[]) => void;
}

const BrandSelect: React.FC<ICategorySelectProps> = ({ onClose, info, onConfirm }) => {
  const rootClass = classNames('flex flex-col w-full h-full');
  const [value, setValue] = useState<string>('');
  const [selectList, setSelectList] = useState<string[]>([]);

  const buttonDisabled = useMemo(() => {
    if (info.selectType === 3) {
      return !value;
    }

    return !selectList.length;
  }, [info, value, selectList]);

  const handleConfirmClick = () => {
    if (info.selectType === 3) {
      if (!value) {
        return;
      }
      onConfirm([value]);
    } else {
      if (!selectList.length) {
        return;
      }
      onConfirm(selectList);
    }
    onClose();
  };

  const renderItemBlock = (item: string) => {
    return (
      <View
        key={item}
        className={classNames(
          'h-28 px-8 flex flex-row items-center mr-8 mb-8 rounded-4 box-border shrink-0',
          selectList.includes(item) ? 'bg-F8BF8233 text-F8BF82' : 'bg-F3F5F7 text-BDBDBD',
        )}
        {...hoverOpacity}
        onClick={() => {
          if (info.selectType === 2) {
            setSelectList(
              selectList.includes(item)
                ? selectList.filter(i => i !== item)
                : [...selectList, item],
            );
          } else {
            // 单选
            setSelectList([item]);
          }
        }}
      >
        <Text className="text-12 font-medium">{item}</Text>
      </View>
    );
  };

  return (
    <View className={rootClass}>
      <View className="w-full flex flex-row justify-between mt-22 pr-23 box-border">
        <View />
        <Text className="text-16 text-2C2A2D font-semibold">
          请{info.selectType === 3 ? '填写' : '选择'}
          {info.paramName}
        </Text>
        <SvgIcon iconClass="w-12 h-12" icon="svg_close-small" onClick={onClose} />
      </View>
      <View className="flex flex-col mt-10 pt-12 px-16 box-border">
        <Text className="text-14 text-2C2A2D font-semibold">{info.paramName}</Text>
        {info.selectType === 2 && <Text className="text-8 text-6A6A6A font-medium">(多选)</Text>}
        {info.selectType !== 3 && (
          <View className="flex flex-row flex-wrap mt-16">
            {info.paramDict?.map?.(item => renderItemBlock(item))}
          </View>
        )}

        {info.selectType === 3 && (
          <SFTextarea
            placeholder="请填写"
            maxlength={200}
            textClassName="h-51 w-full text-14 text-2C2A2D font-medium"
            className="h-51 w-full bg-F3F5F7 rounded-4 px-6 py-3 box-border mt-12"
            onChange={setValue}
          />
        )}
      </View>
      <View className="w-full flex flex-col justify-end grow px-18 pb-18 box-border">
        <SFButton className="" type="black" onClick={handleConfirmClick} disabled={buttonDisabled}>
          确定
        </SFButton>
      </View>
    </View>
  );
};

export default React.memo(BrandSelect);
