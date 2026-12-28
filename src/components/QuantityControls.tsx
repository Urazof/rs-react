import { MAX_QUANTITY, quantityChanged, selectQuantityById } from '../store/cartSlice';
import { useAppDispatch, useAppSelector } from '../store/hooks';

type QuantityControlsProps = {
  id: number;
  title: string;
};

export function QuantityControls({ id, title }: QuantityControlsProps) {
  const dispatch = useAppDispatch();
  const quantity = useAppSelector((state) => selectQuantityById(state, id));
  return (
    <fieldset className="quantity" aria-label={`Quantity of ${title}`}>
      <button
        type="button"
        aria-label={`Decrease quantity of ${title}`}
        onClick={() => dispatch(quantityChanged({ id, quantity: quantity - 1 }))}
      >
        −
      </button>
      <output>{quantity}</output>
      <button
        type="button"
        aria-label={`Increase quantity of ${title}`}
        disabled={quantity >= MAX_QUANTITY}
        onClick={() => dispatch(quantityChanged({ id, quantity: quantity + 1 }))}
      >
        +
      </button>
    </fieldset>
  );
}
