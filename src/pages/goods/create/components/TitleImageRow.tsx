/*
 * @Author: bruce
 * @Date: 2024-09-23 23:37:45
 * @FilePath: /seek-fish-taro/src/pages/goods/create/components/TitleImageRow.tsx
 * @Description:
 */
import SvgImage from '@/components/base/SvgImage';
import SFButton from '@/components/SFButton';
import SFImage from '@/components/SFImage';
import SFTextarea from '@/components/SFTextarea';
import SFUploader, { IUploaderFile } from '@/components/SFUploader';
import { useEventBus } from '@/libs/eventBus';
import { IBrand } from '@/pages/goods/category/types';
import Block from '@/pages/goods/create/components/Block';
import Title from '@/pages/goods/create/components/Title';
import { getGoodsCategoryTree, useGoodsStore } from '@/store/goods';
import { ICategoryParams } from '@/types/goods';
import { cropUploadImage } from '@/utils/platform/crop';
import request from '@/utils/request';
import { navigateTo } from '@/utils/router';
import { Swiper, SwiperItem, Text, View } from '@tarojs/components';
import { useRouter } from '@tarojs/taro';
import classNames from 'classnames';
import React, { useCallback } from 'react';

const TitleImageRow: React.FC<any> = ({}) => {
  const { id, goodsType } = useRouter<{ id: string; goodsType?: string }>().params;

  const isRecycleGoods = goodsType === '3';

  const showScan = !id;

  const setGoodsState = useGoodsStore(state => state.setState);
  const singleSku = useGoodsStore(state => state.singleSku);

  const { goodsName, spuImageFiles } = useGoodsStore(state => state);

  useEventBus('scan-goods-result', async item => {
    console.log('🚀 ~ useEventBus ~ item:', item);
    // 开始回填数据
    const { series, model, brandInfo, params, sellingPrice, officialPrice, images, imageIds } =
      item;

    const imageList = images.map((url, index) => ({
      url,
      id: imageIds[index],
    }));

    const tree = await getGoodsCategoryTree();
    const categoryId = item.categoryInfo?.id;
    let categoryInfo: any;
    if (categoryId && tree) {
      tree.forEach(item1 => {
        if (item1.id === categoryId) {
          categoryInfo = item1;
        } else {
          item1.child?.forEach(item2 => {
            if (item2.id === categoryId) {
              categoryInfo = item2;
            }
          });
        }
      });
    }
    let paramsList: any[] = [];

    if (categoryInfo?.id) {
      const { res: _paramsList } = await request.post<ICategoryParams[]>(
        'goods-service/category/param/details',
        {
          id: categoryInfo.id,
        },
      );
      if (_paramsList) {
        paramsList = (_paramsList?.sort((a, b) => b.required - a.required) || []).map(_item => {
          const value = params?.[_item.paramCode];
          if (value) {
            return {
              ..._item,
              paramValue: value,
            };
          }
          return _item;
        });
        console.log('🚀 ~ paramsList= ~ paramsList:', paramsList);
      }
    }

    setGoodsState({
      goodsName: `${series} ${model}`,
      categoryId: categoryInfo?.id,
      categoryInfo,
      paramsList,
      brandId: brandInfo?.id,
      brandInfo: brandInfo as any,
      // spuImages: imageIds,
      // spuImage: imageIds[0],
      // spuImageFiles: imageList,
      singleSku: {
        ...singleSku,
        pubPrice: String(sellingPrice),
        marketPrice: String(officialPrice),
      },
      spuModel: model,
    });
  });

  const setTitle = useCallback((value: string) => {
    setGoodsState({
      goodsName: value,
    });
  }, []);

  const handleFilesUploaded = useCallback((files: IUploaderFile[]) => {
    if (files?.length > 0) {
      let spuImageParams: any = {};

      if (isRecycleGoods) {
        spuImageParams = {
          spuImage: files[0].id,
          spuImages: files.map(file => file.url!),
          spuImageIds: files.map(file => file.id!),
        };
      } else {
        spuImageParams = {
          spuImage: files[0].id,
          spuImages: files.map(file => file.id!),
        };
      }
      setGoodsState({
        ...spuImageParams,
      });
    } else {
      // 删除
      setGoodsState({
        spuImage: undefined,
        spuImages: [],
      });
    }
  }, []);

  return (
    <>
      {showScan && (
        <Block className="mt-12">
          <View className="flex flex-row items-center justify-between w-full">
            <SvgImage name="svg_image_scan" className="mr-12 w-19 h-19 shrink-0" />
            <Text className="w-0 mr-12 text-14 text-2C2A2D grow">
              拍照自动识别商品，快速填充商品数据，目前仅支持识别腕表类目的商品
            </Text>
            <SFButton
              onClick={() => {
                cropUploadImage({ type: 'page', pageUrl: '/pages/goods/create/similarity/index' });
              }}
              type="primary"
              plain
              width="none"
              size="custom"
              className="w-60 h-23 shrink-0 text-12"
            >
              拍照识别
            </SFButton>
          </View>
        </Block>
      )}
      <Block className="mt-12">
        <Title>商品标题</Title>
        <SFTextarea
          placeholder="请输入商品标题"
          textClassName="h-58 w-full text-14 text-2C2A2D font-medium"
          className="box-border w-full h-64 px-6 py-3 mt-8 bg-F3F5F7 rounded-4"
          maxlength={100}
          value={goodsName}
          count
          onChange={setTitle}
        />
        <Title className="mt-20">商品图片</Title>
        <SFUploader
          type="special"
          className="mt-11"
          multiple
          maxCount={9}
          sizeLimit={30 * 1024 * 1024}
          onUploaded={handleFilesUploaded}
          initialFileList={spuImageFiles}
        />
        <Text className="text-12 text-6A6A6A mt-11">
          图片仅支持JPG/JPEG/PNG格式，单张图片不能超过30M，最多添加 9 张图
        </Text>
      </Block>
    </>
  );
};

export default React.memo(TitleImageRow);
