import SFGoodsList from '@/components/SFGoods/SFGoodsList';
import SFLayout from '@/layouts';
import { useRouter } from '@tarojs/taro';

export default function GoodsList() {
  const router = useRouter();
  console.log('🚀 ~ Shop ~ router:', router.params);
  const { brandId: _brandId, title = '商品列表', categoryId: _categoryId } = router.params;
  const brandId = _brandId ? Number(_brandId) : undefined;
  const categoryId = _categoryId ? Number(_categoryId) : undefined;
  return (
    <SFLayout
      showNavigation
      navigationOptions={{
        showLeftIcon: true,
        leftIcon: 'back',
        title,
      }}
    >
      <SFGoodsList brandId={brandId} categoryId={categoryId} />
    </SFLayout>
  );
}
