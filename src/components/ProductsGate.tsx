import type { ReactNode } from 'react';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { loadProducts, selectProductsError, selectProductsStatus } from '../store/productsSlice';

export function ProductsGate({ children }: { children: ReactNode }) {
  const dispatch = useAppDispatch();
  const status = useAppSelector(selectProductsStatus);
  const error = useAppSelector(selectProductsError);

  if (status === 'failed') {
    return (
      <div role="alert" className="notice">
        <p>Could not load products: {error}</p>
        <button type="button" onClick={() => dispatch(loadProducts())}>
          Retry
        </button>
      </div>
    );
  }
  if (status !== 'succeeded') {
    return <output className="notice">Loading products...</output>;
  }
  return children;
}
