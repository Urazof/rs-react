import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ThemeProvider, THEME_STORAGE_KEY } from './ThemeProvider';
import { useTheme } from './useTheme';

function Probe() {
  const { theme, toggleTheme } = useTheme();
  return (
    <button type="button" onClick={toggleTheme}>
      {theme}
    </button>
  );
}

function renderProbe() {
  return render(
    <ThemeProvider>
      <Probe />
    </ThemeProvider>,
  );
}

function stubSystemTheme(prefersDark: boolean) {
  vi.stubGlobal('matchMedia', () => ({ matches: prefersDark }));
}

describe('ThemeProvider initial theme', () => {
  it('uses the stored theme', () => {
    localStorage.setItem(THEME_STORAGE_KEY, 'dark');
    renderProbe();

    expect(screen.getByRole('button')).toHaveTextContent('dark');
    expect(document.documentElement.dataset.theme).toBe('dark');
  });

  it('ignores an invalid stored value and falls back to the system theme', () => {
    localStorage.setItem(THEME_STORAGE_KEY, 'purple');
    stubSystemTheme(true);
    renderProbe();

    expect(screen.getByRole('button')).toHaveTextContent('dark');
  });

  it('uses the light theme when the system theme is not available', () => {
    renderProbe();

    expect(screen.getByRole('button')).toHaveTextContent('light');
    expect(document.documentElement.dataset.theme).toBe('light');
  });

  it('survives an unreadable storage', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('Storage is blocked');
    });
    renderProbe();

    expect(screen.getByRole('button')).toHaveTextContent('light');
  });
});

describe('ThemeProvider toggling', () => {
  it('toggles the theme, the document attribute and the stored value', async () => {
    const user = userEvent.setup();
    renderProbe();

    await user.click(screen.getByRole('button'));

    expect(screen.getByRole('button')).toHaveTextContent('dark');
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');

    await user.click(screen.getByRole('button'));

    expect(document.documentElement.dataset.theme).toBe('light');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('light');
  });

  it('keeps working when the value cannot be stored', async () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('Quota exceeded');
    });
    const user = userEvent.setup();
    renderProbe();

    await user.click(screen.getByRole('button'));

    expect(document.documentElement.dataset.theme).toBe('dark');
  });

  it('throws a clear error when used outside the provider', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});

    expect(() => render(<Probe />)).toThrow('useTheme must be used inside ThemeProvider');
  });
});
