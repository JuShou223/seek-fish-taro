import SFButton from '@/components/SFButton';
import SFImage from '@/components/SFImage';
import { useScrollViewHook } from '@/hooks/useScrollViewHook';
import SFLayout from '@/layouts';
import { useGoodsStore } from '@/store';
import { hoverOpacity } from '@/style/tools';
import { chooseImageAndUpload } from '@/utils/tools';
import { Swiper, SwiperItem, View, Text } from '@tarojs/components';
import { useRouter } from '@tarojs/taro';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

export default function Album() {
  const { params } = useRouter();
  const skuIndex = Number(params.skuIndex); // 当前sku的index
  const skuImageList = useGoodsStore(state => state.skuList[skuIndex]?.skuImageList);
  const skuImageUrlList = useGoodsStore(state => state.skuList[skuIndex]?.skuImageUrlList);
  const [current, setCurrent] = useState(0);

  const imgUrlList = useMemo(() => {
    const _list = [...(skuImageUrlList || [])];
    const _idList = [...(skuImageList || [])];
    return _list.map((item, idx) => {
      return {
        url: item,
        id: _idList[idx],
      };
    });
    return [];
  }, [skuImageUrlList, current]);

  const { containerHeight } = useScrollViewHook();

  const title = useMemo(() => {
    if ((skuImageUrlList?.length ?? 0) > 0) {
      return `图片预览 ${current + 1}/${skuImageUrlList?.length}`;
    }
    return '图片预览 0/0';
  }, [skuImageUrlList, current]);

  const handleDeleteImage = () => {
    useGoodsStore.setState(state => {
      const skuList = [...state.skuList];
      // const sku = skuList[skuIndex];
      const idList = [...(skuImageList || [])];
      const urlList = [...(skuImageUrlList || [])];
      idList.splice(current, 1);
      urlList.splice(current, 1);
      skuList[skuIndex] = {
        ...skuList[skuIndex],
        skuImage: idList[0],
        skuImageUrl: urlList[0],
        skuImageList: idList,
        skuImageUrlList: urlList,
      };

      return {
        skuList: [...skuList],
      };
    });
    setCurrent(0);
  };

  const handleAddImage = () => {
    chooseImageAndUpload(9 - (skuImageUrlList?.length || 0), true)
      .then(list => {
        const length = (skuImageUrlList?.length ?? 0) + list.length;
        useGoodsStore.setState(state => {
          const skuList = [...state.skuList];
          const sku = skuList[skuIndex];
          const _skuImageList = [...(sku.skuImageList || []), ...list.map(item => item.id)];
          const _skuImageUrlList = [...(sku.skuImageUrlList || []), ...list.map(item => item.url)];

          skuList[skuIndex] = {
            ...sku,
            skuImage: _skuImageList[0],
            skuImageUrl: _skuImageUrlList[0],
            skuImageList: _skuImageList,
            skuImageUrlList: _skuImageUrlList,
          };
          return {
            skuList: [...skuList],
          };
        });

        console.log('🚀 ~ handleAddImage ~ length:', length);
        setTimeout(() => {
          setCurrent(length - 1 > 0 ? length - 1 : 0);
        }, 20);
      })
      .catch(e => {});
  };

  const onChange = useCallback(e => {
    setCurrent(e.detail.current);
  }, []);

  return (
    <SFLayout
      showNavigation
      navigationOptions={{
        title,
        titleIcon: 'svg_delete_image',
        onTitleIconClick: handleDeleteImage,
        leftIcon: 'back',
        showLeftIcon: true,
        className: 'bg-white',
      }}
      bgClass="bg-2C2A2D"
    >
      {imgUrlList.length > 0 && (
        <Swiper
          key={imgUrlList.length}
          className="w-375"
          style={{ height: containerHeight }}
          onChange={onChange}
          current={current}
        >
          {imgUrlList.map(item => {
            return (
              <SwiperItem
                key={item.id}
                className="w-375 h-full flex flex-col items-center justify-center"
              >
                <SFImage className="w-375 h-full" src={item.url} cdnWidth={375} mode="aspectFit" />
              </SwiperItem>
            );
          })}
        </Swiper>
      )}
      {skuImageUrlList && skuImageUrlList?.length < 9 && (
        <View className="absolute bottom-67 w-full flex flex-row justify-center">
          <View
            onClick={handleAddImage}
            {...hoverOpacity}
            className="w-60 h-24 rounded-4 px-6 border border-white border-solid flex flex-row items-center justify-center"
          >
            <Text className="text-12 text-white font-medium">添加图片</Text>
          </View>
        </View>
      )}
    </SFLayout>
  );
}
