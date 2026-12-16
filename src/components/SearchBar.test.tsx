import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import { SearchBar } from './SearchBar';

describe('SearchBar submission', () => {
  it('submits trimmed query and selected units on button click', async () => {
    const user = userEvent.setup();
    const handleSearch = vi.fn();

    render(<SearchBar onSearch={handleSearch} />);

    await user.type(screen.getByLabelText(/city/iu), '  Paris  ');
    await user.selectOptions(screen.getByLabelText(/units/iu), 'imperial');
    await user.click(screen.getByRole('button', { name: /search/iu }));

    expect(handleSearch).toHaveBeenCalledTimes(1);
    expect(handleSearch).toHaveBeenCalledWith('Paris', 'imperial');
  });

  it('submits form on Enter key press', async () => {
    const user = userEvent.setup();
    const handleSearch = vi.fn();

    render(<SearchBar onSearch={handleSearch} />);

    await user.type(screen.getByLabelText(/city/iu), 'Berlin{enter}');

    expect(handleSearch).toHaveBeenCalledTimes(1);
    expect(handleSearch).toHaveBeenCalledWith('Berlin', 'metric');
  });
});

describe('SearchBar validation and loading state', () => {
  it('shows validation error on whitespace input and hides it on typing', async () => {
    const user = userEvent.setup();
    const handleSearch = vi.fn();

    render(<SearchBar onSearch={handleSearch} />);

    const input = screen.getByLabelText(/city/iu);
    await user.type(input, '   ');
    await user.click(screen.getByRole('button', { name: /search/iu }));

    expect(screen.getByRole('alert')).toHaveTextContent(/enter a city name/iu);
    expect(handleSearch).not.toHaveBeenCalled();

    await user.type(input, 'London');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('disables submit button and blocks Enter submission when isLoading is true', async () => {
    const user = userEvent.setup();
    const handleSearch = vi.fn();

    render(<SearchBar onSearch={handleSearch} isLoading={true} />);

    expect(screen.getByRole('button', { name: /searching/iu })).toBeDisabled();

    await user.type(screen.getByLabelText(/city/iu), 'Madrid{enter}');
    expect(handleSearch).not.toHaveBeenCalled();
  });
});
