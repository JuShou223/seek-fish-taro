import { Dimensions, PixelRatio } from 'react-native';

const deviceWidthDp = Dimensions.get('window').width;

console.log('🚀 ~ deviceWidthDp:', deviceWidthDp);

export const pixelRatio = PixelRatio.get();
console.log('🚀 ~ pixelRatio:', pixelRatio);

const uiWidthPx = 375;

const ScaleRatio = deviceWidthDp / uiWidthPx;

export function px2dp(uiElementPx) {
  return ScaleRatio * uiElementPx;
}

export function dp2px(dpValue) {
  return dpValue / ScaleRatio;
}

// export function dp2px(dpValue) {

// }
