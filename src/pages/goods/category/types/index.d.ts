export interface IBrand {
  brandLogo: string;
  brandName: string;
  brandNameEn: string;
  createdTime: string;
  id: number;
}

export interface IBrandListItem {
  name: string;
  hotBrandList: IBrand[];
}

export interface ICategoryTree {
  categoryLevel?: number;
  categoryLogoUrl?: string;
  categoryName: string;
  id: number;
  parentCategoryId?: number;
  child?: ICategoryTree[];
  productBrandList: IBrand[];
  isShowAttachment?: boolean; // 是否显示附件
}

export interface IBrandResponse {
  hotBrandList: IBrand[];
  groupBrandList: IBrandListItem[];
}
