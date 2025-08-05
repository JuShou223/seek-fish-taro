import request from '@/utils/request';
import { useEffect, useState } from 'react';

export const useIdTypeHook = () => {
  const [list, setList] = useState<{ id: string; name: string }[]>([]);

  const initData = async () => {
    const { res, err } = await request.get<{ [key: string]: string }>(
      'member-service/acount/idTypes',
    );
    if (res) {
      setList(
        Object.keys(res)
          .map(key => ({
            id: key,
            name: res[key],
          }))
          .sort((a, b) => Number(a.id) - Number(b.id)),
      );
    }
  };

  useEffect(() => {
    initData();
  }, []);
  return { list };
};
