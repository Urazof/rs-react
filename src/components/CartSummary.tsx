import { formatCents } from '../money';
import { selectCartCount } from '../store/cartSlice';
import { useAppSelector } from '../store/hooks';
import { selectDisplayTotalCents } from '../store/selectors';

export function CartSummary() {
  const count = useAppSelector(selectCartCount);
  const totalCents = useAppSelector(selectDisplayTotalCents);
  return (
    <section className="cart-summary" aria-label="Cart summary">
      <p>
        Items: <strong>{count}</strong>
      </p>
      <p>
        Total: <strong>{totalCents === null ? '…' : formatCents(totalCents)}</strong>
      </p>
    </section>
  );
}
