import { useState, useEffect } from 'react';
import request from '@/utils/request';

export const useSettings = () => {
  // banner
  const [bannerList, setBannerList] = useState<any[]>([]);
  // 金刚位
  const [gridList, setGridList] = useState<any[]>([]);
  // 活动列表
  const [activityList, setActivityList] = useState<any[]>([]);

  const getBannerList = async () => {
    const body: Record<string, any> = {
      page: 1,
      limit: 100,
    };
    const { err, res } = await request.post('goods-service/carousel/page', body);
    if (res) {
      setBannerList(res.records);
    } else {
      console.log(err);
    }
  };

  const getGridList = async () => {
    const body: Record<string, any> = {
      page: 1,
      limit: 100,
    };
    const { err, res } = await request.post('goods-service/common-location/page', body);
    if (res) {
      console.log('🚀 ~ getGridList ~ res:', res);
      setGridList(res.records);
    } else {
      console.log(err);
    }
  };

  const getActivityList = async () => {
    const body: Record<string, any> = {
      page: 1,
      limit: 100,
    };
    const { err, res } = await request.post('goods-service/activity-manage/page', body);
    if (res) {
      setActivityList(res.records);
    } else {
      console.log(err);
    }
  };

  useEffect(() => {
    setTimeout(() => {
      getBannerList();
      getGridList();
      getActivityList();
    }, 100);
  }, []);

  return {
    bannerList,
    getBannerList,
    gridList,
    activityList,
    setActivityList,
  };
};
