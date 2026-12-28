import { ProductCard } from '../components/ProductCard';
import { ProductsGate } from '../components/ProductsGate';
import { useAppSelector } from '../store/hooks';
import { selectProductIds } from '../store/productsSlice';

export function CatalogPage() {
  const ids = useAppSelector(selectProductIds);
  return (
    <>
      <h1>Catalog</h1>
      <ProductsGate>
        <ul className="product-grid">
          {ids.map((id) => (
            <li key={id}>
              <ProductCard id={id} />
            </li>
          ))}
        </ul>
      </ProductsGate>
    </>
  );
}
