import { CardStyleInterpolators } from '@react-navigation/stack';

export const RNPageTransition = {
  HorizontalRight: {
    rn: {
      screenOptions: {
        cardStyleInterpolator: CardStyleInterpolators.forHorizontalIOS,
      },
    },
  },
  VerticalBottom: {
    rn: {
      screenOptions: {
        cardStyleInterpolator: CardStyleInterpolators.forVerticalIOS,
      },
    },
  },
};
