import { act, screen } from '@testing-library/react';
import { Profiler } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { makeProduct } from '../test/fixtures';
import { makeLoadedStore, renderWithProviders } from '../test/renderWithProviders';
import { itemAdded, MAX_QUANTITY } from '../store/cartSlice';
import { ProductCard } from './ProductCard';

const backpack = makeProduct({ id: 1, title: 'Backpack', price: 19.99 });
const shirt = makeProduct({ id: 2, title: 'Shirt', price: 5 });

describe('ProductCard', () => {
  it('shows the title and the formatted price', () => {
    renderWithProviders(<ProductCard id={1} />, { store: makeLoadedStore([backpack]) });

    expect(screen.getByRole('heading', { name: 'Backpack' })).toBeInTheDocument();
    expect(screen.getByText('$19.99')).toBeInTheDocument();
  });

  it('adds the product to the cart', async () => {
    const store = makeLoadedStore([backpack]);
    const { user } = renderWithProviders(<ProductCard id={1} />, { store });

    await user.click(screen.getByRole('button', { name: 'Add to cart' }));

    expect(store.getState().cart.quantities).toEqual({ 1: 1 });
    expect(screen.queryByRole('button', { name: 'Add to cart' })).not.toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('1');
  });

  it('changes the quantity with the plus and minus buttons', async () => {
    const store = makeLoadedStore([backpack], { 1: 2 });
    const { user } = renderWithProviders(<ProductCard id={1} />, { store });

    await user.click(screen.getByRole('button', { name: 'Increase quantity of Backpack' }));
    expect(store.getState().cart.quantities).toEqual({ 1: 3 });

    await user.click(screen.getByRole('button', { name: 'Decrease quantity of Backpack' }));
    expect(store.getState().cart.quantities).toEqual({ 1: 2 });
  });

  it('removes the product and shows the add button again when the quantity drops to 0', async () => {
    const store = makeLoadedStore([backpack], { 1: 1 });
    const { user } = renderWithProviders(<ProductCard id={1} />, { store });

    await user.click(screen.getByRole('button', { name: 'Decrease quantity of Backpack' }));

    expect(store.getState().cart.quantities).toEqual({});
    expect(screen.getByRole('button', { name: 'Add to cart' })).toBeInTheDocument();
  });
});

describe('ProductCard edge cases', () => {
  it('disables the plus button at the maximum quantity', () => {
    renderWithProviders(<ProductCard id={1} />, {
      store: makeLoadedStore([backpack], { 1: MAX_QUANTITY }),
    });

    expect(screen.getByRole('button', { name: 'Increase quantity of Backpack' })).toBeDisabled();
  });

  it('renders nothing for an unknown product', () => {
    const { container } = renderWithProviders(<ProductCard id={99} />, {
      store: makeLoadedStore([backpack]),
    });

    expect(container).toBeEmptyDOMElement();
  });
});

describe('ProductCard re-renders', () => {
  it('re-renders only the card whose quantity changed', () => {
    const store = makeLoadedStore([backpack, shirt]);
    const onRenderBackpack = vi.fn();
    const onRenderShirt = vi.fn();
    renderWithProviders(
      <>
        <Profiler id="backpack" onRender={onRenderBackpack}>
          <ProductCard id={1} />
        </Profiler>
        <Profiler id="shirt" onRender={onRenderShirt}>
          <ProductCard id={2} />
        </Profiler>
      </>,
      { store },
    );
    onRenderBackpack.mockClear();
    onRenderShirt.mockClear();

    act(() => {
      store.dispatch(itemAdded(1));
    });

    expect(onRenderBackpack).toHaveBeenCalled();
    expect(onRenderShirt).not.toHaveBeenCalled();
  });
});
