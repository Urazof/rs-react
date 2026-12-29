import { Link } from 'react-router';
import { CartLine } from '../components/CartLine';
import { ProductsGate } from '../components/ProductsGate';
import { formatCents } from '../money';
import { selectQuantities } from '../store/cartSlice';
import { useAppSelector } from '../store/hooks';
import { selectDisplayTotalCents } from '../store/selectors';

export function CartPage() {
  const quantities = useAppSelector(selectQuantities);
  const totalCents = useAppSelector(selectDisplayTotalCents);
  const ids = Object.keys(quantities).map(Number);
  return (
    <>
      <h1>Cart</h1>
      <ProductsGate>
        {ids.length === 0 ? (
          <p>
            Your cart is empty. <Link to="/">Back to the catalog</Link>
          </p>
        ) : (
          <>
            <ul className="cart-list">
              {ids.map((id) => (
                <CartLine key={id} id={id} />
              ))}
            </ul>
            <p className="cart-total">
              Total: <strong>{totalCents === null ? '…' : formatCents(totalCents)}</strong>
            </p>
          </>
        )}
      </ProductsGate>
    </>
  );
}
