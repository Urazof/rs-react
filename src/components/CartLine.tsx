import { formatCents, toCents } from '../money';
import { itemRemoved, selectQuantityById } from '../store/cartSlice';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { selectProductById } from '../store/productsSlice';
import { QuantityControls } from './QuantityControls';

export function CartLine({ id }: { id: number }) {
  const dispatch = useAppDispatch();
  const product = useAppSelector((state) => selectProductById(state, id));
  const quantity = useAppSelector((state) => selectQuantityById(state, id));
  if (product === undefined) {
    return null;
  }
  return (
    <li className="cart-line">
      <span className="cart-line__title">{product.title}</span>
      <span>{formatCents(toCents(product.price))} each</span>
      <QuantityControls id={id} title={product.title} />
      <span className="cart-line__total">{formatCents(toCents(product.price) * quantity)}</span>
      <button
        type="button"
        aria-label={`Remove ${product.title}`}
        onClick={() => dispatch(itemRemoved(id))}
      >
        Remove
      </button>
    </li>
  );
}
