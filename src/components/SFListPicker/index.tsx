import FloatLayout from '@/components/base/FloatLayout';
import SFButton from '@/components/SFButton';
import { View, Text, PickerView, PickerViewColumn } from '@tarojs/components';
import React, { useEffect, useRef, useState } from 'react';

interface IProps {
  show: boolean;
  list: any[];
  rowKey?: string;
  title?: string;
  currentIndex?: number;

  showClear?: boolean;

  onClear?: () => void;
  onCancel: () => void;
  onConfirm: (value: any) => void;
}

const panelHeight = 386;
const SFListPicker: React.FC<IProps> = ({
  show,
  list,
  rowKey,
  title = '请选择',
  currentIndex = 0,
  showClear = false,
  onCancel,
  onConfirm,
  onClear,
}) => {
  const [selectedIndex, setSelectedIndex] = useState<number>(0);

  useEffect(() => {
    if (show) {
      if (currentIndex !== selectedIndex) {
        setSelectedIndex(currentIndex);
      }
    }
  }, [show, currentIndex]);

  const handleChange = (value: number[]) => {
    setSelectedIndex(value[0]);
  };

  const handleConfirm = () => {
    if (selectedIndex >= list.length) {
      setSelectedIndex(0);
    }
    onConfirm(list[selectedIndex]);
    setSelectedIndex(0);
  };

  const onHide = () => {
    setSelectedIndex(0);
    onCancel();
  };

  const handleClear = () => {
    onHide();
    onClear?.();
  };

  return (
    <FloatLayout isOpened={show} onClose={onHide} height={panelHeight} showCloseIcon>
      <View className="box-border relative w-full bg-white rounded-t-8">
        <View className="box-border flex flex-row items-center justify-center w-full h-48 py-12">
          <Text className="font-medium text-000 text-16">{title}</Text>
        </View>
        <PickerView
          immediateChange
          className="h-244"
          style="width: 100%; "
          indicatorClass="h-40 text-2C2A2D font-medium "
          value={[selectedIndex]}
          defaultValue={[selectedIndex]}
          onChange={val => handleChange(val.detail.value)}
        >
          <PickerViewColumn>
            {list.map((item, index) => {
              return (
                <View key={index} className="flex flex-row items-center justify-center text-14">
                  {rowKey ? item[rowKey] : item}
                </View>
              );
            })}
          </PickerViewColumn>
        </PickerView>

        {showClear ? (
          <View className="box-border absolute flex flex-row items-center w-full box-border px-12 top-292 h-54 z-1">
            <SFButton plain className="mr-10 w-170" width="none" type="black" onClick={handleClear}>
              清除
            </SFButton>
            <SFButton type="black" className="w-170" width="none" onClick={handleConfirm}>
              确认
            </SFButton>
          </View>
        ) : (
          <View className="box-border absolute flex flex-row items-center w-full px-12 top-292 h-54 z-1">
            <SFButton type="black" onClick={handleConfirm}>
              确认
            </SFButton>
          </View>
        )}
      </View>
    </FloatLayout>
  );
};

export default React.memo(SFListPicker);
