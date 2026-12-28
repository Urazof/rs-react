import { formatCents, toCents } from '../money';
import { selectProductById } from '../store/productsSlice';
import { itemAdded, selectQuantityById } from '../store/cartSlice';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { QuantityControls } from './QuantityControls';

export function ProductCard({ id }: { id: number }) {
  const dispatch = useAppDispatch();
  const product = useAppSelector((state) => selectProductById(state, id));
  const quantity = useAppSelector((state) => selectQuantityById(state, id));
  if (product === undefined) {
    return null;
  }
  return (
    <article className="product-card" aria-labelledby={`product-${id}-title`}>
      <img src={product.image} alt="" loading="lazy" />
      <h2 id={`product-${id}-title`}>{product.title}</h2>
      <p className="product-card__price">{formatCents(toCents(product.price))}</p>
      {quantity === 0 ? (
        <button type="button" onClick={() => dispatch(itemAdded(id))}>
          Add to cart
        </button>
      ) : (
        <QuantityControls id={id} title={product.title} />
      )}
    </article>
  );
}
