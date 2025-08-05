export const hoverWhite = {
  hoverStopPropagation: true,
  hoverClass: 'tap-white',
  hoverStyle: { backgroundColor: '#efefef' },
};

export const hoverOpacity = {
  hoverStopPropagation: true,
  hoverClass: 'tap',
  hoverStyle: { opacity: 0.7 },
};

export function showHoverOpacity(show: boolean = true) {
  return show ? hoverOpacity : {};
}
