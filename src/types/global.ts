import { CSSProperties } from 'react';

export interface IGlobalComponent {
  className?: string;
  style?: string | CSSProperties;
  [key: string]: any;
}

export interface IPageProps {
  forwardRef: any;
}

export interface IListResponse<T> {
  records: T[];
  total: number;
  current: number;
  size: number;
  totalPage: number;
}
