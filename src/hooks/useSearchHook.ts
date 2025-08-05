import { useState, useEffect } from 'react';
import request from '@/utils/request';

export const useSearchHook = () => {
  const [hotSearchList, setHotSearchList] = useState<any[]>([]);
  const [recommendList, setRecommendList] = useState<any[]>([]);

  const getHotSearchList = async () => {
    const { err, res } = await request.post('goods-service/goods/search/hotSearch');
    if (res) {
      setHotSearchList(res);
    } else {
      console.log(err);
    }
  };

  const getRecommendList = async () => {
    const { err, res } = await request.post('goods-service/goods/search/goodsRecommend', {
      page: 1,
      limit: 10,
    });
    if (res) {
      setRecommendList(res.result);
    } else {
      console.log(err);
    }
  };

  useEffect(() => {
    getHotSearchList();
    getRecommendList();
  }, []);

  return {
    hotSearchList,
    recommendList,
    getHotSearchList,
  };
};
