import { KeyboardAwareScrollView as KeyboardAwareScrollViewRN } from 'react-native-keyboard-aware-scroll-view';
import { ScrollView, ScrollViewProps } from '@tarojs/components';

interface IProps extends ScrollViewProps {}

const KeyboardAwareScrollView: React.FC<IProps> = ({
  children,
  scrollX,
  scrollY,
  showScrollbar,
  ...props
}) => {
  const scrollViewProps: any = {};
  if (scrollX) {
    scrollViewProps.horizontal = true;
  }

  return (
    <KeyboardAwareScrollViewRN {...(props as any)} {...scrollViewProps}>
      {children}
    </KeyboardAwareScrollViewRN>
  );
};

export default KeyboardAwareScrollView;
