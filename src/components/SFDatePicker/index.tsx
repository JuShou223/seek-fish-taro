/*
 * @Author: bruce
 * @Date: 2024-08-28 13:30:40
 * @FilePath: /seek-fish-taro/src/components/SFDatePicker/index.tsx
 * @Description:
 */
import { View, PickerView, PickerViewColumn, Text } from '@tarojs/components';
import React, { useEffect, useState, useRef, useMemo } from 'react';
import FloatLayout from '@/components/base/FloatLayout';
import SFButton from '@/components/SFButton';
import dayjs from 'dayjs';
import { bottomSafeArea, px2pix } from '@/utils/screen';

interface ISFDatePickerProps {
  show: boolean;
  onCancel: any;
  onConfirm: any;
  value: number[];
  title?: string;
  showDayRow?: boolean;
  separator?: string;
}

const date = new Date();
const years: any = [];
const months: any = [];
for (let i = 2000; i <= date.getFullYear() + 60; i++) {
  years.push(i);
}
for (let i = 1; i <= 12; i++) {
  months.push(i);
}

const createDays = (maxDay: number = 31) => {
  let initDays: any = [];
  for (let i = 1; i <= maxDay; i++) {
    initDays.push(i);
  }
  return initDays;
};

const SFDatePicker: React.FC<ISFDatePickerProps> = ({
  show = false,
  onCancel,
  onConfirm,
  title = '请选择',
  value,
  showDayRow = true,
  separator = '',
}) => {
  const [localVal, setLocalValue] = useState([0, 0, 0]);
  const [days, setDays] = useState(createDays(31));
  const prevDataRef = useRef<any>([0, 0, 0]);

  const handleChange = (val: any) => {
    setLocalValue(val || []);
  };

  const handleSliceDays = (year: number, month: number) => {
    let newDays = [];
    if ([1, 3, 5, 7, 8, 10, 12].includes(month)) {
      newDays = createDays(31);
    } else if ([4, 6, 9, 11].includes(month)) {
      newDays = createDays(30);
    } else if (year % 4 === 0 && month === 2) {
      // 闰年
      newDays = createDays(29);
    } else if (year % 4 !== 0 && month === 2) {
      // 闰年
      newDays = createDays(28);
    } else {
      newDays = createDays(31);
    }

    return newDays;
  };

  const handleConfirm = () => {
    const [year, month, day] = localVal;
    const formatStr = `YYYY${separator}MM` + (showDayRow ? `${separator}DD` : '');
    onConfirm({
      value: dayjs(`${years[year]}-${months[month]}-${days[day]}`, 'YYYY-MM-DD').format(formatStr),
      localVal,
    });

    onCancel();
  };

  useEffect(() => {
    console.log('localVal', localVal, prevDataRef.current);
    const yearIndex = localVal[0];
    const monthIndex = localVal[1];
    const year = years[yearIndex];
    const month = months[monthIndex];
    if (prevDataRef.current[0] !== yearIndex) {
      // 年变化
      handleChange([yearIndex, 0, 0]);
    } else if (
      // 年不变化，月变化
      prevDataRef.current[0] === yearIndex &&
      prevDataRef.current[1] !== monthIndex
    ) {
      setDays(handleSliceDays(year, month));
      handleChange([yearIndex, monthIndex, 0]);
    }
    prevDataRef.current = localVal;
  }, [localVal]);

  const floatLayoutHeight = useMemo(() => {
    const bottomHeight = bottomSafeArea() > 0 ? bottomSafeArea() : 20;
    const popupHeight = px2pix(346, 1) + bottomHeight;
    return popupHeight;
  }, []);

  const renderColumn = (key: string, list: any[], suffix: string = '') => {
    return (
      <PickerViewColumn key={key}>
        {list.map(item => {
          return (
            <View key={item} className="flex flex-row items-center justify-center text-14">
              {item}
              {suffix}
            </View>
          );
        })}
      </PickerViewColumn>
    );
  };

  const renderYearColumn = () => renderColumn('year', years);
  const renderMonthColumn = () => renderColumn('month', months, '月');
  const renderDayColumn = () => renderColumn('day', days, '日');

  const columnList: any[] = [];

  columnList.push(renderYearColumn);
  columnList.push(renderMonthColumn);
  if (showDayRow) {
    columnList.push(renderDayColumn);
  }

  return (
    <FloatLayout isOpened={show} onClose={onCancel} height={floatLayoutHeight} showCloseIcon>
      <View className="box-border relative w-full bg-white rounded-t-8">
        <View className="box-border flex flex-row items-center justify-center w-full h-48 py-12">
          <Text className="font-medium text-000 text-16">{title}</Text>
        </View>
        <PickerView
          className="h-244"
          style="width: 100%; "
          indicatorClass="h-40 text-2C2A2D font-medium "
          value={localVal}
          onChange={val => handleChange(val.detail.value)}
        >
          {columnList.map(item => item())}
        </PickerView>

        <View className="box-border absolute flex flex-row items-center w-full px-12 top-292 h-54 z-1">
          <SFButton type="black" onClick={handleConfirm}>
            确认
          </SFButton>
        </View>
      </View>
    </FloatLayout>
  );
};

export default SFDatePicker;
