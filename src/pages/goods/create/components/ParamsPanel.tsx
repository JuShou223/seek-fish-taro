import FloatLayout from '@/components/base/FloatLayout';
import ParamsSelect from '@/pages/goods/create/components/ParamsSelect';
import { useGoodsStore } from '@/store';
import React, { useCallback } from 'react';

const ParamsPanel: React.FC = React.memo(() => {
  const showPanelType = useGoodsStore(state => state.showPanelType);
  const paramsList = useGoodsStore(state => state.paramsList);
  const currentParamsIndex = useGoodsStore(state => state.currentParamsIndex);
  const params = useGoodsStore(state => state.params);

  const handlePanelHide = useCallback(() => {
    useGoodsStore.setState({
      showPanelType: 'none',
    });
  }, []);

  const handleParamsConfirm = (value: string[]) => {
    // paramsList[currentParamsIndex].paramValue = value;
    const list = [...paramsList];
    list[currentParamsIndex].paramValue = value;
    // 更新信息
    useGoodsStore.setState({
      paramsList: list,
      params: {
        ...params,
        [paramsList[currentParamsIndex].paramName]: value,
      },
    });
  };

  return (
    <FloatLayout
      height={492}
      isOpened={showPanelType === 'params'}
      onClose={handlePanelHide}
      showCloseIcon={false}
    >
      {showPanelType === 'params' && (
        <ParamsSelect
          onClose={handlePanelHide}
          info={paramsList[currentParamsIndex]}
          onConfirm={handleParamsConfirm}
        />
      )}
    </FloatLayout>
  );
});

export default React.memo(ParamsPanel);
