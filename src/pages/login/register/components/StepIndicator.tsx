import React from 'react';
import { View, Text, Image } from '@tarojs/components';
import classNames from 'classnames';
import type { IGlobalComponent } from '@/types/global';

import SvgImage from '@/components/base/SvgImage';

interface IStepIndicatorProps extends IGlobalComponent {
  currentStep?: number;
  list: string[];
}

const StepIndicator: React.FC<IStepIndicatorProps> = ({
  currentStep = 0,
  list,
  className,
  style,
  ...props
}) => {
  const componentClass = classNames('flex flex-row justify-between items-top', className);

  return (
    <View className={componentClass} style={style}>
      {list.map((item, index) => {
        return [
          <View className="flex flex-col items-center" key={index}>
            <View
              className={classNames('w-20 h-20 rounded-10 flex items-center justify-center', {
                'bg-D3D3D3': currentStep < index,
                'bg-F8BF82': currentStep >= index,
              })}
            >
              {currentStep > index && <SvgImage name="svg_step-check" className="w-10 h-8 mt-3" />}
            </View>
            <Text className="mt-8 text-6A6A6A text-12 font-normal">{item}</Text>
          </View>,
          index < list.length - 1 && (
            <View
              key={index + 'line'}
              className={classNames('w-80 h-2 opacity-40 mt-9', {
                'bg-D3D3D3': currentStep < 0,
                'bg-F8BF82': currentStep >= 0,
              })}
            />
          ),
        ];
      })}
    </View>
  );
};

// const styles = StyleSheet.create({
//   container: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'center',
//   },
//   stepContainer: {
//     alignItems: 'center',
//   },
//   circle: {
//     width: 20,
//     height: 20,
//     borderRadius: 10,
//     backgroundColor: '#D3D3D3',
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
//   active: {
//     backgroundColor: '#FFA500',
//   },
//   line: {
//     width: 40,
//     height: 2,
//     backgroundColor: '#D3D3D3',
//   },
//   activeLine: {
//     backgroundColor: '#FFA500',
//   },
//   label: {
//     marginTop: 5,
//     fontSize: 12,
//     color: '#000',
//   },
//   activeText: {
//     color: '#FFA500',
//   },
//   checkmark: {
//     color: '#FFF',
//     fontSize: 12,
//   },
// });

export default StepIndicator;
