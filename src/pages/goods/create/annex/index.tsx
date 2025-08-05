import Checkbox from '@/components/base/Checkbox';
import Divider from '@/components/base/Divider';
import SFButton from '@/components/SFButton';
import SFDatePicker from '@/components/SFDatePicker';
import SFLayout from '@/layouts';
import { useGoodsStore } from '@/store';
import { hoverOpacity } from '@/style/tools';
import request from '@/utils/request';
import { navigateBack } from '@/utils/router';
import { showInfo } from '@/utils/toast';
import { Input, Picker, View } from '@tarojs/components';
import { useRouter } from '@tarojs/taro';
import classNames from 'classnames';
import { useEffect, useRef, useState } from 'react';

enum SelectType {
  UNIQUE = 1, // 单选
  STANDARD = 2, // 多选
  TEXT = 3, // 文本输入
  DATE = 4, // 日期选择
}

interface IAnnexItem {
  paramName: string;
  selectType: SelectType;
}

export default function Annex() {
  const [annexList, setAnnexList] = useState<IAnnexItem[]>([]);

  const { params } = useRouter();
  const categoryId = useGoodsStore(state => state.categoryId);
  const skuIndex = params.index ? Number(params.index) : 0;

  const datePopupIndex = useRef(-1);

  const [datePopupShow, setDatePopupShow] = useState(false);
  const goodsStore = useGoodsStore();
  const attachment = useGoodsStore(state => {
    const { skuList, singleSku } = state;
    let _attachment;

    if (skuList.length === 0) {
      _attachment = singleSku.attachment;
    } else {
      _attachment = skuList[skuIndex]?.attachment;
    }

    if (_attachment) {
      return JSON.parse(_attachment);
    }
    return [];
  });

  const loadData = async () => {
    if (!categoryId) {
      showInfo('请先选择商品类目');
      return;
    }
    const { err, res } = await request.post<IAnnexItem[]>('goods-service/wy/annexe/details', {
      categoryId,
    });
    if (!err && res) {
      setAnnexList(res);
    }
  };
  useEffect(() => {
    loadData();
  }, []);

  const handleItemClick = (item: string, value: boolean, index: number, data: string = '') => {
    const _attachment = [...attachment];
    _attachment[index] = {
      key: item,
      value,
      data,
    };
    const { skuList, singleSku } = goodsStore;
    if (skuList.length === 0) {
      goodsStore.setState({
        singleSku: { ...singleSku, attachment: JSON.stringify(_attachment) },
      });
    } else if (skuList.length === 1) {
      goodsStore.setState({
        skuList: [{ ...skuList[0], attachment: JSON.stringify(_attachment) }],
      });
    } else {
      // 多规格
      const list = [...skuList];
      list[skuIndex] = { ...list[skuIndex], attachment: JSON.stringify(_attachment) };
      goodsStore.setState({ skuList: list });
    }
  };

  const handleDateChange = ({ value }: any) => {
    const item = annexList[datePopupIndex.current];

    handleItemClick(item.paramName, true, datePopupIndex.current, value);
  };

  const renderTypeSelect = (item: IAnnexItem, index: number) => {
    return (
      <View
        key={index}
        {...hoverOpacity}
        onClick={() => {
          handleItemClick(item.paramName, !attachment[index]?.value, index);
        }}
        className={classNames(
          'flex flex-row items-center h-24 shrink-0',
          {
            'w-104': index % 3 !== 2,
            'min-w-80': index % 3 === 2,
          },
          'mb-8',
        )}
      >
        <View className="flex flex-row items-center justify-center w-20 h-20 mr-4">
          <Checkbox
            checked={!!attachment[index]?.value}
            onChange={value => {
              handleItemClick(item.paramName, value, index);
            }}
          />
        </View>
        <View className="text-14 text-2C2A2D">{item.paramName}</View>
      </View>
    );
  };

  const renderTypeText = (item: IAnnexItem, index: number) => {
    return (
      <View className="flex flex-row items-center box-border h-33 mb-8" key={index}>
        <View
          {...hoverOpacity}
          onClick={() => {
            handleItemClick(item.paramName, !attachment[index]?.value, index);
          }}
          className={classNames('flex flex-row items-center w-80 h-24 shrink-0', 'mr-8')}
        >
          <View className="flex flex-row items-center justify-center w-20 h-20 mr-4">
            <Checkbox
              checked={!!attachment[index]?.value}
              onChange={value => {
                handleItemClick(item.paramName, value, index);
              }}
            />
          </View>
          <View className="text-14 text-2C2A2D">{item.paramName}</View>
        </View>
        {/* 禁用状态 */}
        <View className="flex flex-row items-center w-200 h-33 bg-F3F5F7 rounded-4 pl-10 box-border">
          {attachment[index]?.value ? (
            <Input
              type="text"
              placeholder="请输入"
              className={classNames('text-14 text-2C2A2D', {})}
              placeholderTextColor="#D7D7D7"
              value={attachment[index]?.data}
              placeholderClass="text-14 text-D7D7D7"
              onInput={e => {
                handleItemClick(item.paramName, true, index, e.detail.value);
                return e.detail.value;
              }}
            />
          ) : null}
        </View>
      </View>
    );
  };

  const renderTypeDate = (item: IAnnexItem, index: number) => {
    return (
      <View className="flex flex-row items-center box-border h-33 mb-8" key={index}>
        <View
          {...hoverOpacity}
          onClick={() => {
            handleItemClick(item.paramName, !attachment[index]?.value, index);
          }}
          className={classNames('flex flex-row items-center w-80 h-24 shrink-0', 'mr-8')}
        >
          <View className="flex flex-row items-center justify-center w-20 h-20 mr-4">
            <Checkbox
              checked={!!attachment[index]?.value}
              onChange={value => {
                handleItemClick(item.paramName, value, index);
              }}
            />
          </View>
          <View className="text-14 text-2C2A2D">{item.paramName}</View>
        </View>
        {/* 禁用状态 */}
        <View
          {...hoverOpacity}
          className="flex flex-row items-center w-200 h-33 bg-F3F5F7 rounded-4 pl-10 box-border"
          onClick={() => {
            if (attachment[index]?.value) {
              datePopupIndex.current = index;
              setDatePopupShow(true);
            }
          }}
        >
          {attachment[index]?.value ? (
            <View
              className={classNames(
                'text-14',
                attachment[index]?.data ? 'text-2C2A2D' : 'text-D7D7D7',
              )}
            >
              {attachment[index]?.data || '请选择日期'}
            </View>
          ) : null}
        </View>
      </View>
    );
  };

  return (
    <SFLayout
      showNavigation
      navigationOptions={{
        title: '添加附件',
        showLeftIcon: true,
        leftIcon: 'back',
        className: 'bg-white',
      }}
      bgClass="bg-EFEFEF"
    >
      <View className="flex flex-col box-border px-16 pt-16">
        <View className="bg-white flex flex-col w-full">
          <View className="flex flex-row items-center px-7 box-border h-48">
            <View className="text-16 text-2C2A2D font-medium">附件选项</View>
          </View>
          <Divider />
          <View className="flex flex-row justify-start flex-wrap px-16 pt-12 box-border">
            {/* {LIST.map((item, index) => (
            ))} */}
            {annexList.map((item, index) => {
              if (
                item.selectType === SelectType.UNIQUE ||
                item.selectType === SelectType.STANDARD
              ) {
                return renderTypeSelect(item, index);
              } else if (item.selectType === SelectType.TEXT) {
                return renderTypeText(item, index);
              } else if (item.selectType === SelectType.DATE) {
                return renderTypeDate(item, index);
              }
            })}
          </View>
        </View>
      </View>
      <View className="absolute bottom-0 left-0 right-0 w-full h-84 bg-FAFAFA px-16 pt-16 box-border">
        <SFButton type="black" onClick={() => navigateBack()}>
          确定
        </SFButton>
      </View>

      <SFDatePicker
        show={datePopupShow}
        onConfirm={handleDateChange}
        onCancel={() => setDatePopupShow(false)}
        value={[]}
        showDayRow={false}
        separator="-"
      />
    </SFLayout>
  );
}
