export const queryString = (url: string, queryObj: any) => {
  if (queryObj == null || Object.keys(queryObj).length === 0) {
    return url;
  }
  const str: string[] = [];
  Object.keys(queryObj).forEach(key => {
    str.push(`${key}=${queryObj[key]}`);
  });
  const paramStr = str.join('&');
  if (paramStr) {
    return url.indexOf('?') > -1 ? `${url}&${paramStr}` : `${url}?${paramStr}`;
  }
  return url;
};
