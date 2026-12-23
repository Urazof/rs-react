// Tests for the character list: every name links to its details and keeps the page and search.
import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { makeCharacter } from '../test/fixtures.ts';
import { renderWithRouter } from '../test/renderWithRouter.tsx';
import { CharacterList } from './CharacterList.tsx';

describe('CharacterList', () => {
  it('links each character to its details with the current page and search', () => {
    const characters = [makeCharacter(1, 'Rick'), makeCharacter(2, 'Morty')];

    renderWithRouter(<CharacterList characters={characters} />, '/?page=2&search=r');

    expect(screen.getByRole('link', { name: 'Rick' })).toHaveAttribute(
      'href',
      '/details/1?page=2&search=r',
    );
    expect(screen.getByRole('link', { name: 'Morty' })).toHaveAttribute(
      'href',
      '/details/2?page=2&search=r',
    );
  });
});
