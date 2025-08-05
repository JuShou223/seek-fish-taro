export interface ISearchGoodsItem {
  brand: string;
  brandInfo: {
    id: number;
    brandName: string;
    brandNameEn: string;
  };
  categoryInfo: {
    id: number;
    name: string;
  };
  goodsName: string;
  id: string;
  images: string[];
  imageIds: number[];
  model: string;
  movementType: string;
  officialPrice: string;
  sellingPrice: string;
  series: string;
  suitableFor: string;
  params: {
    [key: string]: string;
  };
}
