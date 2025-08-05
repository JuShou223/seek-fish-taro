import { ScrollView, ScrollViewProps } from '@tarojs/components';

interface IProps extends ScrollViewProps {}

const KeyboardAwareScrollView: React.FC<IProps> = ({ children, style, className, ...props }) => {
  return (
    <ScrollView {...props} style={style} className={className}>
      {children}
    </ScrollView>
  );
};

export default KeyboardAwareScrollView;
