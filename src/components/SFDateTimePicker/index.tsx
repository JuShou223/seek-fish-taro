/*
 * @Author: bruce
 * @Date: 2024-08-28 13:30:40
 * @FilePath: /seek-fish-taro/src/components/SFDateTimePicker/index.tsx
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
  onCancel: () => void;
  onConfirm: (data: { value: string; dateVal: number[]; timeVal?: number[] }) => void;
  value: number[] | string;
  title?: string;
  showDayRow?: boolean;
  separator?: string;
  showTime?: boolean; // 是否显示时分秒
}

const date = new Date();
const years: number[] = [];
const months: number[] = [];
for (let i = 2000; i <= date.getFullYear() + 60; i++) {
  years.push(i);
}
for (let i = 1; i <= 12; i++) {
  months.push(i);
}
const hours = Array.from({ length: 24 }, (_, i) => i); // 0~23
const minutes = Array.from({ length: 60 }, (_, i) => i); // 0~59
const seconds = Array.from({ length: 60 }, (_, i) => i); // 0~59

const createDays = (maxDay: number = 31) => {
  let initDays: number[] = [];
  for (let i = 1; i <= maxDay; i++) {
    initDays.push(i);
  }
  return initDays;
};

const SFDateTimePicker: React.FC<ISFDatePickerProps> = ({
  show = false,
  onCancel,
  onConfirm,
  title = '请选择日期',
  value,
  showDayRow = true,
  separator = '',
  showTime = false,
}) => {
  const [step, setStep] = useState<'date' | 'time'>('date'); // 选择步骤
  const [dateVal, setDateVal] = useState([0, 0, 0]); // 年月日索引
  const [timeVal, setTimeVal] = useState([0, 0, 0]); // 时分秒索引
  const [days, setDays] = useState(createDays(31));
  const prevDataRef = useRef<any>([0, 0, 0]);

  useEffect(() => {
    if (typeof value === 'string' && value) {
      // 解析传入的字符串
      const dateObj = dayjs(value, showTime ? 'YYYY-MM-DD HH:mm:ss' : 'YYYY-MM-DD');
      const yearIndex = years.indexOf(dateObj.year());
      const monthIndex = months.indexOf(dateObj.month() + 1);
      const dayIndex = createDays(31).indexOf(dateObj.date());

      setDays(handleSliceDays(dateObj.year(), dateObj.month() + 1)); // 初始化天数
      setDateVal([yearIndex, monthIndex, dayIndex >= 0 ? dayIndex : 0]);

      if (showTime) {
        const hourIndex = hours.indexOf(dateObj.hour());
        const minuteIndex = minutes.indexOf(dateObj.minute());
        const secondIndex = seconds.indexOf(dateObj.second());
        setTimeVal([hourIndex, minuteIndex, secondIndex]);
      }
    } else if (Array.isArray(value)) {
      // 如果直接传数组
      if (showTime && value.length === 6) {
        setDateVal(value.slice(0, 3) as number[]);
        setTimeVal(value.slice(3) as number[]);
      } else {
        setDateVal(value as number[]);
      }
    }
  }, [value, showTime]);

  const handleChangeDate = (val: number[]) => {
    setDateVal(val || []);
  };

  const handleChangeTime = (val: number[]) => {
    setTimeVal(val || []);
  };

  const handleSliceDays = (year: number, month: number) => {
    let newDays: number[] = [];
    if ([1, 3, 5, 7, 8, 10, 12].includes(month)) {
      newDays = createDays(31);
    } else if ([4, 6, 9, 11].includes(month)) {
      newDays = createDays(30);
    } else if (year % 4 === 0 && month === 2) {
      newDays = createDays(29);
    } else if (year % 4 !== 0 && month === 2) {
      newDays = createDays(28);
    } else {
      newDays = createDays(31);
    }
    return newDays;
  };

  const handleDateConfirm = () => {
    if (showTime) {
      setStep('time');
    } else {
      emitConfirm();
    }
  };

  const handleTimeConfirm = () => {
    emitConfirm();
  };

  const emitConfirm = () => {
    const formatStrBase = `YYYY${separator}MM${separator}DD`;
    let dateStr = '';

    if (showTime) {
      const [y, m, d] = dateVal;
      const [h, mi, s] = timeVal;
      dateStr = dayjs(
        `${years[y]}-${months[m]}-${days[d]} ${hours[h]}:${minutes[mi]}:${seconds[s]}`,
        'YYYY-MM-DD HH:mm:ss',
      ).format(`${formatStrBase} HH:mm:ss`);
    } else {
      const [y, m, d] = dateVal;
      dateStr = dayjs(`${years[y]}-${months[m]}-${days[d]}`, 'YYYY-MM-DD').format(formatStrBase);
    }

    onConfirm({
      value: dateStr,
      dateVal,
      timeVal,
    });
    onCancel();
    setStep('date');
  };

  useEffect(() => {
    if (step === 'date') {
      const yearIndex = dateVal[0];
      const monthIndex = dateVal[1];
      const year = years[yearIndex];
      const month = months[monthIndex];
      if (prevDataRef.current[0] !== yearIndex) {
        handleChangeDate([yearIndex, 0, 0]);
      } else if (prevDataRef.current[0] === yearIndex && prevDataRef.current[1] !== monthIndex) {
        setDays(handleSliceDays(year, month));
        handleChangeDate([yearIndex, monthIndex, 0]);
      }
      prevDataRef.current = dateVal;
    }
  }, [dateVal, step]);

  const floatLayoutHeight = useMemo(() => {
    const bottomHeight = bottomSafeArea() > 0 ? bottomSafeArea() : 20;
    const popupHeight = px2pix(346, 1) + bottomHeight;
    return popupHeight;
  }, []);

  const renderColumn = (key: string, list: number[], suffix: string = '') => {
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
  const renderHourColumn = () => renderColumn('hour', hours, '时');
  const renderMinuteColumn = () => renderColumn('minute', minutes, '分');
  const renderSecondColumn = () => renderColumn('second', seconds, '秒');

  const renderDatePicker = () => {
    const columnList: any[] = [];
    columnList.push(renderYearColumn);
    columnList.push(renderMonthColumn);
    if (showDayRow) {
      columnList.push(renderDayColumn);
    }
    return (
      <PickerView
        className="h-244"
        indicatorClass="h-40 text-2C2A2D font-medium"
        value={dateVal}
        onChange={val => handleChangeDate(val.detail.value)}
      >
        {columnList.map(item => item())}
      </PickerView>
    );
  };

  const renderTimePicker = () => {
    const columnList: any[] = [];
    columnList.push(renderHourColumn);
    columnList.push(renderMinuteColumn);
    columnList.push(renderSecondColumn);
    return (
      <PickerView
        className="h-244"
        indicatorClass="h-40 text-2C2A2D font-medium"
        value={timeVal}
        onChange={val => handleChangeTime(val.detail.value)}
      >
        {columnList.map(item => item())}
      </PickerView>
    );
  };

  return (
    <FloatLayout isOpened={show} onClose={onCancel} height={floatLayoutHeight} showCloseIcon>
      <View className="box-border relative w-full bg-white rounded-t-8">
        {/* 标题 */}
        <View className="box-border flex flex-row items-center justify-center w-full h-48 py-12">
          <Text className="font-medium text-000 text-16">
            {step === 'date' ? title : '请选择时间'}
          </Text>
        </View>

        {/* Picker */}
        {step === 'date' ? renderDatePicker() : renderTimePicker()}

        {/* 确认按钮 */}
        <View className="box-border absolute flex flex-row items-center w-full px-12 top-292 h-54 z-1">
          <SFButton type="black" onClick={step === 'date' ? handleDateConfirm : handleTimeConfirm}>
            确认
          </SFButton>
        </View>
      </View>
    </FloatLayout>
  );
};

export default SFDateTimePicker;
